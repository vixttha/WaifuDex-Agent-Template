# WDX-STACK-001 Revision 1 — technology decision freeze

Status: owner-authorized technology selection baseline for planning; not implementation approval, runtime certification, dependency lock, or release.

## Basis

- Product: vixttha/WaifuDex-Agent-Template, main at bdbacf33789ef07ee747fbef912c849836e30fd1 (greenfield).
- Requirements: [WDX-REQ-001 R1 exact candidate](https://github.com/vixttha/WaifuDex-Agent-Template/blob/85c27f233b9be58214d233930b5f886ccd6e90a4/context/WDX-REQ-001-R1.md).
- Code Stack v0.0.3.2 installation 8cf974b01c858c2c92b0acdd06bd708d13a65535, upstream integrated source 5c42f75de16f16070280847dd01cb5983400732b; 28 unchanged portable package blobs checked. No new license or general distribution grant.
- Owner approved the five master directions and explicitly authorized steps 3–5 (requirements review, freeze, technology freeze) on 2026-12-01. Scope of decision is selection, not implementation.
- The native language comparison engine is bounded to its curated profiles. The rest of this table is the same-agent advisory selection, not a claim of automated dependency detection.

## Frozen selections

| ID | Technology / approach | Decision and purpose | Validation boundary |
| --- | --- | --- | --- |
| T01 | HTML5 | Adopt semantic multi-view browser dashboard; single distributed HTML artifact. | Verify keyboard navigation, responsiveness and supported browsers. |
| T02 | CSS | Adopt responsive styling and CSS custom properties for themes; replaceable background assets. | Verify readable contrast, reduced motion and theme isolation. |
| T03 | TypeScript | Adopt for dashboard application logic compiled to JavaScript; native registry records this planned language decision. | Typecheck plus runtime validation; static types alone do not validate imported data. |
| T04 | JSON | Adopt portable versioned metadata records; do not embed instructions as executable content. | Validate serialization and lossless round trips. |
| T05 | JSON Schema | Adopt structural runtime data validation; exact draft and validator library to be chosen during UCMS design. | Positive and negative fixtures; semantic checks additional to schema. |
| T06 | Markdown | Adopt portable BNAI Layers 1–3 instructions, skills, and human-readable docs. | Verify discovery and authority boundaries; no CLI/MCP implementation. |
| T07 | Node.js | Adopt build-time tooling for validation and packaging; browser users do not require Node. | Pin supported runtime and dependencies at implementation; reproducible builds. |
| T08 | Vite / single-file bundling | Conditional candidate, not a frozen package choice. Compare with simpler native bundling/generator; only select after an authorized pilot proves all required assets embed and offline operation. | No external assets/chunks/network at runtime; check binary preservation and host limits. |
| T09 | Original binary files | Adopt lossless canonical artwork files and separately recoverable structured collection sources; HTML is a portable snapshot, not sole durable authority (Q113). | Export originals byte-identically; validate imports before mutation. |
| T10 | SHA-256 | Adopt content hashes for file integrity and reproducible receipts; build-time computation mandatory when packaging. | Verify known vectors, byte hashes and capability detection; hashes do not encrypt or authenticate ownership. |
| T11 | Blob / object URL download | Adopt as preferred browser export mechanism where supported. | Test download permissions and revoke object URLs; explicit fallback if blocked. |
| T12 | IndexedDB | Optional working cache only; not a dependency or canonical source. | Detect disabled or restricted storage and preserve recoverability through explicit exports. |
| T13 | GitHub Actions | Adopt ordinary verification on free standard public GitHub-hosted runners using synthetic/public-safe test inputs only. | No paid/self-hosted runners; no private assets in logs or artifacts; verify exact revision. |

## Alternatives and deferrals

Plain JavaScript is a credible simpler baseline, but TypeScript is chosen for typed metadata and modular interface contracts. Native HTML/CSS/TS with minimal tooling is the starting profile. React is deferred until a demonstrated complexity need; no Next.js or mandatory server, hosted database, Supabase, PostgreSQL, native Rust or WASM workload, dedicated CLI or MCP. No required AI provider or optional peer product. Encryption remains an accepted capability (Q130), but cryptographic format, key recovery and secure-context fallback are not selected yet. No provider credentials in a portable file. No remote telemetry. No claim of perfect cross-model visual reproduction.

## Primary documentation

- TypeScript compile-time type checking and erased types: https://www.typescriptlang.org/docs/handbook/2/basic-types
- JSON Schema: https://json-schema.org/learn/getting-started-step-by-step
- Node.js runtime: https://nodejs.org/learn/getting-started/introduction-to-nodejs
- Vite plugin capabilities and caveats: https://github.com/richardtallent/vite-plugin-singlefile
- Blob URLs: https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Schemes/blob
- Web Crypto digest secure-context limitation: https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest
- Viewer sandbox downloads: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/sandbox

## Guardrails and next actions

- Retain structured source and original assets, deterministic build inputs, exact hashes and licenses. Validate browser and ChatGPT viewer independently; unsupported APIs degrade honestly.
- Verify selected runtime and bundler version/lockfile at later implementation. No application or dependency installed by this decision.
- Public template records contain only reusable infrastructure; private characters, prompts, artwork, journals and exports never enter public commits or runners.
- Next: UCMS architecture and repository structure; then BNAI Layers 1–3 plan and VIB roadmap for separate owner approval.
- Reopen a decision on changed requirements, failed compatibility, license or resource constraints. No silent migration, automatic integration, publication, advanced qualification, or scheduling.

## Native review evidence

Exact WaifuDex main and installed Code Stack v0.0.3.2 were checked on both public runners in [run 46686997567](https://github.com/vixttha/WaifuDex-Agent-Template/actions/runs/46686997567). Jobs 142783592101 and 142783592893: native review and output hash checks passed; all three native files matched byte-for-byte across operating systems. Full job conclusions were failure because source-distribution regressions were run on populated adopter and installed-package checkouts rather than the intended pristine distribution and upstream Git history. Negative evidence retained. The corrected verification harness uses the same exact catalog, product and Code Stack installation plus pinned pristine upstream checkouts: [run 46687537977](https://github.com/vixttha/WaifuDex-Agent-Template/actions/runs/46687537977). Check actual run conclusions separately. Native receipt reports runtime_validated false. The approved dashboard TypeScript choice is bound to the exact planned candidate; the Node.js build role language remains an implementation detail. General toolchain selections are retained in this advisory proposal, not represented as fabricated native language rows.
