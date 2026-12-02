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
