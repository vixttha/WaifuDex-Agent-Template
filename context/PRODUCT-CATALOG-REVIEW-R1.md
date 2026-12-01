# WaifuDex reusable product catalog — review R1

Status: candidate for owner review; no implementation, integration, release membership or qualification authorized.

## Basis and scope

Five master decisions accepted on 2026-12-01 without exceptions: complete character management; complete creative intelligence; intelligent and portable agent; fully customizable dashboard; private, portable and future-proof collection. Both original and imported adult fictional character interpretations are in scope. All actual characters, artwork, prompts, personal metadata and journals stay private. No private conversation transcript is reproduced here. BNAI Layers 1–3 and dashboard only; CLI/MCP deferred. Preserve all installed systems and owner authority.

## Reconciliation

16 tentative idea records, 23 tentative feature records, 147 proposed feature criteria (141 questionnaire-derived plus six explicit direction refinements), and three cross-cutting dispositions. Each Q001–Q144 appears exactly once in the primary coverage matrix. No release versions or implementation priorities assigned. Ideas remain captured and features proposed pending record-level review. The future MCP idea is capture-only and explicitly deferred. No claim that broad yes answers decide detailed defaults. The existing folder-to-single-file-HTML skill is a separate review candidate, not a shipped capability.

## Decisions still needed

- Q017: Preserve detailed canonical physical descriptions; exact required granularity remains a metadata-design decision.
- Q025: Define and validate registration-required metadata; exact mandatory field set requires separate approval.
- Q097: Provide a configurable or approved landing page; exact default remains a design decision.
- Q098: Support artwork-focused and management-focused presentations; default emphasis remains open.
- Q113: Preserve separately recoverable structured collection sources and portable HTML snapshots; exact canonical storage policy requires design approval.
- Q137: First usable release: exact required capability subset and acceptance threshold remain owner planning decisions.
- Q138: Define an approved minimum browser capability profile.
- Q004: define alternate-identity relationship policy.
- All other design specifics (schemas, data limits, lifecycle, exact permission delegation, encryption method, UI architecture, and provider selection) require ordinary planning. No new feature inferred as implemented.

## Question traceability

| Question | Primary disposition | Proposed requirement |
| --- | --- | --- |
| Q001 | [FEAT-000001](../features/records/FEAT-000001.json) | Assign a permanent non-recycled identity throughout a character lifecycle. |
| Q002 | [FEAT-000001](../features/records/FEAT-000001.json) | Retain multiple names, aliases and nicknames. |
| Q003 | [FEAT-000001](../features/records/FEAT-000001.json) | Represent explicit adult age and fictional species; keep unknowns distinct. |
| Q004 | [FEAT-000001](../features/records/FEAT-000001.json) | Represent alternate-universe identity relationships without silently merging identities; identity policy remains a design choice. |
| Q005 | [FEAT-000001](../features/records/FEAT-000001.json) | Support identifying symbols, signatures or emblems. |
| Q006 | [FEAT-000001](../features/records/FEAT-000001.json) | Allow an identity to exist before visual design is complete. |
| Q007 | [FEAT-000001](../features/records/FEAT-000001.json) | Represent major fictional lifetime changes without erasing prior states. |
| Q008 | [FEAT-000001](../features/records/FEAT-000001.json) | Flag potential duplicate identities before registration; do not automatically merge. |
| Q009 | [FEAT-000002](../features/records/FEAT-000002.json) | Support guided brainstorming and direct creative instructions. |
| Q010 | [FEAT-000002](../features/records/FEAT-000002.json) | Allow multiple concept proposals before artwork generation. |
| Q011 | [FEAT-000002](../features/records/FEAT-000002.json) | Support workflows suited to different character types. |
| Q012 | [FEAT-000002](../features/records/FEAT-000002.json) | Resume unfinished creative sessions from retained state. |
| Q013 | [FEAT-000002](../features/records/FEAT-000002.json) | Offer creative improvement suggestions without treating them as facts. |
| Q014 | [FEAT-000002](../features/records/FEAT-000002.json) | Offer optional randomized creative suggestions. |
| Q015 | [FEAT-000002](../features/records/FEAT-000002.json) | Accept descriptions, images, mood boards or specifications as creative input. |
| Q016 | [FEAT-000002](../features/records/FEAT-000002.json) | Flag contradictory design requirements before generation. |
| Q017 | [FEAT-000003](../features/records/FEAT-000003.json) | Preserve detailed canonical physical descriptions; exact required granularity remains a metadata-design decision. |
| Q018 | [FEAT-000003](../features/records/FEAT-000003.json) | Support descriptive and numerical physical measurements. |
| Q019 | [FEAT-000003](../features/records/FEAT-000003.json) | Represent facial and body anatomy separately. |
| Q020 | [FEAT-000003](../features/records/FEAT-000003.json) | Represent color names, HEX values and reference swatches. |
| Q021 | [FEAT-000003](../features/records/FEAT-000003.json) | Distinguish essential and optional visual characteristics. |
| Q022 | [FEAT-000003](../features/records/FEAT-000003.json) | Support conditional attribute restrictions for particular outfits or styles. |
| Q023 | [FEAT-000003](../features/records/FEAT-000003.json) | Represent prohibited design characteristics and report conflicts. |
| Q024 | [FEAT-000003](../features/records/FEAT-000003.json) | Accommodate realistic, stylized, anime and nonhuman anatomy within the standard. |
| Q025 | [FEAT-000004](../features/records/FEAT-000004.json) | Define and validate registration-required metadata; exact mandatory field set requires separate approval. |
| Q026 | [FEAT-000004](../features/records/FEAT-000004.json) | Distinguish confirmed, proposed, unknown and not-applicable fields. |
| Q027 | [FEAT-000004](../features/records/FEAT-000004.json) | Support custom user-defined fields without corrupting standard fields. |
| Q028 | [FEAT-000004](../features/records/FEAT-000004.json) | Maintain artwork metadata independently of character metadata. |
| Q029 | [FEAT-000004](../features/records/FEAT-000004.json) | Associate metadata with supporting references or evidence. |
| Q030 | [FEAT-000004](../features/records/FEAT-000004.json) | Support units of measure and multilingual metadata. |
| Q031 | [FEAT-000004](../features/records/FEAT-000004.json) | Suggest missing values without automatically accepting them. |
| Q032 | [FEAT-000004](../features/records/FEAT-000004.json) | Expose measurable metadata completeness with a documented denominator. |
| Q033 | [FEAT-000005](../features/records/FEAT-000005.json) | Distinguish original characters, imported fictional characters and derivative interpretations. |
| Q034 | [FEAT-000005](../features/records/FEAT-000005.json) | Retain source universe and original character identity. |
| Q035 | [FEAT-000005](../features/records/FEAT-000005.json) | Keep official canon distinct from owner interpretations. |
| Q036 | [FEAT-000005](../features/records/FEAT-000005.json) | Represent multiple official adaptations and designs. |
| Q037 | [FEAT-000005](../features/records/FEAT-000005.json) | Research canonical details from authorized sources when requested, preserving uncertainty and source references. |
| Q038 | [FEAT-000005](../features/records/FEAT-000005.json) | Record attribution, provenance and known intellectual-property information without asserting rights not verified. |
| Q039 | [FEAT-000005](../features/records/FEAT-000005.json) | Keep interpretation-specific design histories. |
| Q040 | [FEAT-000005](../features/records/FEAT-000005.json) | Support crossover relationships without rewriting original canon. |
| Q041 | [FEAT-000006](../features/records/FEAT-000006.json) | Support independent reusable world records associated with multiple characters. |
| Q042 | [FEAT-000006](../features/records/FEAT-000006.json) | Preserve personality, motivations and values. |
| Q043 | [FEAT-000006](../features/records/FEAT-000006.json) | Represent biographies and chronological life events. |
| Q044 | [FEAT-000006](../features/records/FEAT-000006.json) | Represent relationships among registered fictional characters. |
| Q045 | [FEAT-000006](../features/records/FEAT-000006.json) | Represent powers, skills, weaknesses and limitations. |
| Q046 | [FEAT-000006](../features/records/FEAT-000006.json) | Represent factions, locations, cultures and fictional history. |
| Q047 | [FEAT-000006](../features/records/FEAT-000006.json) | Preserve dialogue and speech patterns. |
| Q048 | [FEAT-000006](../features/records/FEAT-000006.json) | Keep alternative or conflicting storylines distinct from established canon. |
| Q049 | [FEAT-000007](../features/records/FEAT-000007.json) | Discover image-generation capabilities available and authorized in the current environment. |
| Q050 | [FEAT-000007](../features/records/FEAT-000007.json) | Adapt instructions to the selected model without inventing supported parameters. |
| Q051 | [FEAT-000007](../features/records/FEAT-000007.json) | Record available model parameters, seeds and reference inputs, marking missing data unknown. |
| Q052 | [FEAT-000007](../features/records/FEAT-000007.json) | Report unavailable capabilities and limitations. |
| Q053 | [FEAT-000007](../features/records/FEAT-000007.json) | Request permission before switching to an external provider. |
| Q054 | [FEAT-000007](../features/records/FEAT-000007.json) | Support multiple generation candidates when authorized. |
| Q055 | [FEAT-000023](../features/records/FEAT-000023.json) | Preserve unsuccessful generation attempts and lessons learned when requested. |
| Q056 | [FEAT-000007](../features/records/FEAT-000007.json) | Allow preferred generators without mandatory provider dependence. |
| Q057 | [FEAT-000008](../features/records/FEAT-000008.json) | Support an owner-approved primary master reference. |
| Q058 | [FEAT-000008](../features/records/FEAT-000008.json) | Guide front, side and rear reference-sheet development. |
| Q059 | [FEAT-000008](../features/records/FEAT-000008.json) | Maintain facial close-ups and expression sheets independently. |
| Q060 | [FEAT-000008](../features/records/FEAT-000008.json) | Support approved references for different artistic styles. |
| Q061 | [FEAT-000008](../features/records/FEAT-000008.json) | Distinguish reference authority levels and preserve approval provenance. |
| Q062 | [FEAT-000009](../features/records/FEAT-000009.json) | Retain original-resolution artwork separately from derivatives and thumbnails. |
| Q063 | [FEAT-000009](../features/records/FEAT-000009.json) | Classify artwork by usage such as portrait, concept, outfit or action. |
| Q064 | [FEAT-000009](../features/records/FEAT-000009.json) | Support retention of rejected artwork in a separate category rather than automatic deletion. |
| Q065 | [FEAT-000010](../features/records/FEAT-000010.json) | Review new generations against locked visual attributes. |
| Q066 | [FEAT-000010](../features/records/FEAT-000010.json) | Distinguish observed matches, suspected differences and uncertain assessments. |
| Q067 | [FEAT-000010](../features/records/FEAT-000010.json) | Support side-by-side artwork comparison. |
| Q068 | [FEAT-000010](../features/records/FEAT-000010.json) | Show metadata and appearance changes between selected revisions. |
| Q069 | [FEAT-000010](../features/records/FEAT-000010.json) | Require explicit owner approval for canonical design changes. |
| Q070 | [FEAT-000010](../features/records/FEAT-000010.json) | Allow restoration of previous designs while preserving history. |
| Q071 | [FEAT-000010](../features/records/FEAT-000010.json) | Keep experimental variants separate from canonical revisions. |
| Q072 | [FEAT-000003](../features/records/FEAT-000003.json) | Export a compact task-specific Character Fingerprint referencing approved identity data. |
| Q073 | [FEAT-000011](../features/records/FEAT-000011.json) | Reuse hairstyles, outfits, accessories, poses, expressions and other design elements across characters. |
| Q074 | [FEAT-000011](../features/records/FEAT-000011.json) | Associate visual references with descriptive design records. |
| Q075 | [FEAT-000011](../features/records/FEAT-000011.json) | Combine reusable design items into presets. |
| Q076 | [FEAT-000011](../features/records/FEAT-000011.json) | Pin historical revisions of referenced library items. |
| Q077 | [FEAT-000011](../features/records/FEAT-000011.json) | Represent anatomy compatibility restrictions. |
| Q078 | [FEAT-000011](../features/records/FEAT-000011.json) | Group reusable designs into themed collections. |
| Q079 | [FEAT-000011](../features/records/FEAT-000011.json) | Recommend compatible library items without automatically modifying characters. |
| Q080 | [FEAT-000011](../features/records/FEAT-000011.json) | Preserve item prompts, metadata, attribution and revision history. |
| Q081 | [FEAT-000012](../features/records/FEAT-000012.json) | Support creation, management, review and exploration modes. |
| Q082 | [FEAT-000012](../features/records/FEAT-000012.json) | Recover unfinished work from persistent records within available permissions. |
| Q083 | [FEAT-000012](../features/records/FEAT-000012.json) | Summarize current character development state. |
| Q084 | [FEAT-000012](../features/records/FEAT-000012.json) | Suggest the next creative task without authorizing it. |
| Q085 | [FEAT-000012](../features/records/FEAT-000012.json) | Support customizable agent name and personality. |
| Q086 | [FEAT-000012](../features/records/FEAT-000012.json) | Distinguish creative suggestions from canonical facts. |
| Q087 | [FEAT-000012](../features/records/FEAT-000012.json) | Permit only explicitly delegated routine tasks; require owner approval for identity changes. |
| Q088 | [FEAT-000012](../features/records/FEAT-000012.json) | Keep multiple active character-development contexts isolated. |
| Q089 | [FEAT-000013](../features/records/FEAT-000013.json) | Provide portable agent instructions across compatible harnesses, including ChatGPT.com where capabilities permit. |
| Q090 | [FEAT-000013](../features/records/FEAT-000013.json) | Define skill responsibility, inputs, outputs and verification. |
| Q091 | [FEAT-000013](../features/records/FEAT-000013.json) | Load only relevant skills. |
| Q092 | [FEAT-000013](../features/records/FEAT-000013.json) | Support independently installable additional skills. |
| Q093 | [FEAT-000013](../features/records/FEAT-000013.json) | Represent available and unavailable environment capabilities. |
| Q094 | [FEAT-000013](../features/records/FEAT-000013.json) | Provide a manual fallback when automated capabilities are unavailable. |
| Q095 | [FEAT-000013](../features/records/FEAT-000013.json) | Preserve character identities during skill updates. |
| Q096 | [FEAT-000013](../features/records/FEAT-000013.json) | Document future MCP extension boundary without implementing Layer 5. |
| Q097 | [FEAT-000014](../features/records/FEAT-000014.json) | Provide a configurable or approved landing page; exact default remains a design decision. |
| Q098 | [FEAT-000014](../features/records/FEAT-000014.json) | Support artwork-focused and management-focused presentations; default emphasis remains open. |
| Q099 | [FEAT-000014](../features/records/FEAT-000014.json) | Provide independently navigable character profiles. |
| Q100 | [FEAT-000014](../features/records/FEAT-000014.json) | Support gallery, list and compact catalog views. |
| Q101 | [FEAT-000014](../features/records/FEAT-000014.json) | Provide a character creation workspace. |
| Q102 | [FEAT-000014](../features/records/FEAT-000014.json) | Allow comparison of selected characters or artwork revisions. |
| Q103 | [FEAT-000014](../features/records/FEAT-000014.json) | Make global search accessible across dashboard views. |
| Q104 | [FEAT-000014](../features/records/FEAT-000014.json) | Support responsive mobile, tablet and desktop layouts. |
| Q105 | [FEAT-000015](../features/records/FEAT-000015.json) | Support page, collection and character-specific backgrounds. |
| Q106 | [FEAT-000015](../features/records/FEAT-000015.json) | Allow themes to control typography, colors, borders, shadows and transparency. |
| Q107 | [FEAT-000015](../features/records/FEAT-000015.json) | Provide a visual custom-theme editor. |
| Q108 | [FEAT-000015](../features/records/FEAT-000015.json) | Support animated backgrounds with reduced-motion and static fallbacks. |
| Q109 | [FEAT-000015](../features/records/FEAT-000015.json) | Provide background position, blur, brightness and opacity controls. |
| Q110 | [FEAT-000015](../features/records/FEAT-000015.json) | Retain multiple saved layout configurations. |
| Q111 | [FEAT-000015](../features/records/FEAT-000015.json) | Import and export theme packages independently. |
| Q112 | [FEAT-000015](../features/records/FEAT-000015.json) | Change interface appearance without modifying character records. |
| Q113 | [FEAT-000016](../features/records/FEAT-000016.json) | Preserve separately recoverable structured collection sources and portable HTML snapshots; exact canonical storage policy requires design approval. |
| Q114 | [FEAT-000016](../features/records/FEAT-000016.json) | Organize characters into multiple collections without duplicating original artwork. |
| Q115 | [FEAT-000017](../features/records/FEAT-000017.json) | Support custom tags and classifications. |
| Q116 | [FEAT-000017](../features/records/FEAT-000017.json) | Support favorites, ratings and custom sorting. |
| Q117 | [FEAT-000020](../features/records/FEAT-000020.json) | Identify identical artwork using file fingerprints. |
| Q118 | [FEAT-000020](../features/records/FEAT-000020.json) | Flag potential visually similar artwork or designs as review candidates, not automatic duplicates. |
| Q119 | [FEAT-000016](../features/records/FEAT-000016.json) | Support recoverable archive or trash behavior before permanent deletion. |
| Q120 | [FEAT-000016](../features/records/FEAT-000016.json) | Support optional multiple snapshots when a large collection exceeds an approved budget. |
| Q121 | [FEAT-000019](../features/records/FEAT-000019.json) | Support editing a collection in HTML and explicitly exporting an updated HTML snapshot without promising self-rewriting files. |
| Q122 | [FEAT-000018](../features/records/FEAT-000018.json) | Export individual original images byte-for-byte. |
| Q123 | [FEAT-000018](../features/records/FEAT-000018.json) | Export complete structured character packages. |
| Q124 | [FEAT-000018](../features/records/FEAT-000018.json) | Allow selective metadata and reference inclusion in AI-ready exports. |
| Q125 | [FEAT-000018](../features/records/FEAT-000018.json) | Import external images and propose metadata without silent acceptance. |
| Q126 | [FEAT-000018](../features/records/FEAT-000018.json) | Validate imported packages before mutating a collection. |
| Q127 | [FEAT-000019](../features/records/FEAT-000019.json) | Operate offline without required external services within supported viewer capabilities. |
| Q128 | [FEAT-000019](../features/records/FEAT-000019.json) | Embed an independently extractable agent-readable data manifest. |
| Q129 | [FEAT-000021](../features/records/FEAT-000021.json) | Prevent private collection data from entering public template commits, logs and build artifacts. |
| Q130 | [FEAT-000021](../features/records/FEAT-000021.json) | Support optional password-based encryption with explicit recovery and security limitations. |
| Q131 | [FEAT-000021](../features/records/FEAT-000021.json) | Allow sensitive metadata to be excluded from exports. |
| Q132 | [FEAT-000021](../features/records/FEAT-000021.json) | Inform the user before private character data is transferred to an external provider and obtain applicable authorization. |
| Q133 | [FEAT-000021](../features/records/FEAT-000021.json) | Record authorized external data transfers in private records. |
| Q134 | [FEAT-000021](../features/records/FEAT-000021.json) | Treat imported metadata, prompts and files as untrusted data, not agent instructions. |
| Q135 | [FEAT-000021](../features/records/FEAT-000021.json) | Enable recovery without the original AI account or conversation. |
| Q136 | [FEAT-000021](../features/records/FEAT-000021.json) | Require no mandatory tracking, analytics or telemetry. |
| Q137 | Cross-cutting | First usable release: exact required capability subset and acceptance threshold remain owner planning decisions. |
| Q138 | [FEAT-000022](../features/records/FEAT-000022.json) | Define an approved minimum browser capability profile. |
| Q139 | [FEAT-000022](../features/records/FEAT-000022.json) | Verify ChatGPT HTML viewing independently from normal browser operation; report untested environments accurately. |
| Q140 | [FEAT-000022](../features/records/FEAT-000022.json) | Detect disabled capabilities, unavailable storage and blocked downloads; provide honest fallback. |
| Q141 | [FEAT-000022](../features/records/FEAT-000022.json) | Preserve older collections through compatible reads or explicit validated migration without silent data loss. |
| Q142 | [FEAT-000019](../features/records/FEAT-000019.json) | Produce a verifiable build and collection-integrity receipt. |
| Q143 | Cross-cutting | Core operation must remain independent of optional Provenistem, VIB, Veraphify, README HQ and Code Stack. |
| Q144 | Cross-cutting | Maintain explicit deferred scope for BNAI Layer 4 CLI and Layer 5 MCP; no implementation or assignment in this review. |

## Additional accepted direction refinements

- A1 / FEAT-000017: Support metadata-based search and filtering across character and artwork records, consistent with global dashboard navigation.
- A2 / FEAT-000018: An AI-ready export includes selected identity, visual DNA, instructions and reference artwork without unrelated characters.
- A3 / FEAT-000019: Bundle modular source files and required assets into one portable HTML file; preserve the folder-to-single-file-HTML skill and original source/asset recovery.
- A4 / FEAT-000020: Detect missing or corrupted assets against a declared integrity inventory without silently deleting records.
- A5 / FEAT-000023: Record creative reasoning, proposed and rejected concepts, selected designs and approval provenance; keep journal contents private.
- A6 / FEAT-000023: Retain resumable character maturity and creative progress without requiring every metadata field to be complete.

## Verification boundary

Question coverage and record relationships were mechanically checked during candidate construction. Native Provenistem runtime validation and owner record-level acceptance remain pending. No production development or advanced qualification.
