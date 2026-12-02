// RFC 8785 serialization of the accepted bounded I-JSON subset.
// Records use exact canonical UTF-8 bytes; hashes are supplied by an injected crypto adapter.
import type {Json, RecordEnvelope, Result, HashAdapter, Issue} from "./types.js";
import {MAX_RECORD_BYTES,MAX_DEPTH,isForbiddenKey,validText,validNumber} from "./parse.js";
const encoder=new TextEncoder();
class CanonicalFault extends Error{constructor(readonly code:string){super(code)}}
function reject(code:string,phase:string,status:"FAIL"|"BLOCKED"="FAIL"):Result<never>{
  const issue:Issue={code,path:"/",severity:"error",required_action:"Supply valid bounded JSON and an available trusted hash adapter."};
  return {status,phase,issues:[issue]};
}
export function canonicalBytes(value:Json):Result<Uint8Array>{
  const parts:string[]=[];let size=0;
  const active=new Set<object>();
  function bad(code:string):never{throw new CanonicalFault(code)}
  function push(part:string){size+=encoder.encode(part).length;if(size>MAX_RECORD_BYTES)bad("resource_record_bytes");parts.push(part)}
  function string(s:string){if(!validText(s))bad("canonical_text");push(JSON.stringify(s))}
  function visit(x:unknown,depth:number){
    if(x===null){push("null");return}
    if(typeof x==="string"){string(x);return}
    if(typeof x==="boolean"){push(x?"true":"false");return}
    if(typeof x==="number"){if(!validNumber(x))bad("canonical_number");push(JSON.stringify(x));return}
    if(typeof x!=="object"||x===null)bad("canonical_type");
    if(depth>MAX_DEPTH)bad("resource_depth");
    if(active.has(x))bad("canonical_cycle");active.add(x);
    try{
      if(Array.isArray(x)){
        if(x.length>MAX_RECORD_BYTES)bad("resource_record_bytes");
        const keys=Reflect.ownKeys(x);
        if(keys.length!==x.length+1 || keys.some(k=>typeof k!=="string"||(k!=="length"&&!/^(0|[1-9][0-9]*)$/.test(k))))bad("canonical_array");
        push("[");
        for(let i=0;i<x.length;i++){
          const d=Object.getOwnPropertyDescriptor(x,String(i));if(!d||!("value" in d)||!d.enumerable)bad("canonical_array");
          if(i)push(",");visit(d.value,depth+1);
        }
        push("]");return;
      }
      const proto=Object.getPrototypeOf(x);
      if(proto!==null&&proto!==Object.prototype)bad("canonical_object");
      const keys=Reflect.ownKeys(x);
      if(keys.some(k=>typeof k!=="string"))bad("canonical_key");
      // Each member needs quotes, a colon and at least one value byte.
      // UTF-16 key length is a lower bound on JSON UTF-8 key bytes.
      // Reflection itself is host-boundary work, but impossible objects need no sort.
      let minimum=2+(keys.length?keys.length-1:0)+4*keys.length;
      if(minimum>MAX_RECORD_BYTES-size)bad("resource_record_bytes");
      for(const key of keys as string[]){
        minimum+=key.length;
        if(minimum>MAX_RECORD_BYTES-size)bad("resource_record_bytes");
      }
      const sorted=(keys as string[]).sort();
      push("{");
      for(let i=0;i<sorted.length;i++){
        const key=sorted[i];if(key===undefined||isForbiddenKey(key))bad("canonical_key");
        const d=Object.getOwnPropertyDescriptor(x,key);if(!d||!("value" in d)||!d.enumerable)bad("canonical_object");
        if(i)push(",");string(key);push(":");visit(d.value,depth+1);
      }
      push("}");
    }finally{active.delete(x)}
  }
  try{visit(value,1);return {status:"PASS",phase:"canonical",value:encoder.encode(parts.join("")),issues:[]}}
  catch(e){return reject(e instanceof CanonicalFault?e.code:"canonical_invalid","canonical")}
}
async function digest(value:Json,sha256:HashAdapter):Promise<Result<string>>{
  const serialized=canonicalBytes(value);
  if(serialized.status!=="PASS")return serialized;
  try{
    const result=await sha256(serialized.value);
    if(typeof result!=="string"||!/^[0-9a-f]{64}$/.test(result))return reject("unavailable_hash","digest","BLOCKED");
    return {status:"PASS",phase:"digest",value:result,issues:[]};
  }catch{return reject("unavailable_hash","digest","BLOCKED")}
}
export function digestRecord(value:RecordEnvelope,sha256:HashAdapter):Promise<Result<string>>{
  return digest(value as unknown as Json,sha256);
}
// Exact approval-link exclusion for the candidate digest. The immutable record digest
// above includes all fields. Only an existing payload.decision_ref is omitted here.
export async function candidateDigest(value:RecordEnvelope,sha256:HashAdapter):Promise<Result<string>>{
  const serialized=canonicalBytes(value as unknown as Json);
  if(serialized.status!=="PASS")return serialized;
  const copy:unknown=JSON.parse(new TextDecoder().decode(serialized.value));
  if(typeof copy!=="object"||copy===null||Array.isArray(copy)||!("payload" in copy)||typeof copy.payload!=="object"||copy.payload===null||Array.isArray(copy.payload))return reject("canonical_payload","canonical");
  if(Object.hasOwn(copy.payload,"decision_ref"))delete (copy.payload as Record<string,Json>).decision_ref;
  return digest(copy as unknown as Json,sha256);
}
