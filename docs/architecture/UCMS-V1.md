# UCMS v1.0 — W02 implementation boundary

WDX-UCR-002 R1, approved plan b52a62ef1f83183ba3a67d714cf45cbef1461474. W01 production 0b4ccfeaf1aac3817f5411e5911d4ffb89cd14fa; W02 native issue #3. Preserve 18 typed record kinds and 20 domain groups. W02 produces validated draft data only; no persistent write, approval, external transfer, generation, dashboard, live research, CLI or MCP. Private content must never enter public source or runners.

## Exact toolchain

Node 24.23.0, npm 11.21.3, TypeScript 5.9.3 and Ajv 8.20.0. Reviewed setup-node action 48b55a011bda9f5d6aeb4c2d9c7362e8dae4041e. [Bounded pilot](https://github.com/vixttha/WaifuDex-Agent-Template/actions/runs/46792558349), jobs 143158381134 and 143158381569: identical parsed lock, dependency licenses/digests and generated validator SHA-256 5b39807194b5d772a0aa38ce78b3630f3c377b6e0431fec7ea8679877bc4e930, no reported npm advisories at verification time. Advisory results are time-bounded, not a guarantee. No lifecycle scripts, private fixtures or untrusted schema compilation. Lockfile v3 contains exact registry tarball integrity pins. NOTICE records actual package notices, not a new license grant for upstream.

## Build and test

Use ordinary public runners: npm ci --ignore-scripts, npm run build, npm test. Build-time trusted local 2020-12 schemas only; standalone ES module validators in ignored dist, no dynamic compilation of collection data. The compiler fails for unreviewed generated helper expressions. TypeScript strict ES2022/ESM, declarations. Core functions must not access file/network/provider APIs, except injected standard crypto adapter. W02 does not qualify browsers or a live installation. During WP01 before schema/source creation, only the trusted synthetic --pilot route and schema test subset are executable. Later work packages complete the main build.

## Boundaries

Strict UTF-8 / no BOM / decoded duplicate keys / dangerous keys / invalid Unicode / nonfinite or unsafe integer values, per-record 256 KiB, depth 64, UTF-8 text cap 128 KiB. Inventory cap 5,000 versions and 128 MiB. JCS UTF-16 property ordering and exact UTF-8 SHA-256. Required references and claim basis validated separately from structural schemas. Unknown extensions remain inert; unknown required capabilities blocked. No automatic merge or canonical head on CHR. A08 stale reference option superseded by A07 manifest authority. Actual validation cannot prove owner authenticity or completeness of external identity history.

Detailed types, field names and scope are pinned by the approved plan. W03–W12 obligations remain outstanding; W01 historical 25 tests retained and re-run in W02 qualification. Synthetic schema examples and test inputs are not actual records.

## W02 bounded review corrections (CR-002-001–007)

The ordinary Node test script uses serial test-file execution and explicit TAP reporting because the schema tests regenerate shared validators and compile shared TypeScript outputs. This prevents overlap within that invocation; independent simultaneous builds in the same workspace are not qualified. The controlled two-OS RED reproduction [46900381539](https://github.com/vixttha/WaifuDex-Agent-Template/actions/runs/46900381539) observed the real TypeScript truncate/write interval and an independent failed import, with matching pre/post compiled-file hashes. It does not estimate natural race frequency.

Derivative assets must have an identity distinct from their pinned parent. A consuming REV may not pin DNA whose exact basis REV was created after it; equal instants are allowed for distinct acyclic identities, and a shared identity requires the basis revision number to be earlier. An omitted basis remains valid. Historical display IDs obey the existing bounded UTF-8 text and positive prefix/digit contract, not an extra 64-character restriction; an unrepresentable next display ID blocks before UUID allocation. Valid lowercase RFC3339 delimiters are accepted, without rewriting stored strings or hashes; newly constructed timestamps remain UTC with uppercase delimiters. Standalone private-use BCP47 tags accept one or more 1–8 alphanumeric subtags, normalize newly supplied values to lowercase, and preserve canonical uniqueness checks; other language handling is unchanged. Candidate digest requires an object payload and returns a controlled canonical failure for malformed payloads without invoking the hash adapter; it still excludes only the candidate's payload.decision_ref. No approval or persistence authority is added.
