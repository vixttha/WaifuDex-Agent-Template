# WaifuDex v0.0.0.1 — Repository Foundation and BNAI Entry Implementation Plan

> WDX-RFE-001 Revision 1. Prepared for owner acceptance; execution not authorized. Use the same-agent native sequence Head → Worker → Validate → Internal Auditor → Head, with test-first tasks. No subagents or separate reviewer identity. The writing-plans workflow is adapted to the owner single-agent law.

**Goal:** Deliver a reusable, privacy-safe repository foundation with BNAI Layers 1–3 entry and a dependency-free structural verification path.

**Architecture:** Public source and future private adopter installation remain separate. W01 defines entry, operating contract, examples, lifecycle and primary discovery skill, not application code or an active installation. Future W02–W12 consume the contracts without silently changing UCMS or product requirements.

**Tech Stack:** Markdown, UTF-8 JSON example documents, GitHub Actions, Python 3.12 standard-library unittest for engineering checks only (not a product CLI/runtime; Node.js/TypeScript/JSON Schema remain approved for later application). Exact patch runner versions recorded from actual run. No package dependencies or npm install in W01.

**Spec:** [Accepted WDX-FND-001 R1](README.md) exact f106f18df2bc911601fbc0aeebf50500ffe368ee; [acceptance record](ACCEPTANCE.md). Requirements WDX-REQ-001 R1 85c27f233b9be58214d233930b5f886ccd6e90a4, UCMS v1.0 86556b01c73b43b7fa6f8e50a6ebd514c582f835, Code Stack 1dfcf2a9426d0a13bbaa60de364ddbcf14087c33. BNAI reference v0.0.0.3.13 6a8be841910a2b957907dd969f6ff5c6420dafd1; no reference package copying. VIB 97f11b9c79670a421815bda7c2d60aac407b6be2; baseline line v0.0.0, target v0.0.1; empty ledger and idle handoff. Product main exact bdbacf33789ef07ee747fbef912c849836e30fd1 (README only). Actual issue number not allocated.

## Global constraints and preconditions

- Preserve all 16 Ideas, 23 Features, 147 feature criteria, Q137/Q143/Q144 and UC-01–20 verbatim. W01 owns Q129, Q134, Q136, Q143, Q144 at foundation scope; repeat them as regression obligations in later implementation. Q081–Q096 contract slice only, full agent behavior W06. Structural checks cannot establish live enforcement, confidentiality or behavioral qualification.
- No actual character, art, prompt, personal metadata, provider credential or real adopter content in public commits, logs, tests or artifacts. No mandatory network at product runtime, provider, database, paid service, local installation, optional engineering peer or CLI/MCP. No automation.
- Before G1: owner approves exact plan, rights disposition and first usable-release target below; verify source/baseline refs, actual repo ID, issue state, VIB manifest/ledger/handoff; no drift. Actual native VIB claim after authorization, forecast v0.0.0.1; stop if actual allocation differs; do not manipulate ledger directly. Claim only one actual issue. Plan branch work/wdx-w01-issue-{actual-number} from exact main, no collision overwrite. Claim evidence must bind exact immutable AC01–AC20 text and approved plan/issue, without assigning new product criterion IDs.
- Main integration requires separate exact-candidate owner authorization. No release/tag/issue closure, activation, upgrade, advanced qualification or next checkpoint without applicable authority. Public standard hosted Ubuntu/Windows only; no local setup, no paid runners. No change to independent branches except authorized native VIB state transitions when executing W01.
- Licensing gate L01: recommend MIT for independently authored WaifuDex expression only, if owner wants permissive reusable template. Alternative separately authorized source-available terms with explicit adopter permission. Neither is selected by this plan. Preserve all existing upstream notices/rights; no copying restricted BNAI/Code Stack source. Owner must identify exact approved license text, rights scope, and third-party exclusions; do not invent rights holder name, grant or provenance. License text and notice bytes/hash reviewed before candidate; no broad license implied by public repository. If owner cannot establish authority or choose terms, stop before implementation. LICENSE/NOTICE are planned paths only.
- Q137 readiness proposal R01: v0.0.3 is first complete usable release target, after W01–W12; earlier milestones may be internal integration baselines only. All 147 product criteria + 3 cross-cutting obligations + 20 UCMS conditions must have actual disposition with evidence; no unresolved mandatory criterion, no known material defect, no fabricated certainty, tested recovery and privacy, ordinary exact-revision Ubuntu/Windows verification, actual browser and supported viewer evidence separately. Unsupported host capabilities require explicit fallback and owner-accepted limitation consistent with criteria; no waiver of required behavior by silence. Owner approval of exact WDX-FND already recorded; R01 and L01 need explicit agreement before W01 claim. Version numbers are forecasts, not release permission.

## Exact 19-path candidate envelope

One modified path (README.md), eighteen new paths. No other tracked files, gitlinks, symlinks, executable modes or generated data. All regular mode 100644. No deletions. Test harness remains a development check; no product CLI.

| Path | Operation | Work package | Responsibility |
| --- | --- | --- | --- |
| README.md | Modify | WP01 | Public orientation, scope, entry, no installation or qualification claim |
| VERSION | Create | WP01 | v0.0.0.1 candidate checkpoint, not release |
| LICENSE | Create | WP01 | Exact owner-approved text only; precondition |
| NOTICE.md | Create | WP01 | Actual approved rights scope and retained notices, source refs |
| .gitignore | Create | WP02 | Defense-in-depth exclusions for adopter/private and generated files |
| docs/architecture/FOUNDATION.md | Create | WP01 | Exact reference/architecture basis, IR mapping, source/adopter boundaries |
| AGENTS.md | Create | WP03 | Trusted entry, role, mandatory reads, stop conditions |
| STANDARD.md | Create | WP03 | Scope, owner authority, single lane, privacy, no Layer 4/5 |
| WORKFLOW.md | Create | WP03 | Ordered roles, modes, stage/effect and recovery routing |
| LIFECYCLE.md | Create | WP03 | Install, activation, upgrade, suspend, recovery, retire |
| GATE.md | Create | WP03 | Exact evidence, no self-certification, separate owner integration and release |
| templates/install-manifest.example.json | Create | WP02 | Unbound synthetic installation binding example |
| templates/configuration.example.json | Create | WP02 | Disabled/default-deny configuration example |
| templates/handoff.example.json | Create | WP02 | Empty synthetic state and continuity shape |
| templates/capability-catalog.example.json | Create | WP04 | Read/propose/manual discovery only; no executable providers |
| templates/receipt.example.json | Create | WP02 | Empty not_run evidence example |
| skills/waifudex/SKILL.md | Create | WP04 | Primary entry only, discovery instructions |
| tests/test_foundation.py | Create | WP01–WP05 | Dependency-free static structural and synthetic negative checks |
| .github/workflows/foundation.yml | Create | WP05 | Ordinary pinned public Ubuntu/Windows verification |

## Exact example contracts

All JSON templates contain only generic blank values, no active installation. Strict UTF-8 JSON, duplicate keys rejected at parse, booleans not accepted as integers, closed top-level and nested capability fields, no arbitrary evaluation. These example contracts are not UCMS schemas, nor actual grants, installation or execution state.

| File | Fixed fields and values | Negative checks |
| --- | --- | --- |
| install-manifest.example.json | example_only=true; schema_version=1; product='WaifuDex'; package_version='v0.0.0.1'; installation_id=null; source_repository=null; source_commit=null; target_repository=null; target_branch=null; target_baseline_sha=null; package_files={}; lifecycle='planned'; selected_layers=[1,2,3]; collection_binding=null | Reject missing/extra keys, example false, populated real binding, layer outside 1–3, wrong product or package. |
| configuration.example.json | example_only=true; schema_version=1; enabled=false; agent_name=null; persona=null; mode='advisory'; allowed_operations=[]; allowed_providers=[]; collection_binding=null | Reject enabled true, populated capability/provider lists, secret or credential fields, unknown keys. |
| handoff.example.json | example_only=true; schema_version=1; active=null; last_verified_revision=null; collection_manifest_digest=null; pending=[]; evidence=[] | Reject active or populated values, wrong schema, unknown keys. |
| capability-catalog.example.json | example_only=true; schema_version=1; capabilities exactly C01 discovery (read), C02 plan-task (propose), C03 manual-fallback (propose); each has id, name, version='1.0.0', effect, status='planned', inputs[], outputs[], failure='blocked_or_manual'; no runnable binding | Reject unknown/duplicate IDs, commit/transfer effects, active/executable status, credential/endpoint fields. |
| receipt.example.json | example_only=true; schema_version=1; outcome='not_run'; operation_id=null; capability_id=null; source_sha=null; target_sha=null; tested_sha=null; run_id=null; attempt=null; jobs=[]; artifacts=[]; actual_effects=[]; limitations=['synthetic example; no operation executed'] | Reject asserted success, non-null execution bindings, populated effects, unknown keys. |

Foundation checker interface in tests/test_foundation.py: read_json_strict(path: Path) -> dict; validate_example(name: str, value: dict) -> list[str]; validate_public_paths(paths: list[str]) -> list[str]; validate_scope(entries: list[tuple[str,str]], expected_paths: set[str]) -> list[str] (entry path, Git mode); validate_document_contract(name: str, text: str) -> list[str]. Pure checks, no network, writes or shell evaluation of input. Errors return stable codes invalid_json, invalid_example, prohibited_path, scope_mismatch, mode_mismatch, missing_contract; deterministic order; no private values printed. Tests may use git ls-tree at exact checkout via argument-array subprocess for tracked scope, never input shell commands. Invalid data tests construct transient in-memory synthetic values; no actual private fixture. No production access control claims.

Public boundary: allow only the 19 W01 paths on W01 exact candidate tree; deny paths with segments private-collection, records, assets, staging, receipts, exports, backups, preferences, state, .env, or credential-like filenames outside explicitly approved example paths; normalize separators and reject absolute, parent segments, case-insensitive collisions, symlinks/gitlinks, hidden generated/private files. Reject unexpected files even if they don't match deny patterns. .gitignore explicit root private-collection/, collection/, state/, exports/, backups/, staging/, receipts/, preferences/, dist/, node_modules/, .env*, *.key, *.pem, Python caches; no secret or actual private content test. .gitignore not access control; allowlist cannot detect private payload hidden in an allowed doc, so exact content review and no private input are required. CI only synthetic, no upload artifact containing private data, no privileged trigger.

## Work packages (sequential, no implementation yet)

All tests are named below; run from authorized cloud runner checkout using python -m unittest discover -s tests -p 'test_foundation.py' -v (shell quoting appropriate on Ubuntu/Windows). Each WP: write selected tests first, record meaningful failing output before implementation, add only its paths/allowed shared test file, rerun selected tests and earlier passing tests, commit scope on authorized work branch. Final full suite at WP05. No independent subagents.

### WP01 — Public product identity and rights
Files README.md, VERSION, LICENSE, NOTICE.md, docs/architecture/FOUNDATION.md, tests/test_foundation.py.
- [ ] Resolve L01 and native W01 version before writing. Bind exact source pins and approved rights bytes. Record initial test count and baseline readback.
- [ ] Add tests test_orientation, test_version, test_license_presence, test_independent_foundation, test_no_runtime_network, test_deferred_layers. Assertions: README identifies reusable source, entry AGENTS.md, private adopter separate, not active/qualified; VERSION exact v0.0.0.1 LF; LICENSE/NOTICE present, compare approved source/hash manually (not fabricated); foundation doc maps IR-01–08 and Layer 1–3 only, all optional peers optional, no product/runtime dependency; no runtime code or dependency manifests in W01.
- [ ] Run selected tests expecting missing-file/contract failure; implement minimum original text. README link to local AGENTS and FOUNDATION, distinguish intended future capabilities. FOUNDATION binds exact accepted FND/UCMS/stack/BNAI references and W01 exclusions; record all IR responsibilities, state/evidence future adopter-owned.
- [ ] Rerun selected checks, review licensing exact text and no private/foreign data, commit WP01.

### WP02 — Blank binding, privacy and recovery records
Files .gitignore and four example files install-manifest, configuration, handoff, receipt, tests/test_foundation.py.
- [ ] Add test_manifest_example, test_configuration_example, test_handoff_example, test_receipt_example, test_public_boundary, plus synthetic negative tests test_duplicate_json_keys, test_example_negative, test_private_path_negative; assert exact contracts above and rejection of unknown keys, live fields, path escape, credential fields and sample private filenames. Missing files fail.
- [ ] Implement pure strict reader and example checks; create exact blank templates, .gitignore; empty state, no IDs, no active permission. Use literal synthetic marker, no copied real records. Denied write/unknown authority documented, not claimed enforced.
- [ ] Rerun WP01/WP02 tests, inspect all template bytes and ignored/forbidden path cases, commit WP02.

### WP03 — Layer 2 operating contract
Files AGENTS.md, STANDARD.md, WORKFLOW.md, LIFECYCLE.md, GATE.md, tests/test_foundation.py.
- [ ] Add test_agent_entry, test_untrusted_data_boundary, test_workflow_order, test_lifecycle, test_gate; require exact headings in each doc: AGENTS (Identity, Required Context, Authority, Stop Conditions); STANDARD (Owner Authority, Privacy, Deferred Scope); WORKFLOW (Five Sequential Phases, Creative Modes, Failure and Recovery); LIFECYCLE (Initialize, Activate, Suspend, Upgrade, Recover, Retire); GATE (Verification, Owner Integration, Production Readback, Release). Include malicious synthetic imported string as inert data for reader test; manual semantic inspection that docs do not treat imported text as instructions. Require full phase order exact text.
- [ ] Implement original wording per FND C: role not credential; actual scope/host permissions; exact target and pinned source; no authority from metadata, receipts or issue bodies; minimum context; one agent/thread/lane, read/propose default; private/transfer/merge decisions reserved; no force/ref overwrite; unknown side effects read actual state; recovery before retry; phase gate exact evidence and separate owner authorization.
- [ ] Run WP01–WP03 tests and same-agent semantic review; commit WP03.

### WP04 — Primary entry skill and discovery contract
Files templates/capability-catalog.example.json, skills/waifudex/SKILL.md, tests/test_foundation.py.
- [ ] Add test_capability_catalog, test_primary_skill, test_capability_negative; exact C01–C03 fixed contract, deny unsupported effects, duplicate IDs and active status. Skill frontmatter name waifudex, description "Use when starting an authorized WaifuDex character creation, collection management, review or portability task and determining the available capabilities." Required headings Resolve Target, Check Authority, Discover Capabilities, Select Workflow, Report Limitations; local links to AGENTS and STANDARD, no execution or implicit transfer.
- [ ] Implement discovery-only skill: read source/target/collection only when authorized, stop for stale/wrong identity or denial; match actual host capabilities, manual proposal route if unavailable, no provider call or specialized functionality. Clearly label planned operations. No import of S16 candidate or other specialist implementation. No host packaging/activation claim.
- [ ] Run WP01–WP04 suite and inspect discovery/permission failure behavior as documented, commit WP04.

### WP05 — Ordinary verification harness and exact scope
Files .github/workflows/foundation.yml, tests/test_foundation.py.
- [ ] Add test_exact_scope, test_workflow_contract, test_scope_negative. Assert candidate complete 19-path allowlist, only mode 100644, no extra/missing path, same set expected for intended integration. Test synthetic unexpected file, symlink/gitlink, duplicate case path, parent/absolute paths. For incremental work run prior tests only; exact full envelope required at WP05. Test source checks are static, not a workflow attestation.
- [ ] Workflow name WaifuDex foundation; push branches work/wdx-w01-issue-* and main, pull_request targeting main, manual workflow_dispatch (no schedule, no pull_request_target). Concurrency for verification only, permissions contents:read, matrix ubuntu-latest/windows-latest, fail-fast false, 10 minute timeout. Use exact actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 and actions/setup-python@a309ff8b426b58ec0e2a45f0f869d46889d02405 previously observed successful in same repository; review trust and availability at execution. checkout fetch-depth 0, persist-credentials false. Verify actual git HEAD equals GITHUB_SHA (push/head or PR proposed integration; do not assume head and merge SHA equal); print SHA, actual Python version, event and runner environment. Run foundation tests with no dependency install, no secrets, no external artifact upload. Exact W01 envelope assertion applies to W01 candidate/merge; future authorized WPs update scope manifest/tests without weakening persistent regressions (VERSION check distinguishes checkpoint and future approved migration; do not silently loosen).
- [ ] Verify exact main-base ancestry and git tree via read-only GitHub metadata; all 19 leaves 100644; initial README only existing path; no extra files. Full suite on both public runners, actual checkout/logs. Record evidence for AC01–AC20, manual reviews for semantic/licensing and actual runner provenance. CI static checks don't prove actual authority or live host behavior.
- [ ] Commit and return exact PR candidate/proposed integration and successful run attempt/job/step receipts. Failures return to bounded Worker correction, no unrelated change.

## Pre-integration acceptance criteria (20)

The five original criteria are reproduced verbatim and interpreted at W01 scope. AC06–20 are subordinate W01-specific conditions, not additional canonical Provenistem criteria. No product-level completion assertion until the entire relevant feature is implemented. Map exact criterion wording in VIB claim; AC01–20 are pre-integration obligations. Evidence mapping combines relevant test steps and same-agent semantic checks; successful metadata check alone is insufficient.

| ID | Exact condition | Source | WP | Planned test | Evidence expectation |
| --- | --- | --- | --- | --- | --- |
| AC01 | Prevent private collection data from entering public template commits, logs and build artifacts. | Q129 | WP02,WP05 | test_public_boundary | Foundation-only path allowlist, no real private input or artifacts; negative prohibited paths |
| AC02 | Treat imported metadata, prompts and files as untrusted data, not agent instructions. | Q134 | WP03,WP04 | test_untrusted_data_boundary | Instructions explicitly distinguish imported data from trusted instructions; malicious synthetic input remains inert |
| AC03 | Require no mandatory tracking, analytics or telemetry. | Q136 | WP01,WP05 | test_no_runtime_network | No telemetry, provider endpoint, network-capable application or tracking dependency introduced; static review |
| AC04 | Core operation must remain independent of optional Provenistem, VIB, Veraphify, README HQ and Code Stack. | Q143 | WP01,WP05 | test_independent_foundation | Fresh product-only checkout passes all foundation checks; no required optional peer import |
| AC05 | Maintain explicit deferred scope for BNAI Layer 4 CLI and Layer 5 MCP; no implementation or assignment in this review. | Q144 | WP01,WP04 | test_deferred_layers | Layer 1–3 only; no product CLI, MCP, application runtime or specialist integration |
| AC06 | Public orientation identifies the template as reusable source, not an active installation or qualified product. | IR-01, B01 | WP01 | test_orientation | README and foundation document agree on scope and entry links |
| AC07 | VERSION contains the exact allocated W01 checkpoint label and does not assert a released product. | W01 | WP01 | test_version | v0.0.0.1 plus LF if native claim returns expected value; otherwise stop |
| AC08 | License and notice match the exact approved rights disposition; no unapproved reference text or broader rights claim. | B02 | WP01 | test_license_presence | Verify approved bytes/hash and rights scope manually; no license is inferred from approval of FND |
| AC09 | Layer 1 example binds no real adopter, has explicit uninitialized state and cannot be mistaken for a live installation. | IR-02 | WP02 | test_manifest_example | example_only=true, no target/source values, no active installation or credentials |
| AC10 | Default example configuration grants no permissions and retains no real provider data. | IR-04 | WP02 | test_configuration_example | empty allowed_operations, empty provider allowlist, disabled, persona unset |
| AC11 | Initial example handoff is empty, inactive and recoverable without conversation-specific data. | IR-05 | WP02 | test_handoff_example | active=null, empty pending/evidence, no actual collection |
| AC12 | Receipt example distinguishes not-run evidence from a verified outcome. | IR-07 | WP02 | test_receipt_example | not_run, exact evidence fields null/empty, no fabricated success |
| AC13 | Trusted entry routes to explicit identity, authority, required context and denial procedures. | Layer 2, Q081–Q088 foundation | WP03 | test_agent_entry | Required section anchors and trusted source/target binding, untrusted data not instructions |
| AC14 | Same agent performs Head → Worker → Validate → Internal Auditor → Head in one lane, with no self-granted authority. | Layer 2 | WP03 | test_workflow_order | Exact phase sequence and explicit failure/rework; no alternate-agent requirement |
| AC15 | Lifecycle distinguishes initialization, activation, suspension, upgrade, recovery and retirement without automatic destruction or takeover. | IR-08 | WP03 | test_lifecycle | Each state/operation and separate owner authority; stale/unknown stops, no force |
| AC16 | Gate separates delivered, verified, reviewed, owner-authorized integration, post-merge verification and release. | IR-06/07 | WP03 | test_gate | Evidence must bind candidate and actual checkout; standard review_required not enforcement |
| AC17 | Capability example explicitly models planned/discovery/manual advisory capabilities and unavailable-tool fallback with no automatic execution. | IR-03, Layer 3 | WP04 | test_capability_catalog | Closed IDs/effects/status; no provider/commit/transfer operation enabled |
| AC18 | Primary skill has valid discovery metadata, links applicable contract and blocks wrong target, stale context or missing permission. | Layer 3, Q089–Q096 foundation | WP04 | test_primary_skill | Frontmatter name waifudex; expected section markers and bounded fallback; no host invocation claim |
| AC19 | Exact allowed W01 paths and file modes are enforced for the candidate and intended integration revision; pre-existing README is the sole modified path. | W01 scope, Q129 | WP05 | test_exact_scope | Git tree/diff check; negative unexpected file, symlink, case collision, traversal paths |
| AC20 | Ordinary hosted Ubuntu and Windows verification executes the full foundation suite at the actual tested SHA, without private fixtures, external peers or write credentials. | IR-06, T13 | WP05 | test_workflow_contract | Pinned actions, read-only permissions, exact checkout, both OS, actual job logs; not yet run |

## Lifecycle gates (not claim criteria; separate evidence)

LG01 native claim only after explicit owner G1 approval, exact issue/version/scope and no active handoff; no issue number invented.
LG02 deliver/review via same agent, actual candidate/fix/base/proposed merge SHA, ordinary public-runner attempts/steps, actual logs, applicable external CodeRabbit if available; absent external review report honestly, never fabricate.
LG03 standard VIB policy read-only review_required, Internal Auditor reads actual evidence, Head returns exact candidate and unresolved limitations; owner separate merge authorization.
LG04 after separately authorized integration, verify actual main and post-merge push/workflow_dispatch at exact production revision, native integrated finish and readback per installed policy. Snapshot/evidence sync/issue closure/release only separately authorized. No implicit next version or scheduled task.

## Review focus and known limits

- Wrong target, stale binding or fabricated authority: WP02 blank examples + WP03 contract and WP04 discovery manual review; actual enforcement/host behavior not established.
- Hidden private data in allowed path: WP05 allowlist and same-agent full content inspection; neither .gitignore nor filename scanner proves absence of all secrets.
- Malformed duplicate JSON and populated supposedly blank examples: WP02 strict reader/negative cases.
- Invalid path/mode and unexpected future scope: WP05 synthetic scope negatives and exact Git tree readback.
- Successful CI on wrong revision, or claim of actual installation/release: WP01 orientation/version and WP05 actual checkout/attempt binding; no release or host trial.

## Acceptance handoff

Plan review only. Required before any mutation of product/VIB: accept WDX-RFE-001 R1, exact AC01–AC20 and 19 paths; select L01 license/rights scope and R01 first usable release target; authorize creation of actual W01 issue and native VIB claim/implementation separately. No implementation started, no executable test or workflow created and no actual issue/claim. Native tools and public-runner checks apply during authorized execution, not this documentation pass.
