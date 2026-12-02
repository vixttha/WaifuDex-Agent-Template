import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
const fixtures=JSON.parse(fs.readFileSync("tests/fixtures/synthetic/ucms-records.json","utf8"));
const hash=async bytes=>createHash("sha256").update(bytes).digest("hex");
const sample=t=>structuredClone(fixtures.records.find(x=>x.record_type===t));
const uuid=n=>"20000000-0000-4000-8000-"+String(n).padStart(12,"0");
const basis=[{kind:"owner_statement",statement:"Synthetic fixture declaration"}];
const confirmed=value=>({status:"confirmed",value,basis});
const loc=value=>[{language:"und",value}];
async function core(){
 assert.ok(fs.existsSync("dist/core/index.js")&&fs.existsSync("dist/core/registration.js")&&fs.existsSync("dist/core/completeness.js"),"WP05 missing registration modules");
 return import("../../dist/core/index.js");
}
function pass(r){assert.equal(r.status,"PASS",JSON.stringify(r.issues));return r.value}
function has(r,code,status="FAIL"){assert.equal(r.status,status,JSON.stringify(r.issues));assert.ok(r.issues.some(x=>x.code===code),JSON.stringify(r.issues))}
async function pin(c,r){return {id:r.id,revision:r.revision,type:r.record_type,sha256:pass(await c.digestRecord(r,hash)),bytes:pass(c.canonicalBytes(r))}}
function ref(p){return {id:p.id,revision:p.revision,type:p.type,sha256:p.sha256}}
async function setup(c,withExisting=false){
 const source=sample("source");source.id=uuid(1);source.payload.rights_status="unknown";source.payload.source_url="https://example.invalid/synthetic";const s=await pin(c,source);
 const col=sample("collection");col.id=uuid(2);col.payload.member_ids=[];const cp=await pin(c,col);
 const records=[source,col],pins=[s,cp];
 const original={kind:"original",scope:"owner_interpretation",source_refs:[]};
 const input={display_name:"Synthetic new concept",origin:original,adult_age:{status:"unknown"},initial_provenance:ref(s)};
 if(withExisting){
   const old=sample("character");old.id=uuid(3);old.payload={display_name:"Ｓynthetic existing",origin:{kind:"imported",scope:"unverified",source_refs:[ref(s)],source_identity:{status:"proposed",value:loc("Synthetic source"),basis}},adult_age:{status:"unknown"},maturity:"concept",activity:"active",approval:"draft",initial_provenance:ref(s),collection_id:col.id,aliases:["Synthetic alias"]};old.provenance=[ref(s)];records.push(old);pins.push(await pin(c,old));
 }
 const vc={collection_id:col.id,sha256:hash};
 const inv=pass(await c.validateInventory(pins,vc));
 const history={complete:true,identities:records.map(r=>({id:r.id,display_id:r.display_id}))};
 const ids=[uuid(10),uuid(11)];let calls=0;
 const context={operation:"prepare_registration",collection_id:col.id,history,allocate_uuid:()=>{calls++;return ids.shift()},now:()=>"2026-01-02T03:04:05.1234+02:00",sha256:hash};
 return {source,col,input,records,pins,inv,context,vc,calls:()=>calls};
}
test("WP05 minimum original draft, identity, source and nonmutation",async()=>{
 const c=await core(),x=await setup(c),before=JSON.stringify(x.input),inventoryBefore=JSON.stringify(x.inv);
 const r=pass(await c.prepareRegistration(x.input,x.inv,x.context));
 assert.equal(r.character.id,uuid(10));assert.equal(r.character.display_id,"WDX-CHR-000001");
 assert.equal(r.character.payload.approval,"draft");assert.equal(r.character.payload.maturity,"concept");
 assert.equal(r.character.payload.activity,"active");assert.equal(r.character.payload.adult_age.status,"unknown");
 assert.equal(r.character.created_at,"2026-01-02T01:04:05.1234Z");
 assert.equal(r.character.revision,1);assert.equal(r.character.privacy,"private");
 assert.equal(Object.hasOwn(r.character.payload,"canonical_head"),false);assert.equal(r.draft_revision,undefined);
 assert.deepEqual(r.membership_proposal,{collection_id:x.col.id,add_character_id:r.character.id});assert.equal(r.next_action,"owner_review");
 assert.equal(r.source_intake,"caller_supplied_only");
 assert.equal(JSON.stringify(x.input),before);assert.equal(JSON.stringify(x.inv),inventoryBefore);assert.equal(x.col.payload.member_ids.length,0);
 assert.equal((await c.validateInventory([...x.pins,...r.records],x.vc)).status,"PASS");
});
test("WP05 species draft, names, symbols and exact pinned history",async()=>{
 const c=await core(),x=await setup(c);
 const input={...x.input,aliases:["Alias A","Nickname B"],symbols:["◇"],adult_age:confirmed({classification:"adult"}),draft_snapshot:{M01:{species:confirmed([{language:"en-us",value:"Synthetic fictional species"}])}}};
 const r=pass(await c.prepareRegistration(input,x.inv,x.context));
 assert.deepEqual(r.character.payload.aliases,input.aliases);assert.deepEqual(r.character.payload.symbols,input.symbols);
 assert.equal(r.draft_revision.id,uuid(11));assert.equal(r.draft_revision.payload.character_id,r.character.id);
 assert.equal(r.draft_revision.payload.approval,"draft");assert.deepEqual(r.draft_revision.payload.parent_refs,[]);
 assert.equal(r.draft_revision.payload.snapshot.M01.species.value[0].language,"en-US");
 assert.equal(input.draft_snapshot.M01.species.value[0].language,"en-us");
 assert.equal(Object.hasOwn(r.character.payload,"species"),false);
 assert.equal(r.character.payload.active_draft_refs[0].sha256,r.records[1].sha256);
 assert.equal(r.completeness.percentage,100);
});
test("WP05 imported and interpretation provenance, uncertainty and duplicate advisory",async()=>{
 const c=await core(),x=await setup(c,true);
 const sourceRef=ref(x.pins[0]),old=x.records[2];
 const input={...x.input,display_name:"synthetic existing",aliases:["Synthetic alias"],origin:{kind:"interpretation",scope:"owner_interpretation",source_refs:[sourceRef],source_identity:{status:"proposed",value:loc("Synthetic source"),basis},universe:{status:"unknown"},adaptation:{status:"proposed",value:loc("Synthetic adaptation"),basis}},origin_relations:[{kind:"interpretation_of",target:{kind:"character",id:old.id}}]};
 const result=await c.prepareRegistration(input,x.inv,x.context),r=pass(result);
 assert.ok(result.issues.some(i=>i.code==="possible_duplicate_name"));assert.ok(result.issues.some(i=>i.code==="possible_duplicate_source"));
 assert.equal(r.character.display_id,"WDX-CHR-000002");assert.notEqual(r.character.id,old.id);
 assert.equal(r.character.payload.origin.kind,"interpretation");assert.equal(r.character.payload.origin.scope,"owner_interpretation");
 assert.equal(r.character.payload.origin.universe.status,"unknown");assert.equal(r.character.payload.origin.adaptation.status,"proposed");
 assert.equal(r.character.payload.origin_relations[0].target.id,old.id);assert.equal(x.source.payload.rights_status,"unknown");
 const y=await setup(c);const imported=pass(await c.prepareRegistration({...y.input,origin:{kind:"imported",scope:"unverified",source_refs:[],source_identity:{status:"unknown"}}},y.inv,y.context));
 assert.equal(imported.character.payload.origin.source_identity.status,"unknown");
});
test("WP05 explicitly underage or conflicting evidence blocks before allocation",async()=>{
 const c=await core(),x=await setup(c);
 for(const evidence of ["underage","conflicting"])has(await c.prepareRegistration({...x.input,age_evidence:evidence},x.inv,x.context),"eligibility_age_conflict");
 const human={M01:{species:confirmed(loc("Human"))}};
 has(await c.prepareRegistration({...x.input,adult_age:confirmed({classification:"adult",chronological:{value:"16",unit:"years"}}),draft_snapshot:human},x.inv,x.context),"eligibility_age_conflict");
 assert.equal(x.calls(),0);
 const unknown=pass(await c.prepareRegistration({...x.input,age_evidence:"unknown"},x.inv,x.context));assert.equal(unknown.character.payload.adult_age.status,"unknown");
});
test("WP05 prior identity history, display allocation and scope fail closed",async()=>{
 const c=await core(),x=await setup(c);
 has(await c.prepareRegistration(x.input,{...x.inv},x.context),"scope_registration","BLOCKED");
 has(await c.prepareRegistration(x.input,x.inv,{...x.context,history:{complete:true,identities:[]}}),"scope_identity_history_incomplete","BLOCKED");
 const retired={id:uuid(90),display_id:"WDX-CHR-000009"};
 const history={complete:true,identities:[...x.context.history.identities,retired]};
 has(await c.prepareRegistration(x.input,x.inv,{...x.context,history,allocate_uuid:()=>retired.id}),"identity_uuid_collision");
 const r=pass(await c.prepareRegistration(x.input,x.inv,{...x.context,history}));
 assert.equal(r.character.display_id,"WDX-CHR-000010");
 const y=await setup(c);has(await c.prepareRegistration(y.input,y.inv,{...y.context,collection_id:uuid(99)}),"scope_registration","BLOCKED");
 has(await c.prepareRegistration(y.input,y.inv,{...y.context,expected_context_digest:"a".repeat(64)}),"scope_context_digest","BLOCKED");
});
test("WP05 completeness denominator and missing-field suggestions",async()=>{
 const c=await core(),x=await setup(c),r=pass(await c.prepareRegistration(x.input,x.inv,x.context));
 const a=pass(c.completeness(r.character,undefined,c.REGISTRATION_PROFILE));
 assert.equal(a.numerator,4);assert.equal(a.denominator,6);assert.equal(a.percentage,4/6*100);
 assert.deepEqual(pass(c.suggestMissing(r.character,undefined,c.REGISTRATION_PROFILE)).map(x=>x.key),["adult_age","species"]);
 const chr=structuredClone(r.character);chr.payload.adult_age={status:"not_applicable",reason:"Synthetic non-applicability"};
 const species={M01:{species:{status:"proposed",value:loc("Synthetic species"),basis}}};
 const b=pass(c.completeness(chr,species,c.REGISTRATION_PROFILE));assert.equal(b.numerator,4);assert.equal(b.denominator,5);assert.equal(b.percentage,80);
 assert.deepEqual(pass(c.suggestMissing(chr,species,c.REGISTRATION_PROFILE)).map(x=>x.key),["species"]);
 assert.equal(c.completeness(chr,species,{id:"registration",version:"2.0.0"}).status,"BLOCKED");
 assert.equal(chr.payload.adult_age.status,"not_applicable");
});
test("WP05 reject unknown input, unresolved refs and required extension",async()=>{
 const c=await core(),x=await setup(c);
 has(await c.prepareRegistration({...x.input,canonical_head:null},x.inv,x.context),"shape_registration");
 has(await c.prepareRegistration({...x.input,initial_provenance:{...x.input.initial_provenance,sha256:"b".repeat(64)}},x.inv,x.context),"missing_ref");
 const y=await setup(c);
 const required={...y.input,extensions:{"example.opaque":{version:"1.0.0",required:true,data:"SYNTHETIC_PRIVATE_MARKER"}}};
 const r=await c.prepareRegistration(required,y.inv,y.context);has(r,"compatibility_required_extension","BLOCKED");assert.equal(JSON.stringify(r).includes("SYNTHETIC_PRIVATE_MARKER"),false);
 const z=await setup(c);
 const valid=pass(await c.prepareRegistration({...z.input,extensions:{"example.opaque":{version:"1.0.0",required:false,data:{language:"en-us",value:"Opaque"}}}},z.inv,z.context));
 assert.equal(valid.character.extensions["example.opaque"].data.language,"en-us");
});

const crResult=r=>[r.status,r.phase,r.issues.map(i=>i.code).join(",")].join(":");
function crWitness(id,cases,expected){
 console.log("WDX_CR_WITNESS "+JSON.stringify({id,cases}));
 assert.deepEqual(cases,expected,id+" precise outcomes");
}

test("CR-002-004 registration accepts exact long historical display IDs",async()=>{
 const c=await core(),x=await setup(c,true),old=x.records[2],long="1".repeat(57);old.display_id="WDX-CHR-"+long;
 const pins=[...x.pins.slice(0,2),await pin(c,old)],inv=pass(await c.validateInventory(pins,x.vc));
 const history={complete:true,identities:x.records.map(r=>({id:r.id,display_id:r.display_id}))};
 const r=await c.prepareRegistration(x.input,inv,{...x.context,history});
 assert.equal(old.display_id,"WDX-CHR-"+long);
 const historical=async digits=>{
   const y=await setup(c),row={id:uuid(90),display_id:"WDX-CHR-"+digits};
   const result=await c.prepareRegistration(y.input,y.inv,{...y.context,history:{complete:true,identities:[...y.context.history.identities,row]}});
   return {result:crResult(result),calls:y.calls(),next:result.status==="PASS"?result.value.character.display_id===("WDX-CHR-"+(digits.endsWith("9")?"000010":digits.slice(0,-1)+"2")):null};
 };
 const limit=c.MAX_TEXT_BYTES-8;
 const ordinary=await historical("000009"),boundary=await historical("1".repeat(limit)),oversized=await historical("1".repeat(limit+1)),overflow=await historical("9".repeat(limit));
 const m=await setup(c);const missing=await c.prepareRegistration(m.input,m.inv,{...m.context,history:{complete:true,identities:[]}});
 const cases={inventory:"PASS",long:crResult(r),next:r.status==="PASS"?r.value.character.display_id==="WDX-CHR-"+(BigInt(long)+1n).toString():null,ordinary,boundary,oversized,overflow,missing:crResult(missing)};
 crWitness("CR-002-004",cases,{inventory:"PASS",long:"PASS:registration:",next:true,ordinary:{result:"PASS:registration:",calls:1,next:true},boundary:{result:"PASS:registration:",calls:1,next:true},oversized:{result:"BLOCKED:registration:scope_identity_history",calls:0,next:null},overflow:{result:"BLOCKED:registration:scope_identity_history",calls:0,next:null},missing:"BLOCKED:registration:scope_identity_history_incomplete"});
});
test("CR-002-006 private-use BCP47 tags normalize without merging duplicates",async()=>{
 const c=await core(),x=await setup(c),withTag=(y,language)=>({...y.input,draft_snapshot:{M01:{species:confirmed([{language,value:"Synthetic private-use species"}])}}});
 const input=withTag(x,"X-WdX"),r=await c.prepareRegistration(input,x.inv,x.context);
 assert.equal(input.draft_snapshot.M01.species.value[0].language,"X-WdX");
 const y=await setup(c),duplicate={...y.input,draft_snapshot:{M01:{species:confirmed([{language:"x-wdx",value:"A"},{language:"X-WDX",value:"B"}])}}};
 const z=await setup(c),m=await setup(c),u=await setup(c);
 const malformed=await c.prepareRegistration(withTag(z,"x"),z.inv,z.context),tooLong=await c.prepareRegistration(withTag(m,"x-123456789"),m.inv,m.context),ordinary=await c.prepareRegistration(withTag(u,"en-us"),u.inv,u.context);
 const refs=await import("../../dist/core/references.js");
 const cases={private:crResult(r),normalized:r.status==="PASS"?r.value.draft_revision.payload.snapshot.M01.species.value[0].language:null,canonical:refs.canonicalLanguage("X-WdX")??null,duplicate:crResult(await c.prepareRegistration(duplicate,y.inv,y.context)),malformed:crResult(malformed),tooLong:crResult(tooLong),ordinary:crResult(ordinary),ordinaryTag:ordinary.status==="PASS"?ordinary.value.draft_revision.payload.snapshot.M01.species.value[0].language:null};
 crWitness("CR-002-006",cases,{private:"PASS:registration:",normalized:"x-wdx",canonical:"x-wdx",duplicate:"FAIL:semantic:language_invalid",malformed:"FAIL:registration:shape_snapshot",tooLong:"FAIL:registration:shape_snapshot",ordinary:"PASS:registration:",ordinaryTag:"en-US"});
});

function arcWitness(id,cases,expected){
 console.log("WDX_ARC_WITNESS "+JSON.stringify({id,cases}));
 assert.deepEqual(cases,expected,id+" precise outcomes");
}
test("ARC-T03 stable registration context across callbacks and hashing",async()=>{
 const c=await core(),a="a".repeat(64),b="b".repeat(64);
 const run=async point=>{
   const x=await setup(c),inv=pass(await c.validateInventory(x.pins,{...x.vc,expected_context_digest:a,observed_context_digest:a}));
   const ctx={...x.context,expected_context_digest:a,observed_context_digest:a};let hashes=0,replaced=0;
   const mutate=()=>{ctx.expected_context_digest=b;ctx.observed_context_digest=b;ctx.sha256=async data=>{replaced++;return hash(data)}};
   const now=ctx.now,allocate=ctx.allocate_uuid;
   ctx.now=()=>{if(point==="time")mutate();return now()};
   ctx.allocate_uuid=()=>{if(point==="allocator")mutate();return allocate()};
   ctx.sha256=async data=>{hashes++;if(point==="candidate"&&hashes===1||point==="combined"&&hashes===2)mutate();return hash(data)};
   const r=await c.prepareRegistration(x.input,inv,ctx);
   return {result:crResult(r),captured:r.status==="PASS"&&r.value.expected_context_digest===a&&r.value.observed_context_digest===a,hashes,replaced,allocations:x.calls()};
 };
 const cases={time:await run("time"),allocator:await run("allocator"),candidate:await run("candidate"),combined:await run("combined")};
 const stable={result:"PASS:registration:",captured:true,hashes:4,replaced:0,allocations:1};
 arcWitness("ARC-T03",cases,{time:stable,allocator:stable,candidate:stable,combined:stable});
});
test("ARC-T04 auxiliary limits and combined inventory admission",async()=>{
 const c=await core(),x=await setup(c);
 const historyCase=async count=>{
   const y=await setup(c),rows=y.context.history.identities,history={complete:true,identities:[...rows,...Array(count-rows.length).fill(rows[0])]};
   const r=await c.prepareRegistration(y.input,y.inv,{...y.context,history});
   return {result:crResult(r),allocations:y.calls()};
 };
 const unitCase=async units=>{
   const y=await setup(c);let hashes=0;
   const r=await c.prepareRegistration(y.input,y.inv,{...y.context,registered_units:units,sha256:async data=>{hashes++;return hash(data)}});
   return {result:crResult(r),allocations:y.calls(),hashes};
 };
 const longUnit="a."+"b".repeat(131070);
 const historyAt=await historyCase(100000),historyOver=await historyCase(100001);
 const unitsAt=await unitCase(Array(5000).fill("example.unit")),unitsOver=await unitCase(Array(5001).fill("example.unit"));
 // Unit-only 16 MiB is valid for validation; the same unit list plus history exceeds registration's combined budget.
 const at=await c.validateInventory(x.pins,{...x.vc,registered_units:Array(128).fill(longUnit)});
 const over=await c.validateInventory(x.pins,{...x.vc,registered_units:Array(129).fill(longUnit)});
 const combinedAux=await unitCase(Array(128).fill(longUnit));
 // Full admitted inventory: one collection and 4,999 distinct source records.
 const fullRecords=[...x.records],fullPins=[...x.pins];
 for(let i=2;i<5000;i++){
   const source=structuredClone(x.source);source.id=uuid(10000+i);source.display_id="WDX-SRC-"+String(i).padStart(6,"0");
   fullRecords.push(source);fullPins.push(await pin(c,source));
 }
 const full=pass(await c.validateInventory(fullPins,x.vc)),history={complete:true,identities:fullRecords.map(q=>({id:q.id,display_id:q.display_id}))};
 let fullHashes=0;
 const combined=await c.prepareRegistration(x.input,full,{...x.context,history,sha256:async data=>{fullHashes++;return hash(data)}});
 const cases={historyAt,historyOver,unitsAt,unitsOver,auxAt:crResult(at),auxOver:crResult(over),combinedAux,combinedCount:{result:crResult(combined),allocations:x.calls(),hashes:fullHashes}};
 arcWitness("ARC-T04",cases,{historyAt:{result:"PASS:registration:",allocations:1},historyOver:{result:"BLOCKED:registration:resource_history_count",allocations:0},unitsAt:{result:"PASS:registration:",allocations:1,hashes:4},unitsOver:{result:"BLOCKED:registration:resource_unit_count",allocations:0,hashes:0},auxAt:"PASS:semantic:",auxOver:"BLOCKED:semantic:resource_auxiliary_bytes",combinedAux:{result:"BLOCKED:registration:resource_auxiliary_bytes",allocations:0,hashes:0},combinedCount:{result:"FAIL:semantic:resource_record_count",allocations:0,hashes:0}});
});
async function arcSourceFixture(c,identities,worlds){
 const x=await setup(c,true),old=structuredClone(x.records[2]);
 old.payload.origin.source_identity={status:"proposed",value:identities,basis};
 old.payload.origin.universe={status:"proposed",value:worlds,basis};
 const inv=pass(await c.validateInventory([...x.pins.slice(0,2),await pin(c,old)],x.vc));
 return {...x,inv};
}
const arcSourceInput=(x,identity,world)=>({...x.input,origin:{kind:"imported",scope:"unverified",source_refs:[ref(x.pins[0])],source_identity:{status:"proposed",value:loc(identity),basis},universe:{status:"proposed",value:loc(world),basis}}});
const arcSourceWarning=r=>({result:r.status,source:r.issues.filter(i=>i.code==="possible_duplicate_source").length});
test("ARC-T05 exact normalized duplicate semantics without composite ambiguity",async()=>{
 const c=await core();
 const run=async(oldId,oldWorld,id,world,kind)=>{
   const x=await arcSourceFixture(c,loc(oldId),loc(oldWorld));
   const input=kind==="original"?x.input:kind==="unknown"?{...arcSourceInput(x,id,world),origin:{kind:"imported",scope:"unverified",source_refs:[],source_identity:{status:"unknown"}}}:arcSourceInput(x,id,world);
   return arcSourceWarning(await c.prepareRegistration(input,x.inv,x.context));
 };
 const cases={same:await run("Ｓynthetic Source","A","synthetic source","B"),different:await run("Source A","World","Source B","World"),collision:await run("b:c","a","c","a:b"),original:await run("Source A","World","","","original"),unknown:await run("Source A","World","","","unknown")};
 arcWitness("ARC-T05",cases,{same:{result:"PASS",source:1},different:{result:"PASS",source:0},collision:{result:"PASS",source:0},original:{result:"PASS",source:0},unknown:{result:"PASS",source:0}});
});
test("ARC-T06 deterministic bounded duplicate work and exact source pins",async()=>{
 const c=await core(),localized=(p,n)=>Array.from({length:n},(_,i)=>({language:"x-"+p+"-"+i,value:"ARC-"+p.toUpperCase()+"-"+i}));
 const run=async(n,original)=>{
   const x=await arcSourceFixture(c,localized("i",n),localized("u",n));
   const normal=String.prototype.normalize,add=Set.prototype.add;let ids=0,worlds=0,pairs=0;
   let result;
   try{
     String.prototype.normalize=function(...args){const text=String(this);if(text.startsWith("ARC-I-"))ids++;if(text.startsWith("ARC-U-"))worlds++;return normal.apply(this,args)};
     Set.prototype.add=function(value){if(typeof value==="string"&&value.startsWith("world:arc-"))pairs++;return add.call(this,value)};
     result=await c.prepareRegistration(original?x.input:arcSourceInput(x,"ARC-I-0","ARC-U-candidate"),x.inv,x.context);
   }finally{String.prototype.normalize=normal;Set.prototype.add=add}
   return {result:result.status,source:arcSourceWarning(result).source,ids,worlds,pairs};
 };
 const small=await run(8,true),large=await run(16,true),matched=await run(16,false);
 console.log("WDX_ARC_WORK "+JSON.stringify({small,large,matched}));
 const x=await setup(c),valid=await c.prepareRegistration(x.input,x.inv,x.context);
 const invalid=async patch=>{const y=await setup(c);return crResult(await c.prepareRegistration({...y.input,initial_provenance:{...y.input.initial_provenance,...patch}},y.inv,y.context))};
 const cases={originalSkip:small.ids===0&&small.worlds===0&&small.pairs===0&&large.ids===0&&large.worlds===0&&large.pairs===0,originalPass:small.result==="PASS"&&large.result==="PASS"&&small.source===0&&large.source===0,matched:matched.result==="PASS"&&matched.source===1,linear:matched.ids<=17&&matched.worlds===0&&matched.pairs===0,exact:valid.status==="PASS",wrongDigest:await invalid({sha256:"b".repeat(64)}),wrongRevision:await invalid({revision:2}),wrongType:await invalid({type:"asset"})};
 arcWitness("ARC-T06",cases,{originalSkip:true,originalPass:true,matched:true,linear:true,exact:true,wrongDigest:"FAIL:registration:missing_ref",wrongRevision:"FAIL:registration:missing_ref",wrongType:"FAIL:registration:shape_source_ref"});
});

function finalWitness(id,cases,expected){
 console.log("WDX_FINAL_WITNESS "+JSON.stringify({id,cases}));
 assert.deepEqual(cases,expected,id+" precise outcomes");
}
test("FINAL-T03 strict registration types and adapter failure boundaries",async()=>{
 const c=await core();
 const run=async(patch,ctx={})=>{
   const x=await setup(c);let result;
   try{result=crResult(await c.prepareRegistration({...x.input,...patch},x.inv,{...x.context,...ctx}))}
   catch(e){if(!(e instanceof TypeError))throw e;result="TypeError"}
   return {result,allocations:x.calls()};
 };
 const cases={ageArray:await run({age_evidence:["underage"]}),ageObject:await run({age_evidence:{value:"unknown"}}),extensionsNull:await run({extensions:null}),clockArray:await run({},{now:()=>["2026-01-02T00:00:00Z"]}),clockThrow:await run({},{now:()=>{throw Error("synthetic clock failure")}}),allocatorThrow:await run({},{allocate_uuid:()=>{throw Error("synthetic allocation failure")}}),valid:await run({age_evidence:"unknown"})};
 finalWitness("FINAL-T03",cases,{ageArray:{result:"FAIL:registration:shape_age_evidence",allocations:0},ageObject:{result:"FAIL:registration:shape_age_evidence",allocations:0},extensionsNull:{result:"FAIL:shape:shape_invalid",allocations:0},clockArray:{result:"BLOCKED:registration:unavailable_time",allocations:0},clockThrow:{result:"BLOCKED:registration:unavailable_time",allocations:0},allocatorThrow:{result:"BLOCKED:registration:unavailable_allocator",allocations:0},valid:{result:"PASS:registration:",allocations:1}});
});
test("FINAL-T04 reject malformed source duplicates and preserve opaque predicates",async()=>{
 const c=await core(),x=await setup(c),r=ref(x.pins[0]);
 const invalid=await c.prepareRegistration({...x.input,source_refs:[{...r,unexpected:"Synthetic"},r]},x.inv,x.context);
 const y=await setup(c),p={key:"M01.species",operator:"eq",value:{language:"en-us",value:"Opaque synthetic"}};
 const input={...y.input,draft_snapshot:{M01:{species:confirmed([{language:"en-us",value:"Synthetic species"}])},M06:{compatibility:confirmed([p])}}};
 const before=JSON.stringify(input),ok=await c.prepareRegistration(input,y.inv,y.context),draft=ok.status==="PASS"?ok.value.draft_revision.payload.snapshot:undefined;
 const z=await setup(c),dup=await c.prepareRegistration({...z.input,source_refs:[ref(z.pins[0]),ref(z.pins[0])]},z.inv,z.context);
 const cases={malformed:crResult(invalid),malformedAllocations:x.calls(),predicate:crResult(ok),opaque:draft?.M06.compatibility.value[0].value.language??null,localized:draft?.M01.species.value[0].language??null,unchanged:JSON.stringify(input)===before,duplicate:crResult(dup),provenance:dup.status==="PASS"?dup.value.character.provenance.length:null};
 finalWitness("FINAL-T04",cases,{malformed:"FAIL:registration:shape_source_ref",malformedAllocations:0,predicate:"PASS:registration:",opaque:"en-us",localized:"en-US",unchanged:true,duplicate:"PASS:registration:",provenance:1});
});
test("FINAL-T05 completeness returns deterministic semantic diagnostics",async()=>{
 const c=await core(),x=await setup(c),registered=pass(await c.prepareRegistration(x.input,x.inv,x.context));
 const chr=structuredClone(registered.character);chr.updated_at="2025-01-01T00:00:00Z";chr.payload.adult_age=confirmed({classification:"adult",chronological:{value:"-1",unit:"years"}});
 const a=c.completeness(chr,undefined,c.REGISTRATION_PROFILE),b=c.suggestMissing(chr,undefined,c.REGISTRATION_PROFILE);
 const cases={complete:crResult(a),missing:crResult(b),paths:a.issues.map(i=>i.path),same:JSON.stringify(a.issues)===JSON.stringify(b.issues),valid:c.completeness(registered.character,undefined,c.REGISTRATION_PROFILE).status};
 finalWitness("FINAL-T05",cases,{complete:"FAIL:completeness:age_invalid,timestamp_order",missing:"FAIL:completeness:age_invalid,timestamp_order",paths:["/payload/adult_age/value","/updated_at"],same:true,valid:"PASS"});
});
