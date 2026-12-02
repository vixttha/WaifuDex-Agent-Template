// Strict bounded byte ingestion. JSON is data, never executable instructions.
import type {Result, Issue} from "./types.js";
export const MAX_RECORD_BYTES = 256 * 1024;
export const MAX_TEXT_BYTES = 128 * 1024;
export const MAX_DEPTH = 64;
const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", {fatal:true, ignoreBOM:true});
const forbidden = new Set(["__proto__", "constructor", "prototype"]);
export function isForbiddenKey(key:string):boolean { return forbidden.has(key); }
export function validUnicode(text:string):boolean {
  for(let i=0;i<text.length;i++){
    const c=text.charCodeAt(i);
    if(c>=0xd800 && c<=0xdbff){
      const next=text.charCodeAt(++i);
      if(!(next>=0xdc00 && next<=0xdfff))return false;
    }else if(c>=0xdc00 && c<=0xdfff)return false;
  }
  return true;
}
export function validText(text:string):boolean {
  return text.length<=MAX_TEXT_BYTES && validUnicode(text) && encoder.encode(text).byteLength<=MAX_TEXT_BYTES;
}
export function validNumber(n:number):boolean {
  return Number.isFinite(n) && (!Number.isInteger(n) || Number.isSafeInteger(n));
}
class ParseFault extends Error { constructor(readonly code:string){super(code)} }
function fail(code:string):never {throw new ParseFault(code)}
function reject(code:string):Result<never>{
  const issue:Issue={code,path:"/",severity:"error",required_action:"Supply valid bounded UTF-8 JSON."};
  return {status:"FAIL",phase:"parse",issues:[issue]};
}
// Use native view slots, never shadowable properties on caller-owned views.
const typedArrayPrototype=Object.getPrototypeOf(Uint8Array.prototype);
const intrinsicViewTag=Object.getOwnPropertyDescriptor(typedArrayPrototype,Symbol.toStringTag)!.get!;
const intrinsicViewBuffer=Object.getOwnPropertyDescriptor(typedArrayPrototype,"buffer")!.get!;
const intrinsicViewLength=Object.getOwnPropertyDescriptor(typedArrayPrototype,"byteLength")!.get!;
const intrinsicViewOffset=Object.getOwnPropertyDescriptor(typedArrayPrototype,"byteOffset")!.get!;
const intrinsicBufferLength=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,"byteLength")!.get!;
const intrinsicViewValues=Uint8Array.prototype.values;
export type ByteView={buffer:ArrayBuffer;length:number;offset:number};
export function inspectByteView(value:unknown):ByteView|undefined{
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
export function parseRecord(bytes:Uint8Array):Result<unknown>{
  const view=inspectByteView(bytes);
  if(!view)return reject("parse_input");
  if(view.length>MAX_RECORD_BYTES)return reject("resource_record_bytes");
  let input:string;
  try{
    const admitted=new Uint8Array(view.buffer,view.offset,view.length);
    if(admitted[0]===0xef && admitted[1]===0xbb && admitted[2]===0xbf)return reject("parse_bom");
    input=decoder.decode(admitted);
  }catch{return reject("parse_utf8")}
  let pos=0;
  const ws=()=>{while(pos<input.length && (input[pos]===" "||input[pos]==="\t"||input[pos]==="\r"||input[pos]==="\n"))pos++};
  const take=(ch:string)=>{ws();if(input[pos]!==ch)fail("parse_syntax");pos++};
  function string():string{
    ws();const start=pos;
    if(input[pos++]!=='"')fail("parse_syntax");
    while(pos<input.length){
      const c=input.charCodeAt(pos++);
      if(c===34){
        let out:unknown;
        try{out=JSON.parse(input.slice(start,pos))}catch{fail("parse_string")}
        if(typeof out!=="string")fail("parse_string");
        if(!validUnicode(out))fail("parse_unicode");
        if(!validText(out))fail("resource_text_bytes");
        return out;
      }
      if(c<32)fail("parse_string");
      if(c===92){
        const escape=input[pos++];
        if(escape===undefined)fail("parse_string");
        if(escape==="u"){
          if(!/^[0-9a-fA-F]{4}$/.test(input.slice(pos,pos+4)))fail("parse_string");
          pos+=4;
        }else if(!'"\\/bfnrt'.includes(escape))fail("parse_string");
      }
    }
    return fail("parse_string");
  }
  const numPattern=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
  function value(depth:number):unknown{
    ws();const c=input[pos];
    if(c==='"')return string();
    if(c==="{"||c==="["){
      if(depth>MAX_DEPTH)fail("resource_depth");
      pos++;ws();
      if(c==="{"){
        const obj:Record<string,unknown>=Object.create(null) as Record<string,unknown>;
        const seen=new Set<string>();
        if(input[pos]==="}"){pos++;return obj}
        for(;;){
          const key=string();
          if(isForbiddenKey(key))fail("parse_prototype_key");
          if(seen.has(key))fail("parse_duplicate_key");
          seen.add(key);take(":");obj[key]=value(depth+1);ws();
          if(input[pos]==="}"){pos++;return obj}
          take(",");
        }
      }
      const arr:unknown[]=[];
      if(input[pos]==="]"){pos++;return arr}
      for(;;){arr.push(value(depth+1));ws();if(input[pos]==="]"){pos++;return arr}take(",")}
    }
    for(const [token,result] of [["true",true],["false",false],["null",null]] as const){
      if(input.startsWith(token,pos)){pos+=token.length;return result}
    }
    numPattern.lastIndex=pos;const m=numPattern.exec(input);
    if(!m)fail("parse_syntax");
    pos=numPattern.lastIndex;const n=Number(m[0]);
    if(!validNumber(n))fail("parse_number");
    return n;
  }
  try{
    const parsed=value(1);ws();if(pos!==input.length)fail("parse_trailing_data");
    return {status:"PASS",phase:"parse",value:parsed,issues:[]};
  }catch(e){return reject(e instanceof ParseFault?e.code:"parse_invalid")}
}
