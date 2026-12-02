import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {execFileSync} from "node:child_process";

test("WP01 exact locked build inputs",()=>{
  for (const name of ["package.json","package-lock.json","tsconfig.json","build/compile-validators.mjs","docs/architecture/UCMS-V1.md"]) assert.ok(fs.existsSync(name),"WP01 missing "+name);
  const pkg=JSON.parse(fs.readFileSync("package.json","utf8"));
  const lock=JSON.parse(fs.readFileSync("package-lock.json","utf8"));
  const ts=JSON.parse(fs.readFileSync("tsconfig.json","utf8")).compilerOptions;
  assert.equal(pkg.private,true);assert.equal(pkg.type,"module");assert.equal(pkg.engines.node,"24.23.0");assert.equal(pkg.packageManager,"npm@11.21.3");
  assert.equal(pkg.dependencies.ajv,"8.20.0");assert.equal(pkg.devDependencies.typescript,"5.9.3");assert.equal(lock.lockfileVersion,3);
  assert.deepEqual(lock.packages[""].dependencies,pkg.dependencies);assert.deepEqual(lock.packages[""].devDependencies,pkg.devDependencies);
  assert.equal(ts.strict,true);assert.equal(ts.noImplicitAny,true);assert.equal(ts.exactOptionalPropertyTypes,true);assert.equal(ts.noUncheckedIndexedAccess,true);
  for(const [name,entry] of Object.entries(lock.packages)) if(name) {assert.match(entry.integrity,/^sha512-/);assert.match(entry.resolved,/^https:\/\/registry\.npmjs\.org\//);}
  assert.equal(Object.hasOwn(pkg,"bin"),false);
});

test("WP01 trusted standalone pilot, strict data and repeatable bytes",async()=>{
  assert.ok(fs.existsSync("build/compile-validators.mjs"),"WP01 missing trusted compiler");
  const build=()=>execFileSync(process.execPath,["build/compile-validators.mjs","--pilot"],{stdio:"pipe"});
  build();const a=fs.readFileSync("dist/pilot-validator.mjs");build();assert.deepEqual(a,fs.readFileSync("dist/pilot-validator.mjs"));
  assert.doesNotMatch(a.toString("utf8"),/\brequire\s*\(|\beval\s*\(|\bnew Function\b/);
  const {default:validate}=await import("../../dist/pilot-validator.mjs");
  const good={name:"🌱A",age:1};const before=structuredClone(good);
  assert.equal(validate(good),true);assert.deepEqual(good,before);
  for(const bad of [{name:"🌱",age:1},{name:"ab",age:"1"},{name:"ab",age:1,extra:true},{name:"ab"},{name:"ab",age:0}]){
    const prior=structuredClone(bad);assert.equal(validate(bad),false);assert.deepEqual(bad,prior);
  }
});

test("WP01 dependency notices retain approved base scope",()=>{
  const text=fs.readFileSync("NOTICE.md","utf8");
  assert.match(text,/not relicensed/);assert.match(text,/## W02 dependency notices/);
  for(const name of ["ajv 8.20.0","fast-deep-equal 3.1.3","fast-uri 3.1.9","json-schema-traverse 1.0.0","require-from-string 2.0.2","typescript 5.9.3"])assert.ok(text.includes(name),"missing notice "+name);
  const ignore=fs.readFileSync(".gitignore","utf8").split(/\r?\n/);
  for(const name of ["/dist/","/node_modules/","__pycache__/","*.tsbuildinfo"])assert.ok(ignore.includes(name));
});

import {createHash} from "node:crypto";
const schemaDir="schemas/ucms/v1";
const expectedTypes=["character","character_revision","character_dna","fingerprint","artwork","asset","master_reference","generation","recipe","design_item","design_preset","variation","world","relationship","journal_entry","collection","source","decision"];
function requireWP02(){
  assert.ok(fs.existsSync(schemaDir+"/field-registry.json"),"WP02 missing registry");
  assert.ok(fs.existsSync("tests/fixtures/synthetic/ucms-records.json"),"WP02 missing fixture");
}
function loadFixtures(){requireWP02();return JSON.parse(fs.readFileSync("tests/fixtures/synthetic/ucms-records.json","utf8"))}
function schema(name){return JSON.parse(fs.readFileSync(schemaDir+"/"+name+".schema.json","utf8"))}
async function validators(){requireWP02();return import("../../dist/validators.mjs")}
test("WP02 18 schemas compile and produce deterministic standalone ESM",async()=>{
  requireWP02();
  execFileSync(process.execPath,["build/compile-validators.mjs"],{stdio:"pipe"});
  const bytes=fs.readFileSync("dist/validators.mjs");
  execFileSync(process.execPath,["build/compile-validators.mjs"],{stdio:"pipe"});
  assert.deepEqual(bytes,fs.readFileSync("dist/validators.mjs"));
  assert.doesNotMatch(bytes.toString("utf8"),/\brequire\s*\(|\beval\s*\(|\bnew Function\b/);
  assert.deepEqual(Object.keys(await validators()).sort(),[...expectedTypes].sort());
  console.log("WDX_SCHEMA_SHA256",createHash("sha256").update(bytes).digest("hex"));
});
test("WP02 all 18 synthetic records and required fields",async()=>{
  const f=loadFixtures();const v=await validators();
  assert.equal(f.synthetic_only,true);assert.deepEqual(f.records.map(x=>x.record_type),expectedTypes);
  for(const record of f.records){
    const validate=v[record.record_type],spec=schema(record.record_type),snap=structuredClone(record);
    assert.equal(validate(record),true,record.record_type+" "+JSON.stringify(validate.errors));assert.deepEqual(record,snap);
    for(const k of spec.required){const bad=structuredClone(record);delete bad[k];assert.equal(validate(bad),false,record.record_type+" missing "+k)}
    for(const k of spec.properties.payload.required){const bad=structuredClone(record);delete bad.payload[k];assert.equal(validate(bad),false,record.record_type+" payload missing "+k)}
    for(const bad of [{...record,unsupported:true},{...record,payload:{...record.payload,unsupported:true}},{...record,revision:true},{...record,revision:0},{...record,display_id:"WDX-XXX-000001"},{...record,schema_version:"2.0.0"},{...record,privacy:"public"},{...record,id:"not-uuid"}])assert.equal(validate(bad),false,record.record_type);
  }
});
test("WP02 all twenty domain groups and each stable leaf",async()=>{
  const f=loadFixtures(),v=await validators(),registry=JSON.parse(fs.readFileSync(schemaDir+"/field-registry.json","utf8"));
  const rev=f.records.find(x=>x.record_type==="character_revision");
  assert.equal(registry.version,"1.0.0");assert.equal(registry.domains.length,20);assert.equal(new Set(registry.fields.map(x=>x.key)).size,registry.fields.length);
  assert.deepEqual(registry.domains.map(x=>x.id),Object.keys(f.domain_examples));
  const valid=structuredClone(rev);valid.payload.snapshot=f.domain_examples;assert.equal(v.character_revision(valid),true,JSON.stringify(v.character_revision.errors));
  for(const field of registry.fields){
    assert.ok(Object.hasOwn(f.domain_examples[field.domain],field.field));
    const bad=structuredClone(valid);bad.payload.snapshot[field.domain][field.field]=null;assert.equal(v.character_revision(bad),false,field.key);
    if(field.representation==="claim"){const wrong=structuredClone(valid);wrong.payload.snapshot[field.domain][field.field]={status:"confirmed",value:null,basis:[{kind:"owner_statement",statement:"Synthetic"}]};assert.equal(v.character_revision(wrong),false,field.key)}
  }
  const bad=structuredClone(valid);bad.payload.snapshot.M21={};assert.equal(v.character_revision(bad),false);
  delete bad.payload.snapshot.M21;bad.payload.snapshot.M01.unregistered={status:"unknown"};assert.equal(v.character_revision(bad),false);
});
test("WP02 claim states, typed refs, extensions and closed schemas",async()=>{
  const f=loadFixtures(),v=await validators(),rec=structuredClone(f.records[0]),validate=v.character;
  for(const age of [{status:"unknown"},{status:"not_applicable",reason:"Synthetic"},{status:"proposed",value:{classification:"adult"},basis:[{kind:"owner_statement",statement:"Synthetic"}]},{status:"confirmed",value:{classification:"adult"},basis:[{kind:"owner_statement",statement:"Synthetic"}]}]){rec.payload.adult_age=age;assert.equal(validate(rec),true,JSON.stringify(validate.errors))}
  for(const age of [{status:"unknown",value:{classification:"adult"}},{status:"not_applicable"},{status:"confirmed",value:{classification:"adult"},basis:[]},{status:"confirmed",value:{classification:"minor"},basis:[{kind:"owner_statement",statement:"Synthetic"}]}]){rec.payload.adult_age=age;assert.equal(validate(rec),false)}
  rec.payload.adult_age={status:"unknown"};rec.extensions={"example.synthetic":{version:"1.0.0",required:false,data:{x:"opaque"}}};assert.equal(validate(rec),true);
  rec.extensions.bad={version:"1.0.0",required:false,data:"x"};assert.equal(validate(rec),false);delete rec.extensions.bad;
  rec.payload.initial_provenance.type="artwork";assert.equal(validate(rec),false);
});
test("WP02 TypeScript discriminated contracts are generated and compile",()=>{
  requireWP02();
  execFileSync(process.execPath,["node_modules/typescript/bin/tsc","-p","tsconfig.json"],{stdio:"pipe"});
  const types=fs.readFileSync("dist/core/types.d.ts","utf8");
  for(const n of expectedTypes)assert.ok(types.includes('"'+n+'"'),n);
  assert.ok(types.includes("RecordEnvelope"));assert.ok(types.includes("DomainMap"));
  const registry=JSON.parse(fs.readFileSync(schemaDir+"/field-registry.json","utf8"));
  for(const field of registry.fields)assert.ok(types.includes('"'+field.key+'"'),field.key);
  const path="dist/type-parity.mts";
  fs.writeFileSync(path,'import type {RecordEnvelope, Character, DomainMap} from "./core/types.js";\nfunction narrow(r:RecordEnvelope){if(r.record_type==="character"){const c:Character=r;return c.payload.display_name}}\nconst snapshot:DomainMap={M01:{species:{status:"unknown"}}};\n// @ts-expect-error unknown domain\nconst invalid:DomainMap={M21:{}};\n// @ts-expect-error unknown character field\nconst bad:Character["payload"]["canonical_head"]=null;\n');
  try{execFileSync(process.execPath,["node_modules/typescript/bin/tsc","--noEmit","--strict","--exactOptionalPropertyTypes","--module","NodeNext","--target","ES2022",path],{stdio:"pipe"});}finally{fs.rmSync(path,{force:true})}
});

test("CR-002-001 shared generated modules are tested serially",()=>{
 const pkg=JSON.parse(fs.readFileSync("package.json","utf8"));
 const cases={serial:/(?:^|\s)--test-concurrency=1(?:\s|$)/.test(pkg.scripts.test)};
 console.log("WDX_CR_WITNESS "+JSON.stringify({id:"CR-002-001",cases}));
 assert.deepEqual(cases,{serial:true});
});
