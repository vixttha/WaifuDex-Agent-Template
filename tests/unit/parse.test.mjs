import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
const enc=new TextEncoder(),dec=new TextDecoder();
async function core(){
  assert.ok(fs.existsSync("dist/core/parse.js")&&fs.existsSync("dist/core/canonical.js"),"WP03 missing parser/canonical modules");
  return {...await import("../../dist/core/parse.js"),...await import("../../dist/core/canonical.js")};
}
const hash=async bytes=>createHash("sha256").update(bytes).digest("hex");
function pass(result){assert.equal(result.status,"PASS",JSON.stringify(result.issues));return result.value}
function fail(result,code){assert.equal(result.status,"FAIL");assert.equal(result.issues[0].code,code);assert.equal(result.issues[0].path,"/")}
test("WP03 valid JSON grammar and fatal UTF-8",async()=>{
 const {parseRecord}=await core();
 const obj=pass(parseRecord(enc.encode(' {"a":[true,false,null,-2.5e-2,"\\uD83D\\uDE00"],"b":{} } ')));
 assert.equal(obj.a[3],-0.025);assert.equal(obj.a[4],"😀");assert.equal(Object.getPrototypeOf(obj),null);
 for(const text of ['{"x":01}','{"x":1,}','[1,]','{"x":true false}','{"x":"\\q"}','{"x":"\u0001"}','true false','1e','+1',''])assert.equal(parseRecord(enc.encode(text)).status,"FAIL",text);
 fail(parseRecord(new Uint8Array([0xc0,0xaf])),"parse_utf8");
 fail(parseRecord(new Uint8Array([0xef,0xbb,0xbf,0x7b,0x7d])),"parse_bom");
});
test("WP03 decoded duplicates, dangerous keys and invalid Unicode",async()=>{
 const {parseRecord}=await core();
 for(const s of ['{"a":1,"a":2}','{"a":1,"\\u0061":2}','{"x":[{"\\u0061":1,"a":2}]}'])fail(parseRecord(enc.encode(s)),"parse_duplicate_key");
 for(const s of ['{"__proto__":{}}','{"x":{"constructor":1}}','{"\\u0070rototype":0}'])fail(parseRecord(enc.encode(s)),"parse_prototype_key");
 for(const s of ['"\\uD800"','"\\uDC00"','{"\\uDFFF":1}'])fail(parseRecord(enc.encode(s)),"parse_unicode");
 assert.equal(pass(parseRecord(enc.encode('{"a":1,"á":2,"á":3}'))).a,1);
});
test("WP03 safe integers, finite numeric representation and byte/depth limits",async()=>{
 const {parseRecord,MAX_RECORD_BYTES,MAX_TEXT_BYTES,MAX_DEPTH}=await core();
 for(const n of ["9007199254740992","-9007199254740992","1e309","1e30"])fail(parseRecord(enc.encode(n)),"parse_number");
 assert.equal(pass(parseRecord(enc.encode("9007199254740991"))),9007199254740991);
 assert.equal(pass(parseRecord(enc.encode("1e-27"))),1e-27);
 const nest=n=>"[".repeat(n)+"0"+"]".repeat(n);
 assert.equal(parseRecord(enc.encode(nest(MAX_DEPTH))).status,"PASS");
 fail(parseRecord(enc.encode(nest(MAX_DEPTH+1))),"resource_depth");
 const text="a".repeat(MAX_TEXT_BYTES);
 assert.equal(pass(parseRecord(enc.encode(JSON.stringify(text)))).length,MAX_TEXT_BYTES);
 fail(parseRecord(enc.encode(JSON.stringify(text+"a"))),"resource_text_bytes");
 const utf8="é".repeat(MAX_TEXT_BYTES/2);
 assert.equal(parseRecord(enc.encode(JSON.stringify(utf8))).status,"PASS");
 fail(parseRecord(enc.encode(JSON.stringify(utf8+"é"))),"resource_text_bytes");
 const padded=" ".repeat(MAX_RECORD_BYTES-2)+"{}";
 assert.equal(parseRecord(enc.encode(padded)).status,"PASS");
 fail(parseRecord(enc.encode(padded+" ")),"resource_record_bytes");
});
test("WP03 RFC 8785 accepted-subset canonical vectors and UTF-16 order",async()=>{
 const {canonicalBytes,parseRecord}=await core();
 const serialize=x=>dec.decode(pass(canonicalBytes(x)));
 // RFC 8785 section 3.2.3 property sorting vector and section 3.2.2 primitive
 // serialization; large unsafe integers from the RFC are deliberately disallowed.
 const vector={"\u20ac":"Euro Sign","\r":"Carriage Return","\ufb33":"Hebrew Letter Dalet With Dagesh","1":"One","😀":"Emoji: Grinning Face","\u0080":"Control","\u00f6":"Latin Small Letter O With Diaeresis"};
 const expected='{"\\r":"Carriage Return","1":"One","\u0080":"Control","ö":"Latin Small Letter O With Diaeresis","€":"Euro Sign","😀":"Emoji: Grinning Face","דּ":"Hebrew Letter Dalet With Dagesh"}';
 assert.equal(serialize(vector),expected);
 assert.equal(serialize({numbers:[333333333.33333329,4.50,2e-3,1e-27,-0],string:"€$\u000f\nA'B\"\\\\\"/",literals:[null,true,false]}),'{"literals":[null,true,false],"numbers":[333333333.3333333,4.5,0.002,1e-27,0],"string":"€$\\u000f\\nA\'B\\"\\\\\\\\\\"/"}');
 assert.equal(serialize(pass(parseRecord(enc.encode('{"b":2,"a":1}')))),'{"a":1,"b":2}');
 assert.notEqual(serialize({s:"é"}),serialize({s:"e\u0301"}));
});
test("WP03 canonicalization rejects nondata, accessors, cycles and unsafe values",async()=>{
 const {canonicalBytes}=await core();
 let invoked=false;
 const getter=Object.defineProperty({},"x",{enumerable:true,get(){invoked=true;return 1}});
 const cycle={};cycle.x=cycle;
 const sparse=new Array(2);
 for(const x of [NaN,Infinity,9007199254740992,undefined,()=>1,1n,new Date(),getter,cycle,sparse,JSON.parse('{"__proto__":1}'),"\ud800"]){
   const result=canonicalBytes(x);assert.equal(result.status,"FAIL");
 }
 assert.equal(invoked,false);
});
test("WP03 SHA-256 known vector, exact record digest and approval-link exclusion",async()=>{
 const {canonicalBytes,digestRecord,candidateDigest}=await core();
 const abc=await hash(enc.encode("abc"));assert.equal(abc,"ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
 const fixtures=JSON.parse(fs.readFileSync("tests/fixtures/synthetic/ucms-records.json","utf8"));
 const rev=structuredClone(fixtures.records.find(x=>x.record_type==="character_revision"));
 const decision=fixtures.records.find(x=>x.record_type==="decision");
 const before=structuredClone(rev);
 const expected=await hash(pass(canonicalBytes(rev)));
 assert.equal(pass(await digestRecord(rev,hash)),expected);
 assert.equal(pass(await candidateDigest(rev,hash)),expected);
 rev.payload.decision_ref={id:decision.id,type:"decision",revision:1,sha256:"a".repeat(64)};
 assert.equal(pass(await candidateDigest(rev,hash)),expected);
 assert.notEqual(pass(await digestRecord(rev,hash)),expected);
 assert.deepEqual({...rev,payload:{...rev.payload,decision_ref:undefined}},{...before,payload:{...before.payload,decision_ref:undefined}});
 assert.equal((await digestRecord(rev,async()=> "not-a-digest")).status,"BLOCKED");
 assert.equal((await digestRecord(rev,async()=>{throw Error("private detail")})).status,"BLOCKED");
});

const crResult=r=>[r.status,r.phase,r.issues.map(i=>i.code).join(",")].join(":");
function crWitness(id,cases,expected){
 console.log("WDX_CR_WITNESS "+JSON.stringify({id,cases}));
 assert.deepEqual(cases,expected,id+" precise outcomes");
}

test("CR-002-007 candidate digest fails closed for malformed payloads",async()=>{
 const {candidateDigest,digestRecord}=await core();
 const fixtures=JSON.parse(fs.readFileSync("tests/fixtures/synthetic/ucms-records.json","utf8"));
 const original=structuredClone(fixtures.records.find(x=>x.record_type==="character_revision")),decision=fixtures.records.find(x=>x.record_type==="decision");
 const candidate=structuredClone(original);candidate.payload.decision_ref={id:decision.id,type:"decision",revision:1,sha256:"a".repeat(64)};
 const before=structuredClone(candidate),valid=await candidateDigest(candidate,hash),expected=pass(await digestRecord(original,hash));
 const cases={valid:crResult(valid),exact:valid.status==="PASS"?valid.value===expected:null,unchanged:JSON.stringify(before)===JSON.stringify(candidate)};
 for(const [label,input] of Object.entries({missing:{},nullPayload:{payload:null},arrayRoot:[],nullRoot:null,arrayPayload:{payload:[]},numberPayload:{payload:1}})){
   let called=0,observation;
   try{observation=crResult(await candidateDigest(input,async bytes=>{called++;return hash(bytes)}))}
   catch(e){if(!(e instanceof TypeError))throw e;observation=e.message.includes("Cannot convert undefined or null to object")?"TypeError:nullishObject":e.message.includes("Cannot read properties of null")&&e.message.includes("payload")?"TypeError:nullRoot":e.name+":unexpected"}
   cases[label]=observation+":"+called;
 }
 const invalid="FAIL:canonical:canonical_payload:0";
 crWitness("CR-002-007",cases,{valid:"PASS:digest:",exact:true,unchanged:true,missing:invalid,nullPayload:invalid,arrayRoot:invalid,nullRoot:invalid,arrayPayload:invalid,numberPayload:invalid});
});

test("FINAL-T02 intrinsic parser admission and canonical property preflight",async()=>{
 const {parseRecord,canonicalBytes,MAX_RECORD_BYTES}=await core();
 const observe=bytes=>{try{return crResult(parseRecord(bytes))}catch(e){if(!(e instanceof TypeError))throw e;return "TypeError"}};
 const large=enc.encode(" ".repeat(MAX_RECORD_BYTES-1)+"{}");Object.defineProperty(large,"byteLength",{value:2});
 const shared=new Uint8Array(new SharedArrayBuffer(2));shared.set(enc.encode("{}"));
 const accessor=enc.encode("{}");let reads=0;Object.defineProperty(accessor,"byteLength",{get(){reads++;throw new TypeError("synthetic size shadow")}});
 const backing=enc.encode("xx{}yy"),sub=backing.subarray(2,4);
 const wide=Object.create(null);for(let i=0;i<53000;i++)wide["k"+i]=0;
 let sorts=0;const original=Array.prototype.sort;let wideResult;
 try{Array.prototype.sort=function(...args){if(this.length===53000&&this[0]==="k0")sorts++;return original.apply(this,args)};wideResult=crResult(canonicalBytes(wide))}
 finally{Array.prototype.sort=original}
 const cases={oversized:observe(large),shared:observe(shared),accessor:observe(accessor),reads,subview:observe(sub),wide:wideResult,sorts,ordinaryExact:dec.decode(pass(canonicalBytes({b:2,a:1})))==='{"a":1,"b":2}'};
 console.log("WDX_FINAL_WITNESS "+JSON.stringify({id:"FINAL-T02",cases}));
 assert.deepEqual(cases,{oversized:"FAIL:parse:resource_record_bytes",shared:"FAIL:parse:parse_input",accessor:"PASS:parse:",reads:0,subview:"PASS:parse:",wide:"FAIL:canonical:resource_record_bytes",sorts:0,ordinaryExact:true});
});
