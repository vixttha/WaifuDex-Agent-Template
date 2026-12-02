// Trusted build-time inputs only; never compile a collection's supplied schema.
import fs from "node:fs";
import path from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import standalone from "ajv/dist/standalone/index.js";

const types = ["character","character_revision","character_dna","fingerprint","artwork","asset","master_reference","generation","recipe","design_item","design_preset","variation","world","relationship","journal_entry","collection","source","decision"];
const args = process.argv.slice(2);
if (args.length > 1 || (args.length === 1 && args[0] !== "--pilot")) throw new Error("Unsupported build option");
const pilot = args[0] === "--pilot";
const ajv = new Ajv2020({
  strict: true, allErrors: false, coerceTypes: false, useDefaults: false,
  removeAdditional: false, $data: false, validateFormats: false,
  ownProperties: true, code: {source: true, esm: true}
});
let generated;
let declarations;
if (pilot) {
  const schema = {$schema:"https://json-schema.org/draft/2020-12/schema", $id:"urn:wdx:synthetic:pilot", type:"object", required:["name","age"], properties:{name:{type:"string",minLength:2,maxLength:16},age:{type:"integer",minimum:1}}, additionalProperties:false};
  generated = standalone(ajv, ajv.compile(schema));
  declarations = "declare const validate: (input: unknown) => boolean; export default validate;\n";
} else {
  const names = ["common","envelope","domains",...types];
  const schemas = new Map();
  for (const name of names) {
    const file = path.join("schemas","ucms","v1",name+".schema.json");
    const schema = JSON.parse(fs.readFileSync(file,"utf8"));
    if (schema.$id !== "urn:wdx:ucms:1:"+name || schema.$schema !== "https://json-schema.org/draft/2020-12/schema") throw new Error("Unexpected trusted schema identity: "+name);
    schemas.set(name,schema);
    ajv.addSchema(schema);
  }
  const exports = Object.fromEntries(types.map(name=>[name,schemas.get(name).$id]));
  for (const name of types) if (!ajv.getSchema(exports[name])) throw new Error("Unresolved trusted schema: "+name);
  generated = standalone(ajv,exports);
  declarations = "export interface Validator { (input: unknown): boolean; errors?: readonly {instancePath: string; keyword: string}[] | null }\n"+types.map(name=>"export const "+name+": Validator;").join("\n")+"\n";
}
// Ajv's ESM standalone generator can emit a static CommonJS helper expression.
// Adapt only exact reviewed helper references; fail closed for unknown imports.
const imports = new Map();
generated = generated.replace(/require\(["'](ajv\/dist\/runtime\/ucs2length(?:\.js)?)["']\)\.default/g,()=>{
  imports.set("unicodeLength",'import unicodeLengthModule from "ajv/dist/runtime/ucs2length.js"; const unicodeLength = unicodeLengthModule.default;');
  return "unicodeLength";
});
if (/\brequire\s*\(|\beval\s*\(|\bnew Function\b/.test(generated)) throw new Error("Unexpected generated runtime evaluation/helper");
const output = [...imports.values()].join("\n")+"\n"+generated;
fs.mkdirSync("dist",{recursive:true});
const target=pilot?"pilot-validator":"validators";
fs.writeFileSync(path.join("dist",target+".mjs"),output,"utf8");
fs.writeFileSync(path.join("dist",target+".d.mts"),declarations,"utf8");
