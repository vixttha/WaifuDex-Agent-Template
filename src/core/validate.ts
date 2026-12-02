// Structural and semantic verification are separate. No canonical mutation or I/O.
import * as validators from "../../dist/validators.mjs";
import type {RecordEnvelope,RecordType,Json,Result,Issue,HashAdapter} from "./types.js";
import {parseRecord,MAX_RECORD_BYTES,validText} from "./parse.js";
import {canonicalBytes,digestRecord} from "./canonical.js";
import {object,issue,ordered,keyOf,collectLinks,dependencyCycle,semanticFields,compareTime,UUID_PATTERN,DIGEST_PATTERN,type VerifiedRecord} from "./references.js";
export const MAX_RECORD_VERSIONS=5000;
export const MAX_INVENTORY_BYTES=128*1024*1024;
// Internal auxiliary admission policy; the public index is unchanged.
export const MAX_AUXILIARY_BYTES=16*1024*1024;
export const MAX_HISTORY_ROWS=100000;
const MAX_UNIT_ENTRIES=5000;
const unitEncoder=new TextEncoder();
export interface PinnedRecord {readonly id:string;readonly revision:number;readonly type:RecordType;readonly sha256:string;readonly bytes:Uint8Array}
export interface ValidationContext {
 readonly collection_id:string;readonly sha256:HashAdapter;readonly registered_units?:readonly string[];
 readonly observed_context_digest?:string;readonly expected_context_digest?:string;
}
export interface ValidatedInventory {
 readonly collection_id:string;
 readonly entries:readonly VerifiedRecord[];
 readonly schema_version:"1.0.0";
 readonly profile:"wdx-ucms-w02";
 readonly observed_context_digest?:string;
 readonly expected_context_digest?:string;
}
type Checked<T>=Result<T>&{readonly schema_version:"1.0.0";readonly profile:"wdx-ucms-w02"};
const brand=new WeakSet<object>();
export function isValidatedInventory(value:unknown):value is ValidatedInventory{return object(value)&&brand.has(value)}
function no(code:string,phase:string,path="/",status:"FAIL"|"BLOCKED"="FAIL"):Checked<never>{
 return {status,phase,issues:[issue(code,path,"Resolve the recorded validation condition before proceeding.")],schema_version:"1.0.0",profile:"wdx-ucms-w02"};
}
function ok<T>(phase:string,value:T):Checked<T>{return {status:"PASS",phase,value,issues:[],schema_version:"1.0.0",profile:"wdx-ucms-w02"}}
const typeNames=new Set(Object.keys(validators));
export function validateShape(input:unknown):Checked<RecordEnvelope>{
 const canonical=canonicalBytes(input as Json);
 if(canonical.status!=="PASS")return no("shape_nondata","shape");
 const parsed=parseRecord(canonical.value);
 if(parsed.status!=="PASS"||!object(parsed.value))return no("shape_invalid","shape");
 const x=parsed.value;
 if(x.standard==="WDX-UCMS"&&typeof x.schema_version==="string"&&x.schema_version!=="1.0.0")return no("compatibility_version","shape","/schema_version","BLOCKED");
 if(typeof x.record_type!=="string"||!typeNames.has(x.record_type))return no("shape_record_type","shape","/record_type");
 const validator=validators[x.record_type as RecordType];
 if(!validator(x))return no("shape_invalid","shape");
 return ok("shape",x as unknown as RecordEnvelope);
}
function deepFreeze<T>(x:T):T{
 if(x!==null&&typeof x==="object"){for(const value of Object.values(x))deepFreeze(value);Object.freeze(x)}
 return x;
}
function bytesEqual(a:Uint8Array,b:Uint8Array){return a.length===b.length&&a.every((v,i)=>v===b[i])}
// Use native view slots, never shadowable properties on caller-owned views.
const typedArrayPrototype=Object.getPrototypeOf(Uint8Array.prototype);
const intrinsicViewTag=Object.getOwnPropertyDescriptor(typedArrayPrototype,Symbol.toStringTag)!.get!;
const intrinsicViewBuffer=Object.getOwnPropertyDescriptor(typedArrayPrototype,"buffer")!.get!;
const intrinsicViewLength=Object.getOwnPropertyDescriptor(typedArrayPrototype,"byteLength")!.get!;
const intrinsicViewOffset=Object.getOwnPropertyDescriptor(typedArrayPrototype,"byteOffset")!.get!;
const intrinsicBufferLength=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,"byteLength")!.get!;
const intrinsicViewValues=Uint8Array.prototype.values;
type ByteView={buffer:ArrayBuffer;length:number;offset:number};
function inspectByteView(value:unknown):ByteView|undefined{
 try{
   if(intrinsicViewTag.call(value)!=="Uint8Array")return undefined;
   const buffer=intrinsicViewBuffer.call(value) as ArrayBuffer;
   const capacity=intrinsicBufferLength.call(buffer) as number; // Reject shared backing stores.
   intrinsicViewValues.call(value as Uint8Array); // Reject detached and out-of-bounds views.
   const length=intrinsicViewLength.call(value) as number,offset=intrinsicViewOffset.call(value) as number;
   if(offset+length>capacity)return undefined;
   return {buffer,length,offset};
 }catch{return undefined}
}
// Capture and charge every supplied unit, including duplicates, before building a lookup.
export function captureUnitRegistry(input:unknown):Checked<{units:readonly string[];bytes:number}>{
 const units=input===undefined?[]:input;
 if(!Array.isArray(units))return no("scope_unit_registry","semantic","/","BLOCKED");
 const count=units.length;
 if(count>MAX_UNIT_ENTRIES)return no("resource_unit_count","semantic","/","BLOCKED");
 const captured:string[]=[];let bytes=0;
 for(let i=0;i<count;i++){
   const unit:unknown=units[i];
   if(typeof unit!=="string"||!validText(unit))return no("scope_unit_registry","semantic","/","BLOCKED");
   bytes+=unitEncoder.encode(unit).byteLength;
   if(bytes>MAX_AUXILIARY_BYTES)return no("resource_auxiliary_bytes","semantic","/","BLOCKED");
   if(!/^[a-z][a-z0-9-]*(?:\.[a-z][a-z0-9-]*)+$/.test(unit))return no("scope_unit_registry","semantic","/","BLOCKED");
   captured.push(unit);
 }
 return ok("semantic",{units:captured,bytes});
}
export async function validateInventory(entries:readonly PinnedRecord[],context:ValidationContext):Promise<Checked<ValidatedInventory>>{
 if(!Array.isArray(entries)||!context)return no("scope_context","semantic","/","BLOCKED");
 const {collection_id,sha256,expected_context_digest,observed_context_digest,registered_units}=context;
 if(typeof collection_id!=="string"||!UUID_PATTERN.test(collection_id)||typeof sha256!=="function")return no("scope_context","semantic","/","BLOCKED");
 const count=entries.length;
 if(count>MAX_RECORD_VERSIONS)return no("resource_record_count","semantic");
 if(observed_context_digest!==undefined&&(typeof observed_context_digest!=="string"||!DIGEST_PATTERN.test(observed_context_digest)))return no("scope_context_digest","semantic","/","BLOCKED");
 if(expected_context_digest!==undefined&&(typeof expected_context_digest!=="string"||!DIGEST_PATTERN.test(expected_context_digest)||expected_context_digest!==observed_context_digest))return no("scope_context_digest","semantic","/","BLOCKED");
 const registry=captureUnitRegistry(registered_units);
 if(registry.status!=="PASS")return registry;
 // Admit the exact count and byte total before parse, hash or byte copying.
 const admitted:{pin:PinnedRecord;view:ByteView}[]=[];let total=0;
 for(let i=0;i<count;i++){
   const e=entries[i];
   if(!e)return no("shape_inventory_entry","semantic");
   const {id,revision,type,sha256:pinDigest,bytes}=e;
   const view=inspectByteView(bytes);
   if(!view)return no("shape_inventory_entry","semantic");
   if(view.length>MAX_RECORD_BYTES)return no("resource_record_bytes","semantic");
   total+=view.length;if(total>MAX_INVENTORY_BYTES)return no("resource_aggregate_bytes","semantic");
   admitted.push({pin:{id,revision,type,sha256:pinDigest,bytes},view});
 }
 // Own every admitted byte and scalar before any asynchronous adapter call.
 const snapshot:PinnedRecord[]=[];
 try{
   for(const {pin,view} of admitted){
     const current=inspectByteView(pin.bytes);
     if(!current||current.buffer!==view.buffer||current.offset!==view.offset||current.length!==view.length)return no("shape_inventory_entry","semantic");
     // The explicit, fixed-length source view cannot copy beyond the charged range.
     const bytes=new Uint8Array(new Uint8Array(view.buffer,view.offset,view.length));
     snapshot.push({...pin,bytes});
   }
 }catch{return no("shape_inventory_entry","semantic")}
 const units=new Set(registry.value.units);
 const byKey=new Map<string,{entry:VerifiedRecord;raw:Uint8Array;path:string}>(),byId=new Map<string,RecordType>(),display=new Map<string,string>();
 const errors:Issue[]=[];let blocked=false;
 const add=(code:string,path:string,action="Reconcile the exact inventory and references.")=>errors.push(issue(code,path,action));
 for(let i=0;i<snapshot.length;i++){
   const pin=snapshot[i];const path="/records/"+i;
   if(!pin||typeof pin.id!=="string"||!UUID_PATTERN.test(pin.id)||!Number.isSafeInteger(pin.revision)||pin.revision<1||!typeNames.has(pin.type)||typeof pin.sha256!=="string"||!DIGEST_PATTERN.test(pin.sha256)){add("shape_inventory_pin",path);continue}
   const raw=pin.bytes;
   const parsed=parseRecord(raw);
   if(parsed.status!=="PASS"){for(const q of parsed.issues)add(q.code,path,q.required_action);continue}
   const shape=validateShape(parsed.value);
   if(shape.status!=="PASS"){if(shape.status==="BLOCKED")blocked=true;for(const q of shape.issues)add(q.code,path+(q.path==="/"?"":q.path),q.required_action);continue}
   const rec=shape.value;
   if(rec.id!==pin.id||rec.revision!==pin.revision||rec.record_type!==pin.type){add("identity_pin_mismatch",path);continue}
   const key=keyOf(rec.id,rec.revision),prior=byKey.get(key);
   if(prior){
     if(prior.entry.sha256!==pin.sha256||!bytesEqual(prior.raw,raw))add("conflict_record_version",path);
     continue;
   }
   const calculated=await digestRecord(rec,sha256);
   if(calculated.status!=="PASS"){blocked=true;add("unavailable_hash",path);continue}
   if(calculated.value!==pin.sha256){add("digest_mismatch",path);continue}
   const priorType=byId.get(rec.id);
   if(priorType&&priorType!==rec.record_type){add("identity_type_conflict",path);continue}
   const previousId=display.get(rec.display_id);
   if(previousId&&previousId!==rec.id){add("identity_display_conflict",path);continue}
   byId.set(rec.id,rec.record_type);display.set(rec.display_id,rec.id);
   byKey.set(key,{entry:{record:rec,sha256:pin.sha256},raw,path});
   if(Object.values(rec.extensions).some(x=>x.required)){blocked=true;add("compatibility_required_extension",path+"/extensions","Required extensions are not executable in W02.")}
   errors.push(...semanticFields(rec,path,units));
 }
 if(errors.length)return {status:blocked?"BLOCKED":"FAIL",phase:"semantic",issues:ordered(errors),schema_version:"1.0.0",profile:"wdx-ucms-w02"};
 if(byId.get(collection_id)!=="collection")add("scope_collection_missing","/collection_id");
 const edges=new Map<string,Set<string>>();
 for(const [key,row] of byKey){
   const rec=row.entry.record,path=row.path;
   const links=collectLinks(rec),deps=new Set<string>();edges.set(key,deps);
   for(const link of links.pinned){
     const targetKey=keyOf(link.ref.id,link.ref.revision),target=byKey.get(targetKey);
     if(!target){add("missing_ref",path+link.path);continue}
     if(target.entry.record.record_type!==link.ref.type){add("ref_type_mismatch",path+link.path);continue}
     if(target.entry.sha256!==link.ref.sha256){add("ref_digest_mismatch",path+link.path);continue}
     // Exact pinned dependencies cannot form circular content hashes. UUID-only
     // fictional relationship endpoints are not dependency edges.
     deps.add(targetKey);
     const t=target.entry.record;
     if(rec.record_type==="asset"&&t.record_type==="asset"&&link.field==="parent_asset_ref"&&rec.id===t.id)add("asset_parent_identity",path+link.path);
     if(t.record_type==="character_revision"&&["parent_refs","restored_from","basis_revision","base_revision","active_draft_refs"].includes(link.field)){
       const owner=rec.record_type==="character"?rec.id:"character_id" in rec.payload?rec.payload.character_id:undefined;
       if(owner!==undefined&&owner!==t.payload.character_id)add("scope_revision_character",path+link.path);
       if(rec.record_type==="character_revision"&&["parent_refs","restored_from"].includes(link.field)&&(rec.id===t.id&&t.revision>=rec.revision||compareTime(t.created_at,rec.created_at)===1))add("revision_parent_order",path+link.path);
     }
     if(t.record_type==="character_dna"&&"character_id" in rec.payload&&rec.payload.character_id!==t.payload.character_id)add("scope_dna_character",path+link.path);
     if(rec.record_type==="character_revision"&&t.record_type==="character_dna"&&link.field==="dna_ref"&&t.payload.basis_revision){
       const basisRef=t.payload.basis_revision,basis=byKey.get(keyOf(basisRef.id,basisRef.revision))?.entry;
       // Other link diagnostics handle missing, wrong-type and wrong-digest bases.
       if(basis?.record.record_type==="character_revision"&&basis.sha256===basisRef.sha256){
         const prior=basis.record;
         if(compareTime(prior.created_at,rec.created_at)===1||(prior.id===rec.id&&prior.revision>=rec.revision))add("dna_basis_order",path+link.path);
       }
     }
   }
   for(const link of links.identities){
     const type=byId.get(link.id);
     if(!type)add("missing_identity",path+link.path);else if(link.type&&link.type!==type)add("identity_ref_type",path+link.path);
   }
   if(rec.record_type==="character"){
     if(rec.payload.collection_id!==collection_id)add("scope_home_collection",path+"/payload/collection_id");
     const initial=rec.payload.initial_provenance;
     if(!rec.provenance.some(x=>x.id===initial.id&&x.revision===initial.revision&&x.type===initial.type&&x.sha256===initial.sha256))add("missing_initial_provenance",path+"/provenance");
   }
 }
 if(dependencyCycle(edges))add("conflict_dependency_cycle","/records");
 if(errors.length)return {status:"FAIL",phase:"semantic",issues:ordered(errors),schema_version:"1.0.0",profile:"wdx-ucms-w02"};
 const value:ValidatedInventory={collection_id,entries:[...byKey.values()].map(x=>x.entry),schema_version:"1.0.0",profile:"wdx-ucms-w02",...(observed_context_digest!==undefined?{observed_context_digest}:{}),...(expected_context_digest!==undefined?{expected_context_digest}:{})};
 deepFreeze(value);brand.add(value);return ok("semantic",value);
}
