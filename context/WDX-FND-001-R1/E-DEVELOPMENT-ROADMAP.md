# E — Dependency-ordered development roadmap toward v0.0.3 (WDX-FND-E R1)

Planning only. Twelve proposed sequential work packages; displayed versions are forecasts compatible with VIB baseline lines, not allocated issue versions or release authorization. Installed VIB source 97f11b9c79670a421815bda7c2d60aac407b6be2, baseline v0.0.0 target v0.0.1, empty ledger and idle handoff verified. VIB native allocation remains authoritative and immutable once assigned; re-read actual state before each authorized claim. Transition line or release requires owner authorization; never invent VIB mapping, change manifest or skip evidence. If version/issue assignments differ, rebind roadmap labels without silently altering criteria. Scope allocation below names original requirements, not replacement criteria.

## Milestones

| WP | Forecast issue-version | Deliverable | Prerequisite | Work and intended evidence |
| --- | --- | --- | --- | --- |
| W01 | v0.0.0.1 | Foundation and BNAI entry | — | AGENTS/README/standard/workflow/lifecycle/gate, manifest and private boundary, primary discovery stub, synthetic verification harness; no private fixture, correct target/authority, scope and role gates; no peer requirement |
| W02 | v0.0.0.2 | UCMS v1.0 core and registration | W01 | common schema, 18 types, field registry, typed records, structural/semantic validation and original/imported draft registration; malformed/unknown/duplicate refs, initial draft, imported vs interpretation, completeness profile |
| W03 | v0.0.0.3 | Persistent collection, history and assets | W02 | manifest, revision graph, staged transaction and asset integrity, archive/recovery foundations; exact bytes, conflict/no partial mutation, restore as new revision, backup without chat |
| W04 | v0.0.0.4 | DNA, reference and reusable design intelligence | W03 | DNA, locks, fingerprints, reference roles, worlds/relationships, reusable design/preset, comparisons; locked/conditional conflict, pinned refs, comparison uncertainty, world links, historic design reuse |
| W05 | v0.0.1.1 | Creative workflow and provider independence | W04 | guided intake, proposals, recipe/attempt data, host generation discovery/manual fallback, journal/maturity; tool missing/manual route; unknown parameters; staged drafts, journal, external transfer guard |
| W06 | v0.0.1.2 | Complete agent contract and portable skill integration | W05 | all non-dashboard skills integrated as applicable, session recovery, context isolation, owner delegation and capability records; fresh recovery via current state, stale/denied/wrong target, independent skill install/updates; host limitations |
| W07 | v0.0.1.3 | Private import/export and selective AI packages | W06 | typed package/manifest, dependency closure, identity/artwork/full/AI-ready exports, validated imports; byte equality, selective closure, transfer consent log, invalid import no writes |
| W08 | v0.0.1.4 | Collection navigation and dashboard data views | W07 | global search/filter, responsive 12 views, galleries, profiles, comparison and creation workspace; custom tags/favorites; keyboard/mobile layout, search and view correctness, no private content in public tests |
| W09 | v0.0.2.1 | Portable single-file HTML and visual customization | W08 | theme/background editor, animation fallback, layout/theme import/export, HTML build and offline editing; offline exact artifact, no runtime network, theme isolation, source/asset hashes, deterministic build |
| W10 | v0.0.2.2 | Viewer compatibility and large collection portability | W09 | minimum browser profile, bounded multiple snapshots, compatibility detection, staged schema migration; test ordinary browsers independently from ChatGPT viewer; unsupported APIs honest fallback, migration preservation |
| W11 | v0.0.2.3 | Optional encryption and security hardening | W10 | reviewed authenticated encrypted package, secure-context detection, privacy negative tests, independent recovery; wrong password, tamper, resource abuse, unsupported crypto, no plaintext fallback; preserve original archive |
| W12 | v0.0.2.4 | v0.0.3 readiness candidate | W11 | complete integrated synthetic regression and traceability, evidence, documentation and readiness review; all in-scope criteria reconciled; exact candidate, owner separate integration/release approval |

v0.0.1 milestone after W04: foundation, data, storage, identity and visual intelligence; not all product requirements satisfied, no public release presumed. v0.0.2 milestone after W08: usable structured creative and collection workflows with dashboard views; no release presumed. v0.0.2.4 is planned final readiness checkpoint before v0.0.3, not automatic end if defects or unmet requirements remain; extra checkpoints only by bounded owner-approved amendment. v0.0.3 release requires distinct owner decision, complete validated applicable criteria and exact integrated evidence. Version numbering and line transitions subject to installed VIB lifecycle capabilities; no direct version writes.

## Primary traceability matrix

All 141 Q-coded feature criteria plus six A-coded refinements, and three cross-cutting dispositions Q137/Q143/Q144, exactly one primary planned checkpoint. A dependency may be needed earlier or reverified later; no criterion is declared complete just because its checkpoint is named. W01 establishes agent contract structure; full agent behavior primary W06. W01 establishes privacy and standalone invariants and every later WP regresses them. W05 external generation must already enforce transfer approval even though full transfer/export management primary W07. W02 reserves all 18 record shapes, semantic behavior lands at owning WP. W08 dashboard core prior to bundling W09; no unsupported browser claim. W11 encryption remains required, not removed from readiness. The source wording is reproduced verbatim below.

| Criterion | Canonical owner | Primary checkpoint | Frozen wording |
| --- | --- | --- | --- |
| Q001 | FEAT-000001 | W02 | Assign a permanent non-recycled identity throughout a character lifecycle. |
| Q002 | FEAT-000001 | W02 | Retain multiple names, aliases and nicknames. |
| Q003 | FEAT-000001 | W02 | Represent explicit adult age and fictional species; keep unknowns distinct. |
| Q004 | FEAT-000001 | W02 | Represent alternate-universe identity relationships without silently merging identities; identity policy remains a design choice. |
| Q005 | FEAT-000001 | W02 | Support identifying symbols, signatures or emblems. |
| Q006 | FEAT-000001 | W02 | Allow an identity to exist before visual design is complete. |
| Q007 | FEAT-000001 | W02 | Represent major fictional lifetime changes without erasing prior states. |
| Q008 | FEAT-000001 | W02 | Flag potential duplicate identities before registration; do not automatically merge. |
| Q009 | FEAT-000002 | W05 | Support guided brainstorming and direct creative instructions. |
| Q010 | FEAT-000002 | W05 | Allow multiple concept proposals before artwork generation. |
| Q011 | FEAT-000002 | W05 | Support workflows suited to different character types. |
| Q012 | FEAT-000002 | W05 | Resume unfinished creative sessions from retained state. |
| Q013 | FEAT-000002 | W05 | Offer creative improvement suggestions without treating them as facts. |
| Q014 | FEAT-000002 | W05 | Offer optional randomized creative suggestions. |
| Q015 | FEAT-000002 | W05 | Accept descriptions, images, mood boards or specifications as creative input. |
| Q016 | FEAT-000002 | W05 | Flag contradictory design requirements before generation. |
| Q017 | FEAT-000003 | W04 | Preserve detailed canonical physical descriptions; exact required granularity remains a metadata-design decision. |
| Q018 | FEAT-000003 | W04 | Support descriptive and numerical physical measurements. |
| Q019 | FEAT-000003 | W04 | Represent facial and body anatomy separately. |
| Q020 | FEAT-000003 | W04 | Represent color names, HEX values and reference swatches. |
| Q021 | FEAT-000003 | W04 | Distinguish essential and optional visual characteristics. |
| Q022 | FEAT-000003 | W04 | Support conditional attribute restrictions for particular outfits or styles. |
| Q023 | FEAT-000003 | W04 | Represent prohibited design characteristics and report conflicts. |
| Q024 | FEAT-000003 | W04 | Accommodate realistic, stylized, anime and nonhuman anatomy within the standard. |
| Q025 | FEAT-000004 | W02 | Define and validate registration-required metadata; exact mandatory field set requires separate approval. |
| Q026 | FEAT-000004 | W02 | Distinguish confirmed, proposed, unknown and not-applicable fields. |
| Q027 | FEAT-000004 | W02 | Support custom user-defined fields without corrupting standard fields. |
| Q028 | FEAT-000004 | W02 | Maintain artwork metadata independently of character metadata. |
| Q029 | FEAT-000004 | W02 | Associate metadata with supporting references or evidence. |
| Q030 | FEAT-000004 | W02 | Support units of measure and multilingual metadata. |
| Q031 | FEAT-000004 | W02 | Suggest missing values without automatically accepting them. |
| Q032 | FEAT-000004 | W02 | Expose measurable metadata completeness with a documented denominator. |
| Q033 | FEAT-000005 | W02 | Distinguish original characters, imported fictional characters and derivative interpretations. |
| Q034 | FEAT-000005 | W02 | Retain source universe and original character identity. |
| Q035 | FEAT-000005 | W02 | Keep official canon distinct from owner interpretations. |
| Q036 | FEAT-000005 | W02 | Represent multiple official adaptations and designs. |
| Q037 | FEAT-000005 | W02 | Research canonical details from authorized sources when requested, preserving uncertainty and source references. |
| Q038 | FEAT-000005 | W02 | Record attribution, provenance and known intellectual-property information without asserting rights not verified. |
| Q039 | FEAT-000005 | W02 | Keep interpretation-specific design histories. |
| Q040 | FEAT-000005 | W02 | Support crossover relationships without rewriting original canon. |
| Q041 | FEAT-000006 | W04 | Support independent reusable world records associated with multiple characters. |
| Q042 | FEAT-000006 | W04 | Preserve personality, motivations and values. |
| Q043 | FEAT-000006 | W04 | Represent biographies and chronological life events. |
| Q044 | FEAT-000006 | W04 | Represent relationships among registered fictional characters. |
| Q045 | FEAT-000006 | W04 | Represent powers, skills, weaknesses and limitations. |
| Q046 | FEAT-000006 | W04 | Represent factions, locations, cultures and fictional history. |
| Q047 | FEAT-000006 | W04 | Preserve dialogue and speech patterns. |
| Q048 | FEAT-000006 | W04 | Keep alternative or conflicting storylines distinct from established canon. |
| Q049 | FEAT-000007 | W05 | Discover image-generation capabilities available and authorized in the current environment. |
| Q050 | FEAT-000007 | W05 | Adapt instructions to the selected model without inventing supported parameters. |
| Q051 | FEAT-000007 | W05 | Record available model parameters, seeds and reference inputs, marking missing data unknown. |
| Q052 | FEAT-000007 | W05 | Report unavailable capabilities and limitations. |
| Q053 | FEAT-000007 | W05 | Request permission before switching to an external provider. |
| Q054 | FEAT-000007 | W05 | Support multiple generation candidates when authorized. |
| Q055 | FEAT-000023 | W05 | Preserve unsuccessful generation attempts and lessons learned when requested. |
| Q056 | FEAT-000007 | W05 | Allow preferred generators without mandatory provider dependence. |
| Q057 | FEAT-000008 | W04 | Support an owner-approved primary master reference. |
| Q058 | FEAT-000008 | W04 | Guide front, side and rear reference-sheet development. |
| Q059 | FEAT-000008 | W04 | Maintain facial close-ups and expression sheets independently. |
| Q060 | FEAT-000008 | W04 | Support approved references for different artistic styles. |
| Q061 | FEAT-000008 | W04 | Distinguish reference authority levels and preserve approval provenance. |
| Q062 | FEAT-000009 | W03 | Retain original-resolution artwork separately from derivatives and thumbnails. |
| Q063 | FEAT-000009 | W03 | Classify artwork by usage such as portrait, concept, outfit or action. |
| Q064 | FEAT-000009 | W03 | Support retention of rejected artwork in a separate category rather than automatic deletion. |
| Q065 | FEAT-000010 | W04 | Review new generations against locked visual attributes. |
| Q066 | FEAT-000010 | W04 | Distinguish observed matches, suspected differences and uncertain assessments. |
| Q067 | FEAT-000010 | W04 | Support side-by-side artwork comparison. |
| Q068 | FEAT-000010 | W04 | Show metadata and appearance changes between selected revisions. |
| Q069 | FEAT-000010 | W03 | Require explicit owner approval for canonical design changes. |
| Q070 | FEAT-000010 | W03 | Allow restoration of previous designs while preserving history. |
| Q071 | FEAT-000010 | W03 | Keep experimental variants separate from canonical revisions. |
| Q072 | FEAT-000003 | W04 | Export a compact task-specific Character Fingerprint referencing approved identity data. |
| Q073 | FEAT-000011 | W04 | Reuse hairstyles, outfits, accessories, poses, expressions and other design elements across characters. |
| Q074 | FEAT-000011 | W04 | Associate visual references with descriptive design records. |
| Q075 | FEAT-000011 | W04 | Combine reusable design items into presets. |
| Q076 | FEAT-000011 | W04 | Pin historical revisions of referenced library items. |
| Q077 | FEAT-000011 | W04 | Represent anatomy compatibility restrictions. |
| Q078 | FEAT-000011 | W04 | Group reusable designs into themed collections. |
| Q079 | FEAT-000011 | W04 | Recommend compatible library items without automatically modifying characters. |
| Q080 | FEAT-000011 | W04 | Preserve item prompts, metadata, attribution and revision history. |
| Q081 | FEAT-000012 | W06 | Support creation, management, review and exploration modes. |
| Q082 | FEAT-000012 | W06 | Recover unfinished work from persistent records within available permissions. |
| Q083 | FEAT-000012 | W06 | Summarize current character development state. |
| Q084 | FEAT-000012 | W06 | Suggest the next creative task without authorizing it. |
| Q085 | FEAT-000012 | W06 | Support customizable agent name and personality. |
| Q086 | FEAT-000012 | W06 | Distinguish creative suggestions from canonical facts. |
| Q087 | FEAT-000012 | W06 | Permit only explicitly delegated routine tasks; require owner approval for identity changes. |
| Q088 | FEAT-000012 | W06 | Keep multiple active character-development contexts isolated. |
| Q089 | FEAT-000013 | W06 | Provide portable agent instructions across compatible harnesses, including ChatGPT.com where capabilities permit. |
| Q090 | FEAT-000013 | W06 | Define skill responsibility, inputs, outputs and verification. |
| Q091 | FEAT-000013 | W06 | Load only relevant skills. |
| Q092 | FEAT-000013 | W06 | Support independently installable additional skills. |
| Q093 | FEAT-000013 | W06 | Represent available and unavailable environment capabilities. |
| Q094 | FEAT-000013 | W06 | Provide a manual fallback when automated capabilities are unavailable. |
| Q095 | FEAT-000013 | W06 | Preserve character identities during skill updates. |
| Q096 | FEAT-000013 | W06 | Document future MCP extension boundary without implementing Layer 5. |
| Q097 | FEAT-000014 | W08 | Provide a configurable or approved landing page; exact default remains a design decision. |
| Q098 | FEAT-000014 | W08 | Support artwork-focused and management-focused presentations; default emphasis remains open. |
| Q099 | FEAT-000014 | W08 | Provide independently navigable character profiles. |
| Q100 | FEAT-000014 | W08 | Support gallery, list and compact catalog views. |
| Q101 | FEAT-000014 | W08 | Provide a character creation workspace. |
| Q102 | FEAT-000014 | W08 | Allow comparison of selected characters or artwork revisions. |
| Q103 | FEAT-000014 | W08 | Make global search accessible across dashboard views. |
| Q104 | FEAT-000014 | W08 | Support responsive mobile, tablet and desktop layouts. |
| Q105 | FEAT-000015 | W09 | Support page, collection and character-specific backgrounds. |
| Q106 | FEAT-000015 | W09 | Allow themes to control typography, colors, borders, shadows and transparency. |
| Q107 | FEAT-000015 | W09 | Provide a visual custom-theme editor. |
| Q108 | FEAT-000015 | W09 | Support animated backgrounds with reduced-motion and static fallbacks. |
| Q109 | FEAT-000015 | W09 | Provide background position, blur, brightness and opacity controls. |
| Q110 | FEAT-000015 | W09 | Retain multiple saved layout configurations. |
| Q111 | FEAT-000015 | W09 | Import and export theme packages independently. |
| Q112 | FEAT-000015 | W09 | Change interface appearance without modifying character records. |
| Q113 | FEAT-000016 | W03 | Preserve separately recoverable structured collection sources and portable HTML snapshots; exact canonical storage policy requires design approval. |
| Q114 | FEAT-000016 | W03 | Organize characters into multiple collections without duplicating original artwork. |
| Q115 | FEAT-000017 | W08 | Support custom tags and classifications. |
| Q116 | FEAT-000017 | W08 | Support favorites, ratings and custom sorting. |
| Q117 | FEAT-000020 | W03 | Identify identical artwork using file fingerprints. |
| Q118 | FEAT-000020 | W03 | Flag potential visually similar artwork or designs as review candidates, not automatic duplicates. |
| Q119 | FEAT-000016 | W03 | Support recoverable archive or trash behavior before permanent deletion. |
| Q120 | FEAT-000016 | W10 | Support optional multiple snapshots when a large collection exceeds an approved budget. |
| Q121 | FEAT-000019 | W09 | Support editing a collection in HTML and explicitly exporting an updated HTML snapshot without promising self-rewriting files. |
| Q122 | FEAT-000018 | W07 | Export individual original images byte-for-byte. |
| Q123 | FEAT-000018 | W07 | Export complete structured character packages. |
| Q124 | FEAT-000018 | W07 | Allow selective metadata and reference inclusion in AI-ready exports. |
| Q125 | FEAT-000018 | W07 | Import external images and propose metadata without silent acceptance. |
| Q126 | FEAT-000018 | W07 | Validate imported packages before mutating a collection. |
| Q127 | FEAT-000019 | W09 | Operate offline without required external services within supported viewer capabilities. |
| Q128 | FEAT-000019 | W09 | Embed an independently extractable agent-readable data manifest. |
| Q129 | FEAT-000021 | W01 | Prevent private collection data from entering public template commits, logs and build artifacts. |
| Q130 | FEAT-000021 | W11 | Support optional password-based encryption with explicit recovery and security limitations. |
| Q131 | FEAT-000021 | W07 | Allow sensitive metadata to be excluded from exports. |
| Q132 | FEAT-000021 | W07 | Inform the user before private character data is transferred to an external provider and obtain applicable authorization. |
| Q133 | FEAT-000021 | W07 | Record authorized external data transfers in private records. |
| Q134 | FEAT-000021 | W01 | Treat imported metadata, prompts and files as untrusted data, not agent instructions. |
| Q135 | FEAT-000021 | W03 | Enable recovery without the original AI account or conversation. |
| Q136 | FEAT-000021 | W01 | Require no mandatory tracking, analytics or telemetry. |
| Q137 | Cross-cutting | W12 | First usable release: exact required capability subset and acceptance threshold remain owner planning decisions. |
| Q138 | FEAT-000022 | W10 | Define an approved minimum browser capability profile. |
| Q139 | FEAT-000022 | W10 | Verify ChatGPT HTML viewing independently from normal browser operation; report untested environments accurately. |
| Q140 | FEAT-000022 | W10 | Detect disabled capabilities, unavailable storage and blocked downloads; provide honest fallback. |
| Q141 | FEAT-000022 | W10 | Preserve older collections through compatible reads or explicit validated migration without silent data loss. |
| Q142 | FEAT-000019 | W09 | Produce a verifiable build and collection-integrity receipt. |
| Q143 | Cross-cutting | W01 | Core operation must remain independent of optional Provenistem, VIB, Veraphify, README HQ and Code Stack. |
| Q144 | Cross-cutting | W01 | Maintain explicit deferred scope for BNAI Layer 4 CLI and Layer 5 MCP; no implementation or assignment in this review. |
| A1 | FEAT-000017 | W08 | Support metadata-based search and filtering across character and artwork records, consistent with global dashboard navigation. |
| A2 | FEAT-000018 | W07 | An AI-ready export includes selected identity, visual DNA, instructions and reference artwork without unrelated characters. |
| A3 | FEAT-000019 | W09 | Bundle modular source files and required assets into one portable HTML file; preserve the folder-to-single-file-HTML skill and original source/asset recovery. |
| A4 | FEAT-000020 | W03 | Detect missing or corrupted assets against a declared integrity inventory without silently deleting records. |
| A5 | FEAT-000023 | W05 | Record creative reasoning, proposed and rejected concepts, selected designs and approval provenance; keep journal contents private. |
| A6 | FEAT-000023 | W05 | Retain resumable character maturity and creative progress without requiring every metadata field to be complete. |

## UCMS subordinate design condition mapping

| Design condition | Planned checkpoint(s) |
| --- | --- |
| UC-01 | W02 |
| UC-02 | W02,W03,W07 |
| UC-03 | W02,W04,W05 |
| UC-04 | W02 |
| UC-05 | W02 |
| UC-06 | W04 |
| UC-07 | W03,W04 |
| UC-08 | W03,W07,W10 |
| UC-09 | W04 |
| UC-10 | W03,W07 |
| UC-11 | W05 |
| UC-12 | W04 |
| UC-13 | W04 |
| UC-14 | W02,W04 |
| UC-15 | W02,W07,W10 |
| UC-16 | W02,W03,W07 |
| UC-17 | W10 |
| UC-18 | W01,W07,W09 |
| UC-19 | W07 |
| UC-20 | W01,W06,W09,W10 |

## Implementation gate contract (not executed)

For each WP, Head reviews exact scope, immutable criterion wording, baseline, file envelope, dependencies, accepted design decisions and regression obligations. Obtain explicit owner authorization, create genuine issue and native VIB claim only then. Worker writes only authorized work branch (no main), test-first positive/negative synthetic fixtures, bounded corrections. Validate ordinary Ubuntu and Windows public-hosted Actions; pin exact candidate/proposed integration SHA, actual checkout, run attempt, job/step mapping, report hashes; retain actual logs and artifacts through Veraphify if authorized. Internal Auditor same agent reads evidence, checks privacy, regressions, limits and correctness; external CodeRabbit where available and applicable, no invented approval. Head returns exact accepted candidate for separate owner merge authorization. Standard VIB metadata check yields review_required, not merge enforcement. After authorized integration verify actual production and post-merge evidence, snapshot and issue closure separately; reconcile Provenistem and Veraphify only with explicit authority. No scheduled task activation or advanced qualification. W12 requires all 147 criteria plus three dispositions and 20 UCMS design conditions reconciled; no known material unresolved failure, no false claims on unsupported environments, no 99% probability without evidence; residual limitations must be recorded and explicitly accepted. No merge/release or publication merely from roadmap.

## Remaining decisions before first implementation authorization

- Accept exact WDX-FND-001 R1 technical naming, proposed limits, topology, capabilities and roadmap; finalize bounded W01 plan including license/notice, first checkpoint criteria and allowed paths. Agree first usable-release scope and minimum acceptance policy before authorizing W01; W12 is the final evidence/readiness gate, not first definition of that target (Q137).
- Subsequent checkpoints choose exact field leaf schema/profile, validator and version locks, migration algorithms, manifest transaction/decision binding rules; W02 schema review required before code. Bundler selection conditional, exact browser capability profile measured W10. Encryption KDF/format parameters reviewed W11. No fake dependencies or inferred host behavior.
- Ordinary verification only; no real private data in public CI. Preserve no mandatory CLI/MCP, no paid runner, no multi-agent. Schedule HQ stays inactive.
