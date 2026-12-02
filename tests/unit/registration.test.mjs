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
