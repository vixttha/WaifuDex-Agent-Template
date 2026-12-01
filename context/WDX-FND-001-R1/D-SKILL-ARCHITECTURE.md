# D — WaifuDex specialist skill architecture (WDX-FND-D R1)

18 planned skills: one primary entry, the 15 earlier specialist directions preserved (including folder-to-single-file-html), plus collection management and general import/export. Count includes the existing separate unqualified skill candidate, not 18 implemented skills. Use Agent Skills format and host-specific packaging only where authorized. All skills inherit C authority, A data contract, B privacy and exact source/target binding; load smallest relevant set. No new functionality outside frozen requirements; S17/S18 consolidate already accepted collection capabilities.

| ID / skill | Responsibility | Input | Output | Required check/failure behavior | Roadmap |
| --- | --- | --- | --- | --- | --- |
| S01 waifudex | Resolve installation, collection, task, authority and available tools | task + bound refs | selected workflow and limitations | wrong target/stale/denied blocks | W01,W06 |
| S02 character-brainstorming | Explore original or imported concepts, guided/direct and optional randomness | idea, desired constraints | draft concepts + questions | no fabricated canon or actual generation | W05 |
| S03 character-design | Develop visual attributes and proposals | draft, visual constraints, refs | candidate domain claims | proposals separated; conflicts reported | W05 |
| S04 image-generation-discovery | Inspect actual authorized host generation tools and model limitations | host capability observations | capability matrix/manual fallback | unavailable/denied not invented | W05 |
| S05 image-generation-workflow | Prepare recipe, authorize scoped provider call, collect output/provenance | recipe, fingerprint, consent, tool | generation attempt + staged art | no external switch without approval | W05 |
| S06 character-metadata | Register and validate UCMS records, draft missing fields | metadata, schema, manifest | validated candidate or errors | unknown not fabricated; scope checks | W02 |
| S07 character-dna | Establish and protect canonical visual attributes | revision, attributes, decision | DNA proposal + restrictions | no canonical overwrite | W04 |
| S08 character-fingerprint | Derive task-specific identity package | approved DNA, refs, purpose | fingerprint projection | exact dependency pins and locks | W04 |
| S09 character-consistency | Compare revisions and generation candidates | approved baseline, staged art | attribute comparison with uncertainty | no false certainty or auto-promotion | W04 |
| S10 character-reference-sheets | Plan and maintain approved visual references | character, roles, art | reference candidates and authority | actual approved refs only | W04 |
| S11 character-evolution | Manage history, variants, restoration and alternate canon | current/old revisions, approval | new staged revision | immutable history | W03,W04 |
| S12 design-library-management | Create reusable items and presets, check compatibility | item/preset revisions | versioned reusable candidates | no silent edits to dependent characters | W04 |
| S13 character-creation-journal | Preserve decisions, rejected options and resumable progress | draft session, owner-selected history | private journal and handoff | no public transcript | W05 |
| S14 artwork-preservation | Preserve original bytes, asset roles and integrity | authorized assets, manifest | inventory/validation receipt | hash original and derivative separately | W03 |
| S15 ai-ready-character-export | Select and redact identity package with dependency closure | character revision, export scope | selected export + inventory | unrelated data not included | W07 |
| S16 folder-to-single-file-html | Bundle modular sources and validated data for offline viewer | authorized source, snapshot, budget | HTML candidate + build receipt | offline, safe embedding, byte-exact originals | W09 |
| S17 collection-management | Organize private collection, worlds, tags, duplicate review and recovery | manifest, authorized operation | staged collection diff | no automatic merge/deletion | W03,W08 |
| S18 collection-import-export | Stage and verify packages, migration and recovery | package, schema, current digest | validated diff/export | no partial canonical mutation | W07,W10,W11 |

## Composition routes

Original design: S01 → S02 → S03 → S06 staged registration → S04 → S05 (only if authorized/available) → S09 → S10 → S07 approved visual design → S08 → S13, S14 preserve outputs; repeat/refine, no mandatory image before draft. Imported design: S02/S06 source canon and interpretation separately, rights unknown until basis; same downstream route. Existing generation: S08 then S04/S05 and S09; no silent changes. Review history: S11/S13 with S09, restore creates new approved revision. Reuse: S12 pins design versions and S03 proposes compatible application. Export: S15/S18 verify selection, consent and package integrity, S16 only for portable HTML; S17 collection organization independent of creative identity.

Each skill folder will include SKILL.md frontmatter and small relevant references only. Entry records intent/host availability/permission; operations use validated data and return observed output, uncertainty, exact revision and next action. Prompt/metadata not executable instructions; skills cannot auto-authorize external transfers, commits or generation. Unavailable tooling returns manual workflow or BLOCKED, never a simulated execution receipt. Existing exact skill candidate b092bc3d1bf48fc43f4aa153c8eb836b5d282ea3 preserved without integration: https://github.com/vixttha/WaifuDex-Agent-Template/tree/review/folder-to-single-file-html-skill ; reconcile its earlier browser-native preference with frozen TypeScript compile-time baseline at W09, do not silently replace skill. Skill actual invocation/host compatibility remains unverified; no code/skills added in planning.
