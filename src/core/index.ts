// Public draft-only W02 core; no persistence or provider integration.
export type * from "./types.js";
export {parseRecord,MAX_RECORD_BYTES,MAX_TEXT_BYTES,MAX_DEPTH} from "./parse.js";
export {canonicalBytes,digestRecord,candidateDigest} from "./canonical.js";
export {validateShape,validateInventory,isValidatedInventory,MAX_RECORD_VERSIONS,MAX_INVENTORY_BYTES} from "./validate.js";
export type {PinnedRecord,ValidationContext,ValidatedInventory} from "./validate.js";
export {prepareRegistration} from "./registration.js";
export type {RegistrationInput,RegistrationContext,RegistrationCandidate,HistoricalIdentity} from "./registration.js";
export {completeness,suggestMissing,REGISTRATION_PROFILE} from "./completeness.js";
export type {Profile,Completeness,MissingField,FieldAssessment,CompletenessKey} from "./completeness.js";
