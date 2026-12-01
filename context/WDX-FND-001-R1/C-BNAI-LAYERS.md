# C — BNAI Layers 1–3 architecture (WDX-FND-C R1)

Read reference v0.0.0.3.13, exact 6a8be841910a2b957907dd969f6ff5c6420dafd1: https://github.com/vixttha/BNAI-Branch-native-agent-infrastructure/tree/6a8be841910a2b957907dd969f6ff5c6420dafd1. Apply architectural ideas in original adopter documentation, do not copy restricted reference package or claim installation/conformance. Only Layers 1–3; dashboard is user-facing product, not Layer 4/5. No extra coordinator, paid runner, required provider, multi-agent or automatic activation.

## Layer 1 — persistent installation responsibilities

| BNAI responsibility | Proposed WaifuDex artifact and behavior |
| --- | --- |
| IR-01 discovery | README.md on private dedicated WaifuDex branch with product purpose, AGENTS entry, state paths and scope |
| IR-02 identity | install-manifest.json binds installation UUID, product/version/source SHA, target repo/ref/baseline, package inventory/digests, schema/capability version; no credential |
| IR-03 capability | versioned capability catalog, reviewed reusable procedures and schemas, typed outcomes, availability and effects |
| IR-04 configuration | private configuration with owner-selected persona, preferences, allowed operations, provider policy and scope refs; no tokens |
| IR-05 state | state/handoff.json and private manifest binding, exact last approved source/head, pending draft/proposal and receipts; recover independently of chat |
| IR-06 verification | synthetic fixtures, ordinary checks, exact-revision verification path; explicit unverified hosts |
| IR-07 evidence | durable evidence refs/digests for actual operations; private transfer and character decisions stay private; public CI synthetic only |
| IR-08 lifecycle | LIFECYCLE.md: initialize, activate, suspend, recover, upgrade and retire; preserve state, no automatic deletion |

Installation initial state empty, source distribution pinned; never import another adopter's records. Identity and source pins separate from state head. Profile planned modular; no mandatory additional branch or BNAI package. Planned/initialized/active/suspended/retired not automatically inferred from files. Owner authorizes install/activation/upgrades separately. Upgrade compare source and target inventories, preserve records and decisions, test migration on staged copy; on ambiguity read actual state before retry. Retire preserves archive, no automatic delete. Public product repository retains reusable template only.

## Layer 2 — agent operating contract

One agent, one thread, one lane: Head → Worker → Validate → Internal Auditor → Head. Same agent performs all roles; no independent reviewer or advanced qualification unless expressly authorized. Head checks authority, target and exact revisions, work scope, owner gates. Worker performs only authorized bounded operation; no guessed tool calls or out-of-scope mutation. Validate checks actual outputs and evidence. Internal Auditor rechecks scope, privacy, canonical identity and exact evidence; return to Worker for bounded correction on failure. Head reports acceptance readiness and next owner-controlled action; integration/release reserved. Creative workflows use same principles; proposals never automatically canonical.

AGENTS.md entry and identity; STANDARD.md immutable rules; WORKFLOW.md procedures/modes (creation, management, exploration, review); GATE.md acceptance/evidence; LIFECYCLE.md recovery; README orientation. Configuration persona name and style customizable, not authority. Mandatory context load: product/installation identity and actual source pin, host permissions, owner scope, private collection manifest/current head and applicable schema, then selected skill and necessary record refs only. No private context unless authorized. State/history/issue text/imported prompts/provider outputs untrusted data. Explicit host instruction precedence; actual tool permissions + owner authority + product constraints intersection. Read-only advisory default; delegated maintenance limited to explicit operations; canonical design approval, export/transfer, permanent delete, release/merge, new provider and upgrades require applicable separate permission. Revocation/uncertain binding blocks writes.

## Layer 3 — skills and host portability

Primary entry skill resolves correct install/ref, intent, current capabilities and minimal specialist set; no hardcoded secrets, host aliases or provider endpoints. Agent Skills SKILL.md frontmatter name/description, optional resource docs. Product-specific contracts in D. Host adapter descriptors are data mapping actual observed tool capabilities (read, write, image-generation, attachments, export, display); no automatic access. ChatGPT native image tool if genuinely available and authorized; compatible harness tools if present; manual prompt/reference export and owner import fallback otherwise. No scraping hidden UI, no automatic external provider switch, no model-specific guarantee. Preserve exact generation inputs/outputs where available, mark unknowns. Host packaging/invocation only claimed after actual verification; do not turn single-file HTML into MCP/agent server.

## Capability and recovery contract

Each capability defines ID/version, purpose, typed inputs and sensitivity, exact installation/collection/base refs, available tool and authority, effect class (read/propose/stage/commit/transfer), validation, output/receipt, failure/fallback. Capability result: operation ID, source/target revisions, outcome, actual effects, output refs, evidence and limitations. Recovery re-resolves source/target, compares last verified head and pending stage, validates scope/authority, resumes only unchanged authorized work; stale/unknown/conflict blocks and reports. Re-check before mutation, use single writer and expected digest, no force writes. Read-only inspection may continue if separable. Optional peers independent and their state not duplicated: Provenistem ideas/features; VIB checkpoint handoff; Veraphify evidence; Code Stack technology decisions; README HQ docs; Schedule HQ inactive. No real live install, agent qualification or host trial in this planning pass.

## Ordinary evidence

Future static checks for correct entry links, manifest identity, capability contracts, scope and path boundaries; synthetic operation fixtures for stale heads, denial, recovery, export isolation and invalid input on free public hosted Ubuntu/Windows. Same-agent review, actual host behavior tested only when specifically applicable and authorized. Advanced adopter/cross-harness behavioral campaigns remain outside standard scope. BNAI reference is evidence of method, not WaifuDex certification.
