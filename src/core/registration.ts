// Pure draft registration. The caller provides an authorized context and trusted
// adapters. A PASS result is not an approval, durable allocation or write receipt.
import type {Character,CharacterRevision,DomainMap,Extensions,HashAdapter,Issue,Json,RecordEnvelope,Ref_source,Ref_character_revision,Result} from "./types.js";
import {canonicalBytes,digestRecord} from "./canonical.js";
import {parseRecord,validText} from "./parse.js";
import {validateInventory,validateShape,isValidatedInventory,captureUnitRegistry,MAX_RECORD_VERSIONS,MAX_INVENTORY_BYTES,MAX_AUXILIARY_BYTES,MAX_HISTORY_ROWS,type PinnedRecord,type ValidatedInventory} from "./validate.js";
import {object,issue,ordered,timestamp,canonicalLanguage,UUID_PATTERN,DIGEST_PATTERN} from "./references.js";
import {completeness,suggestMissing,REGISTRATION_PROFILE,type Completeness,type MissingField} from "./completeness.js";
type Payload=Character["payload"];
export interface RegistrationInput {
 readonly display_name:Payload["display_name"];readonly origin:Payload["origin"];readonly adult_age:Payload["adult_age"];
 readonly initial_provenance:Ref_source;readonly aliases?:Payload["aliases"];readonly symbols?:Payload["symbols"];
 readonly origin_relations?:Payload["origin_relations"];readonly tags?:Payload["tags"];readonly favorite?:boolean;readonly rating?:number;
 readonly draft_snapshot?:DomainMap;readonly source_refs?:readonly Ref_source[];readonly extensions?:Extensions;
 readonly age_evidence?:"unknown"|"adult"|"underage"|"conflicting";
}
export interface HistoricalIdentity {readonly id:string;readonly display_id:string}
export interface RegistrationContext {
 readonly operation:"prepare_registration";readonly collection_id:string;
 readonly history:{readonly complete:true;readonly identities:readonly HistoricalIdentity[]};
 readonly allocate_uuid:()=>string;readonly now:()=>string;readonly sha256:HashAdapter;
 readonly registered_units?:readonly string[];
 readonly expected_context_digest?:string;readonly observed_context_digest?:string;
}
export interface RegistrationCandidate {
 readonly character:Character;readonly draft_revision?:CharacterRevision;
 readonly records:readonly PinnedRecord[];
 readonly membership_proposal:{readonly collection_id:string;readonly add_character_id:string};
 readonly completeness:Completeness;readonly missing:readonly MissingField[];
 readonly source_intake:"caller_supplied_only";readonly next_action:"owner_review";
 readonly expected_context_digest?:string;readonly observed_context_digest?:string;
}
const inputKeys=new Set(["display_name","origin","adult_age","initial_provenance","aliases","symbols","origin_relations","tags","favorite","rating","draft_snapshot","source_refs","extensions","age_evidence"]);
const prefixes="CHR|REV|DNA|FPR|ART|AST|REF|GEN|RCP|DSN|PRE|VAR|WLD|REL|JRN|COL|SRC|DEC";
const displayPattern=new RegExp("^WDX-("+prefixes+")-(?!0+$)[0-9]{6,}$");
function no(code:string,path="/",status:"FAIL"|"BLOCKED"="FAIL"):Result<never>{return {status,phase:"registration",issues:[issue(code,path,"Resolve the draft registration condition; do not commit or promote the record.")]}}
const normalize=(value:string)=>value.normalize("NFKC").toLowerCase();
function normalizedTimestamp(raw:string):string|undefined{
 const t=timestamp(raw);if(!t)return;
 const d=new Date(t.second*1000);if(!Number.isFinite(d.getTime()))return;
 const base=d.toISOString().slice(0,19);
 if(!/^\d{4}-/.test(base))return;
 return (t.leap?base.slice(0,17)+"60":base)+(t.fraction?"."+t.fraction:"")+"Z";
}
function refKey(r:Ref_source){return r.id+":"+r.revision+":"+r.sha256}
function normalizeLocalizedTree(node:unknown):void{
 if(Array.isArray(node)){for(const v of node)normalizeLocalizedTree(v);return}
 if(!object(node))return;
 if(typeof node.language==="string"&&typeof node.value==="string"&&Object.keys(node).length===2){
   const language=canonicalLanguage(node.language);if(language)node.language=language;
 }
 for(const [key,v] of Object.entries(node)){
   // A predicate value is opaque JSON, not localized metadata.
   if(key==="value"&&Object.hasOwn(node,"key")&&Object.hasOwn(node,"operator"))continue;
   normalizeLocalizedTree(v);
 }
}
function sourceKeys(r:Character):Set<string>{
 const origin=r.payload.origin,claim=origin.source_identity,keys=new Set<string>();
 if(origin.kind==="original"||!(claim?.status==="confirmed"||claim?.status==="proposed"))return keys;
 for(const label of claim.value)keys.add(normalize(label.value));
 return keys;
}
function underageConflict(input:RegistrationInput):boolean{
 if(input.age_evidence==="underage"||input.age_evidence==="conflicting")return true;
 const a=input.adult_age;
 if((a.status==="confirmed"||a.status==="proposed")&&a.value.chronological){
   const species=input.draft_snapshot?.M01?.species;
   // Chronological years are not a universal maturity rule for fictional species.
   // A specifically declared human age below the adult threshold is contradictory.
   const human=species?.status==="confirmed"&&species.value.some(v=>normalize(v.value)==="human");
   const age=a.value.chronological,n=Number(age.value);
   if(human&&(age.unit==="years"&&n<18||age.unit==="months"&&n<216||age.unit==="days"&&n<6570))return true;
 }
 return false;
}
export async function prepareRegistration(input:RegistrationInput,inventory:ValidatedInventory,context:RegistrationContext):Promise<Result<RegistrationCandidate>>{
 if(!isValidatedInventory(inventory)||!context)return no("scope_registration","/","BLOCKED");
 // Capture caller-owned context before invoking any trusted adapter or awaiting a hash.
 const {operation,collection_id,history,allocate_uuid,now:clock,sha256,registered_units,expected_context_digest,observed_context_digest}=context;
 if(operation!=="prepare_registration"||collection_id!==inventory.collection_id||!UUID_PATTERN.test(collection_id)||typeof allocate_uuid!=="function"||typeof clock!=="function"||typeof sha256!=="function")return no("scope_registration","/","BLOCKED");
 if(expected_context_digest!==inventory.expected_context_digest||observed_context_digest!==inventory.observed_context_digest||(expected_context_digest!==undefined&&(!DIGEST_PATTERN.test(expected_context_digest)||expected_context_digest!==observed_context_digest)))return no("scope_context_digest","/","BLOCKED");
 if(!history||history.complete!==true||!Array.isArray(history.identities))return no("scope_identity_history","/","BLOCKED");
 const rows=history.identities,count=rows.length;
 if(count>MAX_HISTORY_ROWS)return no("resource_history_count","/","BLOCKED");
 const registry=captureUnitRegistry(registered_units);
 if(registry.status!=="PASS")return no(registry.issues[0]?.code??"scope_unit_registry","/","BLOCKED");
 const capturedHistory:HistoricalIdentity[]=[];let auxiliaryBytes=registry.value.bytes;
 for(let i=0;i<count;i++){
   const row=rows[i];
   if(!row)return no("scope_identity_history","/","BLOCKED");
   const {id,display_id}=row;
   if(typeof id!=="string"||!UUID_PATTERN.test(id)||typeof display_id!=="string"||!validText(display_id)||!displayPattern.test(display_id))return no("scope_identity_history","/","BLOCKED");
   // Valid UUID and display-ID grammars are ASCII, so length is exact UTF-8 bytes.
   auxiliaryBytes+=id.length+display_id.length;
   if(auxiliaryBytes>MAX_AUXILIARY_BYTES)return no("resource_auxiliary_bytes","/","BLOCKED");
   capturedHistory.push({id,display_id});
 }
 const used=new Set<string>(),displayOwners=new Map<string,string>(),historyPairs=new Set<string>(),max=new Map<string,string>();
 for(const row of capturedHistory){
   const owner=displayOwners.get(row.display_id);if(owner&&owner!==row.id)return no("conflict_historical_display","/","BLOCKED");
   used.add(row.id);displayOwners.set(row.display_id,row.id);historyPairs.add(row.id+"|"+row.display_id);
   const split=row.display_id.split("-"),prefix=split[1]!,digits=split[2]!.replace(/^0+/,""),prior=max.get(prefix)??"0";
   // Compare bounded decimal strings; convert only the winning maxima for allocation.
   if(digits.length>prior.length||digits.length===prior.length&&digits>prior)max.set(prefix,digits);
 }
 for(const {record} of inventory.entries)if(!historyPairs.has(record.id+"|"+record.display_id))return no("scope_identity_history_incomplete","/","BLOCKED");
 // Clone data through the strict parser, never call methods from an input object.
 const canonical=canonicalBytes(input as unknown as Json);
 if(canonical.status!=="PASS")return no("shape_registration");
 const parsed=parseRecord(canonical.value);
 if(parsed.status!=="PASS"||!object(parsed.value)||Object.keys(parsed.value).some(k=>!inputKeys.has(k)))return no("shape_registration");
 const raw=parsed.value;
 if(raw.age_evidence!==undefined&&(typeof raw.age_evidence!=="string"||!["unknown","adult","underage","conflicting"].includes(raw.age_evidence)))return no("shape_age_evidence","/age_evidence");
 if(raw.age_evidence==="underage"||raw.age_evidence==="conflicting")return no("eligibility_age_conflict","/adult_age");
 if(!object(raw.origin)||!Array.isArray(raw.origin.source_refs)||!object(raw.initial_provenance)||raw.source_refs!==undefined&&!Array.isArray(raw.source_refs))return no("shape_registration");
 // Normalization applies only to newly supplied localized claims, not stored records,
 // original strings, opaque extensions or external IDs.
 normalizeLocalizedTree(raw.origin);
 if(raw.draft_snapshot!==undefined)normalizeLocalizedTree(raw.draft_snapshot);
 const value=raw as unknown as RegistrationInput;
 const sourceRefs=[value.initial_provenance,...value.origin.source_refs,...(value.source_refs??[])];
 if(sourceRefs.some(x=>!object(x)||Object.keys(x).length!==4||typeof x.id!=="string"||!UUID_PATTERN.test(x.id)||typeof x.revision!=="number"||!Number.isSafeInteger(x.revision)||x.revision<1||x.type!=="source"||typeof x.sha256!=="string"||!DIGEST_PATTERN.test(x.sha256)))return no("shape_source_ref","/initial_provenance");
 const provenance=[...new Map(sourceRefs.map(x=>[refKey(x),x])).values()];
 const collection=inventory.entries.filter(x=>x.record.record_type==="collection"&&x.record.id===collection_id);
 if(!collection.length)return no("scope_collection_missing","/collection_id","BLOCKED");
 const col=collection.reduce((a,b)=>a.record.revision>b.record.revision?a:b).record;
 // Initial shape probe uses existing context identity/time only; it has no
 // allocation, approval, registration side effect or durable meaning.
 const payload:Payload={display_name:value.display_name,origin:value.origin,adult_age:value.adult_age,maturity:"concept",activity:"active",approval:"draft",initial_provenance:value.initial_provenance,collection_id,
  ...(value.aliases!==undefined?{aliases:value.aliases}:{}),...(value.symbols!==undefined?{symbols:value.symbols}:{}),...(value.origin_relations!==undefined?{origin_relations:value.origin_relations}:{}),...(value.tags!==undefined?{tags:value.tags}:{}),...(value.favorite!==undefined?{favorite:value.favorite}:{}),...(value.rating!==undefined?{rating:value.rating}:{})};
 const common={standard:"WDX-UCMS",schema_version:"1.0.0",revision:1,privacy:"private",created_at:col.created_at,updated_at:col.created_at,provenance,extensions:value.extensions===undefined?{}:value.extensions} as const;
 const probe:Character={...common,record_type:"character",id:col.id,display_id:"WDX-CHR-000001",payload};
 const shape=validateShape(probe);
 if(shape.status!=="PASS")return shape;
 const sourcePins=new Set(inventory.entries.filter(x=>x.record.record_type==="source").map(x=>x.record.id+":"+x.record.revision+":"+x.sha256));
 if(provenance.some(r=>!sourcePins.has(refKey(r))))return no("missing_ref","/initial_provenance");
 if(value.draft_snapshot!==undefined){
   const draftProbe:CharacterRevision={...common,extensions:{},record_type:"character_revision",id:col.id,display_id:"WDX-REV-000001",payload:{character_id:col.id,parent_refs:[],approval:"draft",snapshot:value.draft_snapshot,source_refs:provenance}};
   if(validateShape(draftProbe).status!=="PASS")return no("shape_snapshot","/draft_snapshot");
 }
 if(underageConflict(value))return no("eligibility_age_conflict","/adult_age");
 const next=(prefix:string)=>"WDX-"+prefix+"-"+(BigInt(max.get(prefix)??"0")+1n).toString().padStart(6,"0");
 const characterDisplay=next("CHR"),revisionDisplay=value.draft_snapshot!==undefined?next("REV"):undefined;
 if(!validText(characterDisplay)||(revisionDisplay!==undefined&&!validText(revisionDisplay)))return no("scope_identity_history","/","BLOCKED");
 // Charge combined count before allocation, then charge canonical bytes incrementally.
 const inventoryLimit=(code:string)=>({status:"FAIL" as const,phase:"semantic",issues:[issue(code,"/","Resolve the recorded validation condition before proceeding.")],schema_version:"1.0.0" as const,profile:"wdx-ucms-w02" as const});
 if(inventory.entries.length+(value.draft_snapshot!==undefined?2:1)>MAX_RECORD_VERSIONS)return inventoryLimit("resource_record_count");
 const inherited:PinnedRecord[]=[];let combinedBytes=0;
 for(const entry of inventory.entries){
   const bytes=canonicalBytes(entry.record as unknown as Json);if(bytes.status!=="PASS")return bytes;
   combinedBytes+=bytes.value.byteLength;if(combinedBytes>MAX_INVENTORY_BYTES)return inventoryLimit("resource_aggregate_bytes");
   inherited.push({id:entry.record.id,revision:entry.record.revision,type:entry.record.record_type,sha256:entry.sha256,bytes:bytes.value});
 }
 let now:string|undefined,id:string,revId:string|undefined;
 try{
   const supplied:unknown=clock();
   if(typeof supplied!=="string"||!validText(supplied))return no("unavailable_time","/","BLOCKED");
   now=normalizedTimestamp(supplied);
   if(!now)return no("unavailable_time","/","BLOCKED");
 }catch{return no("unavailable_time","/","BLOCKED")}
 try{
   id=allocate_uuid();
   if(typeof id!=="string"||!UUID_PATTERN.test(id)||used.has(id))return no("identity_uuid_collision","/id");
   if(value.draft_snapshot!==undefined){
     revId=allocate_uuid();
     if(typeof revId!=="string"||!UUID_PATTERN.test(revId)||revId===id||used.has(revId))return no("identity_uuid_collision","/draft_revision/id");
   }
 }catch{return no("unavailable_allocator","/","BLOCKED")}
 const envelope={...common,created_at:now,updated_at:now};
 let chr:Character={...envelope,record_type:"character",id,display_id:characterDisplay,payload};
 const pins:PinnedRecord[]=[];
 async function pin(rec:RecordEnvelope):Promise<Result<PinnedRecord>>{
   const bytes=canonicalBytes(rec as unknown as Json);
   if(bytes.status!=="PASS")return bytes;
   combinedBytes+=bytes.value.byteLength;if(combinedBytes>MAX_INVENTORY_BYTES)return inventoryLimit("resource_aggregate_bytes");
   const hash=await digestRecord(rec,sha256);
   if(hash.status!=="PASS")return hash;
   return {status:"PASS",phase:"registration",issues:[],value:{id:rec.id,revision:rec.revision,type:rec.record_type,sha256:hash.value,bytes:bytes.value}};
 }
 let draft:CharacterRevision|undefined;
 if(revId!==undefined&&revisionDisplay!==undefined&&value.draft_snapshot!==undefined){
   draft={...envelope,extensions:{},record_type:"character_revision",id:revId,display_id:revisionDisplay,payload:{character_id:id,parent_refs:[],approval:"draft",snapshot:value.draft_snapshot,source_refs:provenance}};
   const p=await pin(draft);if(p.status!=="PASS")return p;
   pins.push(p.value);
   const draftRef:Ref_character_revision={id:revId,revision:1,type:"character_revision",sha256:p.value.sha256};
   chr={...chr,payload:{...chr.payload,active_draft_refs:[draftRef]}};
 }
 const p=await pin(chr);if(p.status!=="PASS")return p;
 pins.unshift(p.value);
 const checked=await validateInventory([...inherited,...pins],{collection_id,sha256,registered_units:registry.value.units,
  ...(expected_context_digest!==undefined?{expected_context_digest}:{}),
  ...(observed_context_digest!==undefined?{observed_context_digest}:{})});
 if(checked.status!=="PASS")return checked;
 const comp=completeness(chr,draft?.payload.snapshot,REGISTRATION_PROFILE);if(comp.status!=="PASS")return comp;
 const missing=suggestMissing(chr,draft?.payload.snapshot,REGISTRATION_PROFILE);if(missing.status!=="PASS")return missing;
 const labels=new Set([chr.payload.display_name,...(chr.payload.aliases??[])].map(normalize)),sources=sourceKeys(chr);
 const warnings:Issue[]=[];
 for(const {record} of inventory.entries){
   if(record.record_type!=="character")continue;
   if([record.payload.display_name,...(record.payload.aliases??[])].some(x=>labels.has(normalize(x))))warnings.push({code:"possible_duplicate_name",path:"/display_name",severity:"warning",required_action:"Review the potential duplicate before accepting the draft."});
   if(sources.size>0&&[...sourceKeys(record)].some(x=>sources.has(x)))warnings.push({code:"possible_duplicate_source",path:"/origin",severity:"warning",required_action:"Review the source identity; do not merge automatically."});
 }
 return {status:"PASS",phase:"registration",issues:ordered(warnings),value:{character:chr,...(draft?{draft_revision:draft}:{}),records:pins,membership_proposal:{collection_id,add_character_id:id},completeness:comp.value,missing:missing.value,source_intake:"caller_supplied_only",next_action:"owner_review",...(expected_context_digest!==undefined?{expected_context_digest}:{}),...(observed_context_digest!==undefined?{observed_context_digest}:{})}};
}
