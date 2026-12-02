// Registration profile v1: four structural requirements and two claim fields.
// Results do not verify the authenticity of a source or grant creative authority.
import type {Character,CharacterRevision,DomainMap,Issue,Result} from "./types.js";
import {validateShape} from "./validate.js";
import {issue,semanticFields,ordered} from "./references.js";
export const REGISTRATION_PROFILE=Object.freeze({id:"registration",version:"1.0.0"} as const);
export type Profile=typeof REGISTRATION_PROFILE;
export type CompletenessKey="display_name"|"origin"|"adult_age"|"species"|"initial_provenance"|"collection_id";
export type FieldAssessment={readonly key:CompletenessKey;readonly status:"complete"|"incomplete"|"excluded"};
export interface Completeness {readonly profile:Profile;readonly numerator:number;readonly denominator:number;readonly percentage:number|null;readonly assessment:"assessed"|"not_assessed";readonly fields:readonly FieldAssessment[]}
export interface MissingField {readonly key:CompletenessKey;readonly question:string}
const questions:Readonly<Record<CompletenessKey,string>>={
 display_name:"What working name should this character have?",
 origin:"Is this an original, imported or interpretation identity?",
 adult_age:"What supported adult-age classification is known, if any?",
 species:"What fictional species is known, and what is its basis?",
 initial_provenance:"Which source supports the initial record?",
 collection_id:"Which private collection is authorized?"
};
function no(code:string):Result<never>{return {status:"BLOCKED",phase:"completeness",issues:[issue(code,"/","Use the approved profile and structurally valid metadata.")]} }
function assess(key:CompletenessKey,claim:unknown):FieldAssessment{
 if(typeof claim==="object"&&claim!==null&&"status" in claim){
   if(claim.status==="not_applicable"&&"reason" in claim&&typeof claim.reason==="string"&&claim.reason.trim())return {key,status:"excluded"};
   if(claim.status==="confirmed"&&"basis" in claim&&Array.isArray(claim.basis)&&claim.basis.length>0)return {key,status:"complete"};
 }
 return {key,status:"incomplete"};
}
export function completeness(record:Character,draftSnapshot:DomainMap|undefined,profile:Profile=REGISTRATION_PROFILE):Result<Completeness>{
 if(!profile||profile.id!=="registration"||profile.version!=="1.0.0")return no("compatibility_profile");
 const shaped=validateShape(record);
 if(shaped.status!=="PASS"||shaped.value.record_type!=="character")return no("shape_character");
 const chr=shaped.value;
 const issues:Issue[]=semanticFields(chr,"",new Set());
 if(issues.length)return {status:"FAIL",phase:"completeness",issues:ordered(issues)};
 let species:unknown;
 if(draftSnapshot!==undefined){
   // A temporary shape probe, not an allocated or persisted revision.
   const probe:CharacterRevision={standard:chr.standard,schema_version:chr.schema_version,record_type:"character_revision",id:chr.id,display_id:"WDX-REV-000001",revision:1,created_at:chr.created_at,updated_at:chr.updated_at,privacy:"private",provenance:chr.provenance,extensions:{},payload:{character_id:chr.id,parent_refs:[],approval:"draft",snapshot:draftSnapshot,source_refs:chr.provenance}};
   const result=validateShape(probe);
   if(result.status!=="PASS"||result.value.record_type!=="character_revision")return no("shape_snapshot");
   species=result.value.payload.snapshot.M01?.species;
   // Only assess the profile's species claim. Other domain/registered-unit
   // checks belong to validateInventory, which is required for registration.
   const speciesOnly:CharacterRevision={...result.value,payload:{...result.value.payload,snapshot:species===undefined?{}:{M01:{species:result.value.payload.snapshot.M01!.species!}}}};
   const semantic=semanticFields(speciesOnly,"",new Set());
   if(semantic.length)return {status:"FAIL",phase:"completeness",issues:ordered(semantic)};
 }
 const fields:FieldAssessment[]=[
  {key:"display_name",status:"complete"},{key:"origin",status:"complete"},
  assess("adult_age",chr.payload.adult_age),assess("species",species),
  {key:"initial_provenance",status:"complete"},{key:"collection_id",status:"complete"}
 ];
 const numerator=fields.filter(f=>f.status==="complete").length,denominator=fields.filter(f=>f.status!=="excluded").length;
 return {status:"PASS",phase:"completeness",issues:[],value:{profile:REGISTRATION_PROFILE,numerator,denominator,percentage:denominator===0?null:numerator/denominator*100,assessment:denominator===0?"not_assessed":"assessed",fields}};
}
export function suggestMissing(record:Character,draftSnapshot:DomainMap|undefined,profile:Profile=REGISTRATION_PROFILE):Result<readonly MissingField[]>{
 const assessed=completeness(record,draftSnapshot,profile);
 if(assessed.status!=="PASS")return assessed;
 return {status:"PASS",phase:"completeness",issues:[],value:assessed.value.fields.filter(f=>f.status==="incomplete").map(f=>({key:f.key,question:questions[f.key]}))};
}
