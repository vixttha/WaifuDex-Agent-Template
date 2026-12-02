// Typed inventory links. Opaque extension and parameter data are deliberately inert.
import type {RecordEnvelope, RecordType, TypedRef, Issue} from "./types.js";
export const UUID_PATTERN=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const DIGEST_PATTERN=/^[0-9a-f]{64}$/;
export const keyOf=(id:string,revision:number)=>id+":"+revision;
export const object=(x:unknown):x is Record<string,unknown>=>typeof x==="object"&&x!==null&&!Array.isArray(x);
export function issue(code:string,path:string,action:string):Issue{return {code,path,severity:"error",required_action:action}}
export const cmp=(a:string,b:string)=>a<b?-1:a>b?1:0;
export function ordered(issues:Issue[]):Issue[]{return issues.sort((a,b)=>cmp(a.path,b.path)||cmp(a.code,b.code))}
export type PinnedLink={readonly ref:TypedRef;readonly path:string;readonly field:string};
export type IdentityLink={readonly id:string;readonly type?:RecordType;readonly path:string};
export type VerifiedRecord={readonly record:RecordEnvelope;readonly sha256:string};
export function isRef(x:unknown):x is TypedRef{
  return object(x)&&Object.keys(x).length===4&&typeof x.id==="string"&&UUID_PATTERN.test(x.id)&&typeof x.revision==="number"&&typeof x.type==="string"&&typeof x.sha256==="string";
}
const uuidFields:Readonly<Record<string,RecordType|undefined>>={
  character_id:"character",character_ids:"character",from_character_id:"character",to_character_id:"character",
  collection_id:"collection",collection_ids:"collection",member_ids:"character",generation_id:"generation",
  generation_ids:"generation",output_artwork_ids:"artwork",supersedes_id:"decision",target_ids:undefined
};
export function scanRecord(record:RecordEnvelope,visit:(node:unknown,path:string,field:string)=>void):void{
  function walk(node:unknown,path:string,field:string){
    visit(node,path,field);
    if(Array.isArray(node)){node.forEach((x,i)=>walk(x,path+"/"+i,field));return}
    if(!object(node)||isRef(node))return;
    for(const [k,v] of Object.entries(node)){
      if(path===""&&k==="extensions")continue;
      if(path==="/payload"&&((record.record_type==="collection"&&k==="preferences")||(record.record_type==="decision"&&k==="scope")))continue;
      if(k==="value"&&(path==="/payload/parameters"||(Object.hasOwn(node,"operator")&&Object.hasOwn(node,"key"))))continue;
      if(k==="allowed_values"||k==="prohibited_values")continue;
      const dynamic=path==="/payload/parameter_claims";
      walk(v,path+"/"+(dynamic?"*":k),dynamic?"":k);
    }
  }
  walk(record,"","");
}
export function collectLinks(record:RecordEnvelope):{pinned:PinnedLink[];identities:IdentityLink[]}{
  const pinned:PinnedLink[]=[],identities:IdentityLink[]=[];
  scanRecord(record,(node,path,field)=>{
    if(isRef(node)){pinned.push({ref:node,path,field});return}
    if(typeof node==="string"&&Object.hasOwn(uuidFields,field)){
      const type=uuidFields[field];identities.push(type?{id:node,type,path}:{id:node,path});
    }
    if(object(node)&&node.kind==="character"&&typeof node.id==="string"&&path.includes("/origin_relations/")&&path.endsWith("/target"))identities.push({id:node.id,type:"character",path:path+"/id"});
  });
  return {pinned,identities};
}
export function dependencyCycle(edges:ReadonlyMap<string,ReadonlySet<string>>):boolean{
  const indegree=new Map<string,number>();
  for(const key of edges.keys())indegree.set(key,0);
  for(const values of edges.values())for(const target of values)if(indegree.has(target))indegree.set(target,(indegree.get(target)??0)+1);
  const queue=[...indegree].filter(([,n])=>n===0).map(([k])=>k);let offset=0;
  while(offset<queue.length){
    const k=queue[offset++];if(k===undefined)break;
    for(const t of edges.get(k)??[]){if(!indegree.has(t))continue;const n=(indegree.get(t)??0)-1;indegree.set(t,n);if(n===0)queue.push(t)}
  }
  return offset!==indegree.size;
}
// RFC3339 calendar/offset validation, with documented UTC leap instants.
const leapDays=new Set(["1972-06-30","1972-12-31","1973-12-31","1974-12-31","1975-12-31","1976-12-31","1977-12-31","1978-12-31","1979-12-31","1981-06-30","1982-06-30","1983-06-30","1985-06-30","1987-12-31","1989-12-31","1990-12-31","1992-06-30","1993-06-30","1994-06-30","1995-12-31","1997-06-30","1998-12-31","2005-12-31","2008-12-31","2012-06-30","2015-06-30","2016-12-31"]);
type Time={second:number;leap:number;fraction:string};
export function timestamp(value:string):Time|undefined{
  const m=/^(\d{4})-(\d{2})-(\d{2})[Tt](\d{2}):(\d{2}):(\d{2})(?:\.(\d+))?([Zz]|[+-]\d{2}:\d{2})$/.exec(value);if(!m)return;
  const y=Number(m[1]),mon=Number(m[2]),d=Number(m[3]),h=Number(m[4]),min=Number(m[5]),s=Number(m[6]),zone=(m[8]??"").toUpperCase();
  if(mon<1||mon>12||d<1||h>23||min>59||s>60)return;
  const dt=new Date(0);dt.setUTCFullYear(y,mon-1,d);dt.setUTCHours(h,min,Math.min(s,59),0);
  if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==mon-1||dt.getUTCDate()!==d)return;
  let offset=0;
  if(zone!=="Z"){const oh=Number(zone.slice(1,3)),om=Number(zone.slice(4,6));if(oh>23||om>59)return;offset=(zone[0]==="-"?-1:1)*(oh*60+om)}
  const second=dt.getTime()/1000-offset*60;
  if(s===60){const iso=new Date(second*1000).toISOString();if(!iso.endsWith("T23:59:59.000Z")||!leapDays.has(iso.slice(0,10)))return}
  const fraction=m[7]??"";let end=fraction.length;
  while(end>0&&fraction.charCodeAt(end-1)===48)end--;
  return {second,leap:s===60?1:0,fraction:end===fraction.length?fraction:fraction.slice(0,end)};
}
export function compareTime(a:string,b:string):number|undefined{
  const x=timestamp(a),y=timestamp(b);if(!x||!y)return;
  return compareParsedTime(x,y);
}
// Internal comparator used for precomputed revision chronology ranks.
export function compareParsedTime(x:Time,y:Time):number{
  if(x.second!==y.second)return x.second<y.second?-1:1;
  if(x.leap!==y.leap)return x.leap-y.leap;
  // Trailing zeros were removed; lexicographic order then equals zero-padded order.
  return cmp(x.fraction,y.fraction);
}
export function canonicalLanguage(value:string):string|undefined{
  if(value.toLowerCase()==="und")return "und";
  if(/^[xX](?:-[A-Za-z0-9]{1,8})+$/.test(value))return value.toLowerCase();
  try{return Intl.getCanonicalLocales(value)[0]}catch{return undefined}
}
const builtInUnits=new Set(["cm","mm","m","kg","in","ft","lb","years","months","days"]);
const dateKeys=new Set(["created_at","updated_at","started_at","ended_at","observed_at","occurred_at","decided_at","expires_at"]);
export function semanticFields(record:RecordEnvelope,root:string,registeredUnits:ReadonlySet<string>):Issue[]{
  const errors:Issue[]=[];
  const add=(code:string,path:string,action:string)=>errors.push(issue(code,root+path,action));
  if(compareTime(record.created_at,record.updated_at)===1)add("timestamp_order","/updated_at","Keep update at or after creation.");
  scanRecord(record,(node,path,field)=>{
    if(typeof node==="string"&&dateKeys.has(field)&&!timestamp(node))add("timestamp_invalid",path,"Use a valid RFC3339 timestamp.");
    if(Array.isArray(node)&&node.length&&node.every(x=>object(x)&&typeof x.language==="string"&&typeof x.value==="string")){
      const tags=new Set<string>();
      for(const row of node){const tag=canonicalLanguage((row as {language:string}).language);
        if(!tag||tags.has(tag.toLowerCase())){add("language_invalid",path,"Use unique canonical language tags.");break}
        tags.add(tag.toLowerCase());
      }
    }
    if(!object(node))return;
    if(typeof node.unit==="string"&&typeof node.value==="string"&&!builtInUnits.has(node.unit)&&!registeredUnits.has(node.unit))add("unit_unregistered",path,"Register the unit before using it.");
    if(node.classification==="adult"&&object(node.chronological)&&typeof node.chronological.value==="string"&&node.chronological.value.startsWith("-"))add("age_invalid",path,"Use nonnegative explicitly supported chronological age.");
    if((node.kind==="original"||node.kind==="imported"||node.kind==="interpretation")&&Array.isArray(node.source_refs)&&typeof node.scope==="string"){
      const identity=node.source_identity;
      if(node.kind!=="original"&&!object(identity))add("origin_identity_missing",path,"Retain an explicit source-identity claim, including unknown when unresolved.");
      const claims=[node.source_identity,node.universe,node.adaptation];
      if((node.scope==="official_canon"||node.kind!=="original")&&claims.some(c=>object(c)&&c.status==="confirmed")&&node.source_refs.length===0)add("origin_source_missing",path,"Retain supporting source references for confirmed imported or canon claims.");
    }
    if(node.status==="confirmed"&&node.scope==="official_canon"&&Array.isArray(node.basis)&&!node.basis.some(x=>object(x)&&x.kind==="source"))add("canon_basis_missing",path,"Use a source basis for confirmed official canon.");
  });
  if(record.record_type==="generation"&&record.payload.ended_at&&compareTime(record.payload.started_at,record.payload.ended_at)===1)add("timestamp_order","/payload/ended_at","Keep generation end at or after start.");
  if(record.record_type==="decision"&&record.payload.expires_at&&compareTime(record.payload.decided_at,record.payload.expires_at)===1)add("timestamp_order","/payload/expires_at","Keep expiry at or after decision.");
  if(record.record_type==="relationship"&&record.payload.from_character_id===record.payload.to_character_id)add("identity_self_link","/payload","Use distinct character endpoints.");
  if(record.record_type==="asset"&&record.payload.asset_role==="original"&&record.payload.parent_asset_ref)add("asset_role_conflict","/payload/parent_asset_ref","An original asset cannot be a derivative.");
  return errors;
}
