# WDX-RFE-001 Revision 1 — Planning acceptance and execution boundary

Owner decision, 2026-12-01: accept WDX-RFE-001 R1 for planning; L01 MIT; R01 first usable release v0.0.3. Explicitly no implementation or VIB claim yet.

Exact accepted plan: [WDX-RFE-001-R1.md](WDX-RFE-001-R1.md) at 36b5e4f33c839c3562bd8b593043907d0bba06b4. Its historical pending wording is superseded by this acceptance only for plan selection, license selection and release target. Preserve all 19 permitted paths, AC01–AC20 verbatim, WP01–WP05, LG01–LG04, WDX-FND-001 R1, 16 Ideas, 23 Features, 147 feature criteria, 3 cross-cutting dispositions, UC-01–20, and all independent systems. No authority to change implementation scope.

## L01 — MIT disposition

Accepted selection: SPDX MIT (not MIT-0, not a custom restrictive license). Use the standard unmodified permission and disclaimer clauses. Sources: https://opensource.org/license/mit and https://spdx.org/licenses/MIT.html. MIT treatment applies only to eligible independently authored WaifuDex public product material to the extent of the applicable licensors' actual rights. No claim of copyright in unprotectable material. No blanket grant across branches, prior licenses, third-party references, marks, private data, imported fictional characters or artwork. Preserve existing notices and prior grants; no restricted upstream text copied. No new third-party dependencies in W01. The repository has no root license at current main; selection is a planning decision, not publication of a license.

Proposed public-safe attribution line: Copyright (c) 2026 WaifuDex contributors. This is a proposed designation for actual rights holders, not a finding about ownership or a claim to rights not held. Confirm accuracy and authority in the final implementation authorization. If rights cannot be established or a different attribution/third-party notice is required, stop and reconcile before writing LICENSE/NOTICE. No personal name introduced. No need for separate preliminary round if confirmation is included in execution approval. Planned exact text below, UTF-8, LF, one final newline, no BOM. Preserve standard license body. At execution verify actual bytes and SHA-256 against this approved text (if confirmation given); record real checks, not fabricated digest.

### Planned LICENSE (not created)

```text
MIT License

Copyright (c) 2026 WaifuDex contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Planned NOTICE.md (not created)

```text
# WaifuDex licensing notice

The independently authored, protectable WaifuDex public product source and
associated documentation in this distribution are offered under the MIT
License (SPDX: MIT), only to the extent of the applicable licensors' rights.
See LICENSE for the unmodified license grant and disclaimer.

Independent engineering workspaces, third-party material, upstream reference
repositories, trademarks and adopter-owned private character collections are
not relicensed by this notice. Existing licenses, attribution, notices and
prior grants remain intact. The use of architectural ideas or a reference link
does not import or relicense the referenced source. WaifuDex does not claim
copyright in unprotectable material or rights in third-party fictional
characters or artwork. Private collection data is not included in this
distribution.

Architecture references (not bundled upstream source):
- BNAI v0.0.0.3.13: https://github.com/vixttha/BNAI-Branch-native-agent-infrastructure/tree/6a8be841910a2b957907dd969f6ff5c6420dafd1
- WaifuDex development foundation: https://github.com/vixttha/WaifuDex-Agent-Template/tree/f106f18df2bc911601fbc0aeebf50500ffe368ee/context/WDX-FND-001-R1

No third-party package dependency is introduced by the W01 foundation.
Referenced GitHub Actions and runner tooling retain their own applicable terms.
```

## R01 — Release target

Accepted v0.0.3 as first complete usable release target under W01–W12. Earlier lines and checkpoints are internal development milestones unless separately authorized. Require actual disposition of all 147 original feature criteria, 3 cross-cutting dispositions and 20 subordinate UCMS design conditions, exact evidence, no unresolved mandatory criterion or known material defect, ordinary public Ubuntu/Windows verification, private-data and recovery checks, actual browser/viewer evidence separately and explicit acceptance of any limitations consistent with requirements. Forecast version numbers are not VIB assignments, release authority, or proof of completion. No automatic advance because a version number was reached.

## Final execution boundary (G1 remains closed)

Verified repository vixttha/WaifuDex-Agent-Template, ID 1478843304, public product main bdbacf33789ef07ee747fbef912c849836e30fd1. Code Stack 1dfcf2a9426d0a13bbaa60de364ddbcf14087c33; VIB installation 97f11b9c79670a421815bda7c2d60aac407b6be2, source 8d9a6e0e173906ef47429991b7dd0aa10c230678, baseline v0.0.0, target v0.0.1, empty ledger/idle handoff and no GitHub issues observed. VIB enforcement disabled. Re-read all relevant pins, scope and actual native state immediately before authorized claim. If stale, missing, blocked or actual allocation differs, stop; no direct ledger manipulation, no forced write.

Allowed now: documentation of approved planning only. Not allowed now: create issue, branch for implementation, native claim, product file creation, test execution, runner activation, main integration, staging, release/tag, installation upgrade, scheduled task activation or next checkpoint.

When owner separately authorizes execution and confirms attribution/rights scope, G1 may permit exact W01 issue, native claim for forecast v0.0.0.1, authorized work branch from exact main, WP01–WP05 and AC01–AC20 inside the 19-path envelope, ordinary public Ubuntu/Windows verification and same-agent Internal Auditor review. Use Head → Worker → Validate → Internal Auditor → Head; no multi-agent or advanced qualification. Bind actual run attempts, jobs, steps, source and candidate/proposed integration revision. Applicable external review only if available; report limits. Return exact qualified candidate and remaining native staging requirements for separate owner approval. No staging, merge, release, tags, issue closure, upgrade, next version or scheduling inferred. Only native state transitions necessary to the explicitly approved assignment may change VIB. All other independent branches stay untouched.

Design and repository check only: plan count and exact path envelope checked, existing files preserved, actual refs read back. No product/license files, tests or issue created by this decision.
