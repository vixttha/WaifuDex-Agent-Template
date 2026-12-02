import Ajv2020 from "ajv/dist/2020.js";
import standalone from "ajv/dist/standalone/index.js";
import fs from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
const schema={$schema:"https://json-schema.org/draft/2020-12/schema",$id:"urn:wdx:synthetic:pilot",type:"object",required:["name","age"],properties:{name:{type:"string",minLength:2,maxLength:16},age:{type:"integer",minimum:1}},additionalProperties:false};
function compile(){
 const ajv=new Ajv2020({strict:true,allErrors:false,coerceTypes:false,useDefaults:false,removeAdditional:false,code:{source:true,esm:true},$data:false,validateFormats:false});
 let src=standalone(ajv,ajv.compile(schema));
 // Ajv 8 standalone ESM may emit a static CommonJS helper reference. Adapt only this reviewed dependency, never user data.
 const imports=[];
 src=src.replace(/require\(["'](ajv\/dist\/runtime\/ucs2length(?:\.js)?)["']\)\.default/g,()=>{if(!imports.length)imports.push('import unicodeLengthModule from "ajv/dist/runtime/ucs2length.js"; const unicodeLength = unicodeLengthModule.default;');return "unicodeLength";});
 assert(!/\brequire\s*\(|\beval\s*\(|\bnew Function\b/.test(src),"unexpected generated helper or runtime evaluation");
 return imports.join("\n")+"\n"+src;
}
const one=compile();assert.equal(one,compile());
fs.writeFileSync("pilot-validator.mjs",one);
const {default:validate}=await import("./pilot-validator.mjs");
const good={name:"🌱A",age:1};
const before=JSON.stringify(good);assert.equal(validate(good),true);assert.equal(JSON.stringify(good),before);
for(const bad of [{name:"🌱",age:1},{name:"ab",age:"1"},{name:"ab",age:1,extra:true},{name:"ab"},{name:"ab",age:0}]){
 const snap=JSON.stringify(bad);assert.equal(validate(bad),false);assert.equal(JSON.stringify(bad),snap);
}
console.log("WDX_PILOT_STANDALONE_SHA256 "+createHash("sha256").update(one).digest("hex"));
const lock=JSON.parse(fs.readFileSync("package-lock.json","utf8"));assert.equal(lock.lockfileVersion,3);
for(const [path,entry] of Object.entries(lock.packages)){if(!path)continue;assert(entry.integrity?.startsWith("sha512-"));assert(entry.resolved?.startsWith("https://registry.npmjs.org/"));const actual=JSON.parse(fs.readFileSync(path+"/package.json","utf8"));assert.equal(actual.version,entry.version);assert(["MIT","Apache-2.0","BSD-2-Clause","BSD-3-Clause","ISC","(MIT OR Apache-2.0)"].includes(actual.license),"unreviewed license "+actual.license);const licenses=fs.readdirSync(path).filter(n=>/^licen[cs]e(?:\..*)?$/i.test(n));assert(licenses.length>0,"missing license "+path);console.log("WDX_DEP "+JSON.stringify({path,name:actual.name,version:actual.version,license:actual.license,notices:licenses.map(n=>({name:n,sha256:createHash("sha256").update(fs.readFileSync(path+"/"+n)).digest("hex"),text:fs.readFileSync(path+"/"+n,"utf8")}))}));}
console.log("WDX_LOCK "+JSON.stringify(lock));
