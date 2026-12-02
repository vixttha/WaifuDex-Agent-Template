import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
const fixtures=JSON.parse(fs.readFileSync("tests/fixtures/synthetic/ucms-records.json","utf8"));
const hash=async bytes=>createHash("sha256").update(bytes).digest("hex");
const sample=t=>structuredClone(fixtures.records.find(x=>x.record_type===t));
const uuid=n=>"10000000-0000-4000-8000-"+String(n).padStart(12,"0");
async function core(){
 assert.ok(fs.existsSync("dist/core/validate.js")&&fs.existsSync("dist/core/references.js"),"WP04 missing validation modules");
 return {...await import("../../dist/core/validate.js"),...await import("../../dist/core/canonical.js")};
}
function pass(r){assert.equal(r.status,"PASS",JSON.stringify(r.issues));return r.value}
function has(r,c,status="FAIL"){assert.equal(r.status,status,JSON.stringify(r.issues));assert.ok(r.issues.some(x=>x.code===c),JSON.stringify(r.issues))}
async function pin(c,r,digest=hash){return {id:r.id,revision:r.revision,type:r.record_type,sha256:pass(await c.digestRecord(r,digest)),bytes:pass(c.canonicalBytes(r))}}
function ref(p){return {id:p.id,revision:p.revision,type:p.type,sha256:p.sha256}}
async function inventory(c,digest=hash){
 const source=sample("source");source.id=uuid(1);const s=await pin(c,source,digest);
 const col=sample("collection");col.id=uuid(2);col.payload.member_ids=[];
 const cp=await pin(c,col,digest);
 const chr=sample("character");chr.id=uuid(3);chr.provenance=[ref(s)];chr.payload.initial_provenance=ref(s);chr.payload.collection_id=col.id;chr.payload.adult_age={status:"unknown"};
 const ch=await pin(c,chr,digest);
 return {source,col,chr,pins:[s,cp,ch],context:{collection_id:col.id,sha256:digest}};
}
test("WP04 strict structural validation and version dispatch",async()=>{
 const c=await core();const r=sample("character"),before=structuredClone(r);
 assert.equal(pass(c.validateShape(r)).id,r.id);assert.deepEqual(r,before);
 has(c.validateShape({...r,schema_version:"2.0.0"}),"compatibility_version","BLOCKED");
 has(c.validateShape({...r,payload:{...r.payload,canonical_head:null}}),"shape_invalid");
 let used=false;const malicious=Object.defineProperty({},"record_type",{enumerable:true,get(){used=true;return "character"}});
 has(c.validateShape(malicious),"shape_nondata");assert.equal(used,false);
});
test("WP04 verified immutable inventory, duplicate equality and exact digest",async()=>{
 const c=await core(),x=await inventory(c);
 const valid=pass(await c.validateInventory([...x.pins,x.pins[0]],x.context));
 assert.equal(valid.entries.length,3);assert.equal(c.isValidatedInventory(valid),true);assert.equal(c.isValidatedInventory({...valid}),false);
 assert.equal(Object.isFrozen(valid),true);assert.equal(Object.isFrozen(valid.entries[0].record.payload),true);
 assert.equal(x.chr.payload.adult_age.status,"unknown");
 const bad=x.pins.map(p=>({...p}));bad[2].sha256="b".repeat(64);
 has(await c.validateInventory(bad,x.context),"digest_mismatch");
 const changed=structuredClone(x.chr);changed.payload.display_name="Different synthetic label";
 has(await c.validateInventory([...x.pins,await pin(c,changed)],x.context),"conflict_record_version");
 const alias=structuredClone(x.chr);alias.id=uuid(4);
 has(await c.validateInventory([...x.pins,await pin(c,alias)],x.context),"identity_display_conflict");
 const other=structuredClone(x.source);other.id=x.chr.id;other.revision=2;other.display_id="WDX-SRC-000002";
 has(await c.validateInventory([...x.pins,await pin(c,other)],x.context),"identity_type_conflict");
});
test("WP04 exact typed references, revision and collection scope",async()=>{
 const c=await core(),x=await inventory(c);
 for(const [mutate,code] of [
   [r=>{r.payload.initial_provenance.revision=2;r.provenance=[r.payload.initial_provenance]},"missing_ref"],
   [r=>{r.payload.initial_provenance.sha256="b".repeat(64);r.provenance=[r.payload.initial_provenance]},"ref_digest_mismatch"],
   [r=>{r.payload.initial_provenance.id=x.col.id;r.provenance=[r.payload.initial_provenance]},"ref_type_mismatch"],
   [r=>{r.provenance=[]},"missing_initial_provenance"],
   [r=>{r.payload.collection_id=uuid(99)},"scope_home_collection"]
 ]){
  const r=structuredClone(x.chr);mutate(r);
  has(await c.validateInventory([...x.pins.slice(0,2),await pin(c,r)],x.context),code);
 }
 const rev=sample("character_revision");rev.id=uuid(6);rev.payload.character_id=x.chr.id;rev.payload.parent_refs=[];
 const p=await pin(c,rev);const child=structuredClone(rev);child.id=uuid(7);child.display_id="WDX-REV-000002";child.payload.character_id=uuid(99);child.payload.parent_refs=[ref(p)];
 has(await c.validateInventory([...x.pins,p,await pin(c,child)],x.context),"scope_revision_character");
});
test("WP04 pinned dependency cycle blocked, ordinary relationship cycle allowed",async()=>{
 const c=await core(),constant=async()=> "a".repeat(64),x=await inventory(c,constant);
 const a=sample("character_revision");a.id=uuid(8);a.payload.character_id=x.chr.id;
 const b=structuredClone(a);b.id=uuid(9);b.display_id="WDX-REV-000002";
 a.payload.parent_refs=[{id:b.id,revision:1,type:"character_revision",sha256:"a".repeat(64)}];
 b.payload.parent_refs=[{id:a.id,revision:1,type:"character_revision",sha256:"a".repeat(64)}];
 has(await c.validateInventory([...x.pins,await pin(c,a,constant),await pin(c,b,constant)],x.context),"conflict_dependency_cycle");
 const y=await inventory(c),other=structuredClone(y.chr);other.id=uuid(10);other.display_id="WDX-CHR-000002";
 const r=sample("relationship");r.id=uuid(11);r.payload.from_character_id=y.chr.id;r.payload.to_character_id=other.id;
 const reverse=structuredClone(r);reverse.id=uuid(12);reverse.display_id="WDX-REL-000002";reverse.payload.from_character_id=other.id;reverse.payload.to_character_id=y.chr.id;
 assert.equal((await c.validateInventory([...y.pins,await pin(c,other),await pin(c,r),await pin(c,reverse)],y.context)).status,"PASS");
 reverse.payload.to_character_id=other.id;has(await c.validateInventory([...y.pins,await pin(c,other),await pin(c,reverse)],y.context),"identity_self_link");
});
test("WP04 calendar, language, unit, canon and source validation",async()=>{
 const c=await core(),x=await inventory(c);
 const rev=sample("character_revision");rev.id=uuid(13);rev.payload.character_id=x.chr.id;
 const check=async(mutate,code)=>{const r=structuredClone(rev);mutate(r);has(await c.validateInventory([...x.pins,await pin(c,r)],x.context),code)};
 await check(r=>{r.updated_at="2026-02-30T00:00:00Z"},"timestamp_invalid");
 await check(r=>{r.updated_at="2025-12-31T23:59:59Z"},"timestamp_order");
 const basis=[{kind:"owner_statement",statement:"Synthetic"}];
 await check(r=>{r.payload.snapshot={M01:{species:{status:"confirmed",basis,value:[{language:"en-US",value:"A"},{language:"en-us",value:"B"}]}}}},"language_invalid");
 await check(r=>{r.payload.snapshot={M03:{height:{status:"confirmed",basis,value:{value:"1",unit:"example.unit"}}}}},"unit_unregistered");
 const valid=structuredClone(rev);valid.payload.snapshot={M03:{height:{status:"confirmed",basis,value:{value:"1",unit:"example.unit"}}}};
 assert.equal((await c.validateInventory([...x.pins,await pin(c,valid)],{...x.context,registered_units:["example.unit"]})).status,"PASS");
 const imported=structuredClone(x.chr);imported.payload.origin={kind:"imported",scope:"unverified",source_refs:[]};
 has(await c.validateInventory([...x.pins.slice(0,2),await pin(c,imported)],x.context),"origin_identity_missing");
 imported.payload.origin={kind:"imported",scope:"official_canon",source_refs:[],source_identity:{status:"confirmed",basis,value:[{language:"und",value:"Synthetic"}]}};
 has(await c.validateInventory([...x.pins.slice(0,2),await pin(c,imported)],x.context),"origin_source_missing");
});
test("WP04 required extension blocked, optional opaque data inert, safe diagnostics",async()=>{
 const c=await core(),x=await inventory(c),r=structuredClone(x.chr);
 r.extensions={"example.opaque":{version:"1.0.0",required:false,data:{id:uuid(99),revision:1,type:"source",sha256:"f".repeat(64),prompt:"SYNTHETIC_PRIVATE_MARKER"}}};
 const v=pass(await c.validateInventory([...x.pins.slice(0,2),await pin(c,r)],x.context));
 assert.equal(v.entries[2].record.extensions["example.opaque"].data.prompt,"SYNTHETIC_PRIVATE_MARKER");
 r.extensions["example.opaque"].required=true;
 const bad=await c.validateInventory([...x.pins.slice(0,2),await pin(c,r)],x.context);
 has(bad,"compatibility_required_extension","BLOCKED");assert.equal(JSON.stringify(bad).includes("SYNTHETIC_PRIVATE_MARKER"),false);
 const stale=await c.validateInventory(x.pins,{...x.context,expected_context_digest:"a".repeat(64),observed_context_digest:"b".repeat(64)});has(stale,"scope_context_digest","BLOCKED");
});
test("WP04 resource bounds before parse/hash and unavailable adapter",async()=>{
 const c=await core(),x=await inventory(c);let invoked=0;
 const ctx={...x.context,sha256:async()=>{invoked++;return "a".repeat(64)}};
 const large={...x.pins[0],bytes:new Uint8Array(256*1024)};
 has(await c.validateInventory(Array(5001).fill(x.pins[0]),ctx),"resource_record_count");
 has(await c.validateInventory(Array(513).fill(large),ctx),"resource_aggregate_bytes");
 has(await c.validateInventory([{...large,bytes:new Uint8Array(256*1024+1)}],ctx),"resource_record_bytes");assert.equal(invoked,0);
 has(await c.validateInventory(x.pins,{...x.context,sha256:async()=>{throw Error("SYNTHETIC_PRIVATE_MARKER")}}),"unavailable_hash","BLOCKED");
});

const crResult=r=>[r.status,r.phase,r.issues.map(i=>i.code).join(",")].join(":");
function crWitness(id,cases,expected){
 console.log("WDX_CR_WITNESS "+JSON.stringify({id,cases}));
 assert.deepEqual(cases,expected,id+" precise outcomes");
}

test("CR-002-002 derivatives require distinct asset identity",async()=>{
 const c=await core(),x=await inventory(c),original=sample("asset");original.id=uuid(20);
 const p=await pin(c,original);
 const derivative=structuredClone(original);derivative.id=uuid(21);derivative.display_id="WDX-AST-000002";derivative.payload.asset_role="derivative";derivative.payload.parent_asset_ref=ref(p);
 const same=structuredClone(derivative);same.id=original.id;same.display_id=original.display_id;same.revision=2;
 const cases={distinct:crResult(await c.validateInventory([...x.pins,p,await pin(c,derivative)],x.context)),same:crResult(await c.validateInventory([...x.pins,p,await pin(c,same)],x.context))};
 crWitness("CR-002-002",cases,{distinct:"PASS:semantic:",same:"FAIL:semantic:asset_parent_identity"});
});
test("CR-002-003 DNA basis precedes consuming revision",async()=>{
 const c=await core(),x=await inventory(c),basis=sample("character_revision"),dna=sample("character_dna"),rev=sample("character_revision");
 basis.id=uuid(22);basis.payload.character_id=x.chr.id;dna.id=uuid(23);dna.payload.character_id=x.chr.id;rev.id=uuid(24);rev.display_id="WDX-REV-000002";rev.payload.character_id=x.chr.id;
 rev.created_at=rev.updated_at="2026-01-02T00:00:00Z";
 const check=async(date,withBasis=true,sameIdentity=false,basisRevision=1)=>{
   const b=structuredClone(basis),r=structuredClone(rev);b.created_at=b.updated_at=date;
   if(sameIdentity){b.id=r.id;b.display_id=r.display_id;b.revision=basisRevision;r.revision=2}
   const bp=await pin(c,b),d=structuredClone(dna);if(withBasis)d.payload.basis_revision=ref(bp);
   const dp=await pin(c,d);r.payload.dna_ref=ref(dp);
   return crResult(await c.validateInventory([...x.pins,bp,dp,await pin(c,r)],x.context));
 };
 const cases={earlier:await check("2026-01-01T00:00:00Z"),tie:await check("2026-01-02T01:00:00+01:00"),omitted:await check("2026-01-03T00:00:00Z",false),future:await check("2026-01-03T00:00:00Z"),sameEarlier:await check("2026-01-02T00:00:00Z",true,true,1),sameLater:await check("2026-01-02T00:00:00Z",true,true,3)};
 crWitness("CR-002-003",cases,{earlier:"PASS:semantic:",tie:"PASS:semantic:",omitted:"PASS:semantic:",future:"FAIL:semantic:dna_basis_order",sameEarlier:"PASS:semantic:",sameLater:"FAIL:semantic:dna_basis_order"});
});
test("CR-002-005 lowercase RFC3339 input keeps exact stored bytes",async()=>{
 const c=await core(),x=await inventory(c),r=structuredClone(x.chr);
 r.created_at="2026-01-01t00:00:00z";r.updated_at="2026-01-01t01:00:00+01:00";
 const before=structuredClone(r),p=await pin(c,r);
 const result=await c.validateInventory([...x.pins.slice(0,2),p],x.context);
 const preserved=result.status==="PASS"?result.value.entries[2].record.created_at===before.created_at&&result.value.entries[2].sha256===p.sha256:null;
 assert.deepEqual(r,before);
 const bad=structuredClone(r);bad.created_at="2026-01-01T00:00:00Z";bad.updated_at="2026-02-30t00:00:00z";
 const early=structuredClone(r);early.created_at="2026-01-01T00:00:00Z";early.updated_at="2025-12-31t23:59:59z";
 const upper=structuredClone(r);upper.created_at=upper.updated_at="2026-01-01T00:00:00Z";
 const reg=await import("../../dist/core/index.js"),inv=pass(await c.validateInventory(x.pins,x.context));
 const input={display_name:"Synthetic timestamp",origin:{kind:"original",scope:"owner_interpretation",source_refs:[]},adult_age:{status:"unknown"},initial_provenance:ref(x.pins[0])};
 const rr=await reg.prepareRegistration(input,inv,{operation:"prepare_registration",collection_id:x.col.id,history:{complete:true,identities:[x.source,x.col,x.chr].map(q=>({id:q.id,display_id:q.display_id}))},allocate_uuid:()=>uuid(25),now:()=>"2026-01-02t03:04:05.1234z",sha256:hash});
 const cases={shape:crResult(c.validateShape(r)),stored:crResult(result),preserved,invalid:crResult(await c.validateInventory([...x.pins.slice(0,2),await pin(c,bad)],x.context)),early:crResult(await c.validateInventory([...x.pins.slice(0,2),await pin(c,early)],x.context)),uppercase:crResult(await c.validateInventory([...x.pins.slice(0,2),await pin(c,upper)],x.context)),registration:crResult(rr),normalized:rr.status==="PASS"?rr.value.character.created_at:null};
 crWitness("CR-002-005",cases,{shape:"PASS:shape:",stored:"PASS:semantic:",preserved:true,invalid:"FAIL:semantic:timestamp_invalid",early:"FAIL:semantic:timestamp_order",uppercase:"PASS:semantic:",registration:"PASS:registration:",normalized:"2026-01-02T03:04:05.1234Z"});
});

function arcWitness(id,cases,expected){
 console.log("WDX_ARC_WITNESS "+JSON.stringify({id,cases}));
 assert.deepEqual(cases,expected,id+" precise outcomes");
}
test("ARC-T01 stable admitted inventory membership pin metadata and bytes",async()=>{
 const c=await core();
 const run=async mutate=>{
   const x=await inventory(c),extra=sample("asset");extra.id=uuid(70);
   const p=await pin(c,extra),entries=x.pins.map(q=>({...q,bytes:new Uint8Array(q.bytes)}));let calls=0;
   const result=await c.validateInventory(entries,{...x.context,sha256:async bytes=>{
     if(++calls===1)mutate(entries,p);return hash(bytes);
   }});
   return {result:crResult(result),count:result.status==="PASS"?result.value.entries.length:null,calls};
 };
 const cases={
   appended:await run((a,p)=>a.push(p)),
   removed:await run(a=>a.pop()),
   digestChanged:await run(a=>{a[0].sha256="b".repeat(64)}),
   laterBytes:await run(a=>{a[2].bytes=new Uint8Array(256*1024+1)})
 };
 const stable={result:"PASS:semantic:",count:3,calls:3};
 arcWitness("ARC-T01",cases,{appended:stable,removed:stable,digestChanged:stable,laterBytes:stable});
});
test("ARC-T02 stable validation context registry adapter and buffer ownership",async()=>{
 const c=await core(),a="a".repeat(64),b="b".repeat(64);
 const x=await inventory(c),ctx={...x.context,expected_context_digest:a,observed_context_digest:a};let calls=0,replaced=0;
 ctx.sha256=async bytes=>{if(++calls===1){ctx.expected_context_digest=b;ctx.observed_context_digest=b;ctx.sha256=async data=>{replaced++;return hash(data)}}return hash(bytes)};
 const r=await c.validateInventory(x.pins,ctx);
 const y=await inventory(c),v=sample("character_revision");v.id=uuid(71);v.payload.character_id=y.chr.id;v.payload.snapshot={M03:{height:{status:"confirmed",basis:[{kind:"owner_statement",statement:"Synthetic"}],value:{value:"1",unit:"example.unit"}}}};
 const vp=await pin(c,v),units=["example.unit"];let uCalls=0;
 const unitResult=await c.validateInventory([...y.pins,vp],{...y.context,registered_units:units,sha256:async bytes=>{if(++uCalls===1)units.length=0;return hash(bytes)}});
 const z=await inventory(c),collectionCtx={...z.context};let zCalls=0;
 collectionCtx.sha256=async bytes=>{if(++zCalls===1)collectionCtx.collection_id=uuid(99);return hash(bytes)};
 const collectionResult=await c.validateInventory(z.pins,collectionCtx);
 const shared=new Uint8Array(new SharedArrayBuffer(x.pins[0].bytes.length));shared.set(x.pins[0].bytes);
 const sharedResult=await c.validateInventory([{...x.pins[0],bytes:shared},...x.pins.slice(1)],x.context);
 const detached=new Uint8Array(x.pins[0].bytes);structuredClone(detached.buffer,{transfer:[detached.buffer]});let detachedResult;
 try{detachedResult=crResult(await c.validateInventory([{...x.pins[0],bytes:detached},...x.pins.slice(1)],x.context))}catch(e){if(!(e instanceof TypeError))throw e;detachedResult="TypeError"}
 const cases={context:crResult(r),captured:r.status==="PASS"&&r.value.expected_context_digest===a&&r.value.observed_context_digest===a,calls,replaced,units:crResult(unitResult),collection:crResult(collectionResult),collectionCaptured:collectionResult.status==="PASS"&&collectionResult.value.collection_id===z.col.id,shared:crResult(sharedResult),detached:detachedResult};
 arcWitness("ARC-T02",cases,{context:"PASS:semantic:",captured:true,calls:3,replaced:0,units:"PASS:semantic:",collection:"PASS:semantic:",collectionCaptured:true,shared:"FAIL:semantic:shape_inventory_entry",detached:"FAIL:semantic:shape_inventory_entry"});
});

test("CR-002-011 intrinsic byte admission before snapshot allocation",async()=>{
 const c=await core(),x=await inventory(c);
 const run=async bytes=>{
   let hashes=0;
   try{
     const result=await c.validateInventory([{...x.pins[0],bytes},...x.pins.slice(1)],{...x.context,sha256:async data=>{hashes++;return hash(data)}});
     return {result:crResult(result),hashes};
   }catch(e){if(!(e instanceof TypeError))throw e;return {result:"TypeError",hashes}}
 };
 const limit=256*1024,large=new Uint8Array(limit+1);
 Object.defineProperty(large,"byteLength",{value:1});
 const shared=new Uint8Array(new SharedArrayBuffer(x.pins[0].bytes.length));shared.set(x.pins[0].bytes);
 Object.defineProperty(shared,"buffer",{value:new ArrayBuffer(shared.length)});
 const shadow=new Uint8Array(x.pins[0].bytes);
 Object.defineProperty(shadow,"byteLength",{value:1});
 const offset=new Uint8Array(x.pins[0].bytes.length+12);offset.set(x.pins[0].bytes,6);
 const sub=offset.subarray(6,6+x.pins[0].bytes.length);
 const accessor=new Uint8Array(x.pins[0].bytes);let reads=0;
 Object.defineProperty(accessor,"byteLength",{get(){reads++;throw new TypeError("synthetic shadow")}});
 const aggregate=new Uint8Array(limit);Object.defineProperty(aggregate,"byteLength",{value:1});
 const aggregateResult=await c.validateInventory(Array(513).fill({...x.pins[0],bytes:aggregate}),x.context);
 const cases={oversized:await run(large),shared:await run(shared),shadow:await run(shadow),subview:await run(sub),accessor:await run(accessor),reads,aggregate:crResult(aggregateResult)};
 crWitness("CR-002-011",cases,{oversized:{result:"FAIL:semantic:resource_record_bytes",hashes:0},shared:{result:"FAIL:semantic:shape_inventory_entry",hashes:0},shadow:{result:"PASS:semantic:",hashes:3},subview:{result:"PASS:semantic:",hashes:3},accessor:{result:"PASS:semantic:",hashes:3},reads:0,aggregate:"FAIL:semantic:resource_aggregate_bytes"});
});

test("FINAL-T06 fractional chronology and bounded diagnostic growth",async()=>{
 const c=await core(),{compareTime}=await import("../../dist/core/references.js");
 const prefix="2026-01-01T00:00:00.",long=prefix+"1"+"0".repeat(2048)+"2Z",short=prefix+"1Z",equal=prefix+"1"+"0".repeat(32)+"Z";
 const originalPad=String.prototype.padEnd,originalReplace=String.prototype.replace;let padded=0,suffixCalls=0,order,tie;
 try{
   String.prototype.padEnd=function(n,...args){if(n>this.length)padded+=n-this.length;return originalPad.call(this,n,...args)};
   String.prototype.replace=function(pattern,...args){if(pattern instanceof RegExp&&pattern.source==="0+$")suffixCalls++;return originalReplace.call(this,pattern,...args)};
   order=compareTime(long,short);tie=compareTime(equal,short);
 }finally{String.prototype.padEnd=originalPad;String.prototype.replace=originalReplace}
 const diagnose=async count=>{
   const x=await inventory(c),missing={...ref(x.pins[0]),id:uuid(91)};
   x.chr.provenance=[ref(x.pins[0]),...Array(count).fill(missing)];
   const result=await c.validateInventory([...x.pins.slice(0,2),await pin(c,x.chr)],x.context);
   return {status:result.status,count:result.issues.length,onlyMissing:result.issues.every(i=>i.code==="missing_ref"),ordered:result.issues.every((i,n)=>n===0||result.issues[n-1].path<=i.path)};
 };
 const cases={order,tie,padded,suffixCalls,small:await diagnose(16),large:await diagnose(32)};
 console.log("WDX_FINAL_WITNESS "+JSON.stringify({id:"FINAL-T06",cases}));
 assert.deepEqual(cases,{order:1,tie:0,padded:0,suffixCalls:0,small:{status:"FAIL",count:16,onlyMissing:true,ordered:true},large:{status:"FAIL",count:32,onlyMissing:true,ordered:true}});

 // Same five-record inventory and dates; only the number of exact parent links changes.
 const chrono=async count=>{
   const x=await inventory(c),parent=sample("character_revision");
   parent.id=uuid(81);parent.payload.character_id=x.chr.id;parent.payload.parent_refs=[];
   parent.created_at=parent.updated_at="2026-01-01T00:00:00."+"1"+"0".repeat(4096)+"1Z";
   const pp=await pin(c,parent),child=structuredClone(parent);
   child.id=uuid(82);child.display_id="WDX-REV-000002";
   child.created_at=child.updated_at="2026-01-01T00:00:00."+"1"+"0".repeat(4096)+"2Z";
   child.payload.parent_refs=Array(count).fill(ref(pp));
   const cp=await pin(c,child),original=Date.prototype.setUTCFullYear;let parses=0,result;
   try{Date.prototype.setUTCFullYear=function(...args){parses++;return original.apply(this,args)};
     result=await c.validateInventory([...x.pins,pp,cp],x.context);
   }finally{Date.prototype.setUTCFullYear=original}
   return {result:crResult(result),parses};
 };
 const one=await chrono(1),many=await chrono(32);
 const chronology={one:one.result,many:many.result,extraParses:many.parses-one.parses};
 console.log("WDX_FINAL_TIME_WITNESS "+JSON.stringify(chronology));
 assert.deepEqual(chronology,{one:"PASS:semantic:",many:"PASS:semantic:",extraParses:0},"per-edge chronology must not reparse timestamps");
});
