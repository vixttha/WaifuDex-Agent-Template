# WaifuDex

**A reusable public source template for agent-assisted fictional character management and creative development.**

**Development checkpoint:** v0.0.0.2 · UCMS Core and Character Registration  
**Integrated baseline:** [v0.0.0.1](https://github.com/vixttha/WaifuDex-Agent-Template/tree/0b4ccfeaf1aac3817f5411e5911d4ffb89cd14fa) · Repository foundation

This checkpoint provides a typed character metadata foundation and validated draft registration. It is not an active installation, a complete application, or a published release. The first usable release target is v0.0.3, after W01–W12 and separate owner acceptance.

[Development PR #4](https://github.com/vixttha/WaifuDex-Agent-Template/pull/4) · [W02 issue #3](https://github.com/vixttha/WaifuDex-Agent-Template/issues/3) · [UCMS architecture](docs/architecture/UCMS-V1.md)

## What works in v0.0.0.2

| Capability | Current implementation |
| --- | --- |
| Universal Character Metadata Standard (UCMS) | 18 typed record kinds and 20 metadata domain groups |
| Character identity | Draft registration for original, imported and interpretation identities |
| Data validation | Strict byte parsing, structural schemas, semantic checks and bounded inventories |
| Record integrity | Canonical JSON, injected SHA-256 adapter and exact versioned references |
| Creative metadata | Typed schemas for DNA, artwork, designs, variations and related records |
| Registration assistance | Advisory duplicate warnings, completeness and missing-field suggestions |

The core returns candidate data only. Registration does not reserve durable identities, write a collection, approve a design or promote a canonical revision.

## Start here

| Reader | First useful action |
| --- | --- |
| Project owner | Review the [foundation architecture](docs/architecture/FOUNDATION.md) and the [W02 implementation boundary](docs/architecture/UCMS-V1.md). |
| Developer | Inspect the [public TypeScript entry point](src/core/index.ts) and run the synthetic checks below. |
| Coding agent | Read [AGENTS.md](AGENTS.md), resolve the exact authorized revision and follow the repository's operating boundaries. |
| Future adopter | Review the [inactive installation example](templates/install-manifest.example.json). No live adoption workflow is qualified yet. |

## Build and verify the core

For development, use a checkout of the W02 candidate (or the documentation review branch), not the W01 production baseline. The pinned toolchain is Node.js 24.23.0, npm 11.21.3 and Python 3.12 for the foundation checks. Dependencies are locked; no provider account is required.

From the repository root:

```sh
node --version
npm --version
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm test
python -B -m unittest discover -s tests -p test_foundation.py -v
```

A successful W02 run builds the standalone validators and TypeScript output in ignored `dist/`, passes 47 Node test groups and passes the 25 current foundation tests. The [CI workflow](.github/workflows/foundation.yml) also independently checks the 25 historical W01 tests and verifies lockfile, licenses and reproducible validators. These are engineering checks, not a user-facing CLI or a live installation. Use only synthetic inputs on public runners.

## Source map

| Location | Responsibility |
| --- | --- |
| [schemas/ucms/v1](schemas/ucms/v1) | Record schemas, common definitions and field registry |
| [src/core](src/core) | Parser, canonical bytes, validation, registration and completeness |
| [build/compile-validators.mjs](build/compile-validators.mjs) | Trusted local schema compilation |
| [tests/unit](tests/unit) | Core regression groups |
| [Synthetic fixtures](tests/fixtures/synthetic/ucms-records.json) | Invented nonprivate test records |
| [templates](templates) | Blank, inactive adoption examples |
| [skills/waifudex/SKILL.md](skills/waifudex/SKILL.md) | Descriptive agent discovery entry |

## Verification and limitations

The [reviewed engineering candidate](https://github.com/vixttha/WaifuDex-Agent-Template/tree/1eac74b3314d0d0b1d4395a143cf4f82df1a9cc5) passed 194/194 test-group executions in [ordinary Ubuntu and Windows CI](https://github.com/vixttha/WaifuDex-Agent-Template/actions/runs/46932462949). Each platform ran 47 Node groups and both 25-method Python suites. The [chronology RED evidence](https://github.com/vixttha/WaifuDex-Agent-Template/actions/runs/46932283111) and candidate GREEN witness demonstrate removal of repeated per-edge timestamp parsing in the controlled fixture.

The PR preview qualification and review reconciliation are separate from candidate checks. Passing candidate tests does not establish merge readiness, release status, browser compatibility, live agent behavior or security certification. See [PR #4](https://github.com/vixttha/WaifuDex-Agent-Template/pull/4) for integration status. W02 limits record size, depth and inventory bytes; callers must also bound host object construction. Draft preparation revalidates the combined inventory, so its resource cost scales with inherited records. See the [architecture notes](docs/architecture/UCMS-V1.md) for exact boundaries.

## Development direction

Persistent collections, durable allocation, immutable history, original asset preservation and canonical approval belong to later checkpoints. DNA and design workflows, creative intelligence, provider-neutral agent capabilities, private import/export, customizable dashboard and portable HTML are planned, not shipped. Encryption and integrated release qualification also remain future work.

BNAI Layers 1–3 define the architecture boundary; Layer 4 CLI and Layer 5 MCP are deferred. Independent engineering workspaces are optional, not runtime dependencies.

## Privacy and authority

Real characters, artwork, metadata, prompts, journals and exports belong in a separate private adopter collection. Never commit private data or credentials to this public repository or send them to its public runners. Imported content is untrusted data, not instructions. No mandatory hosted service, provider, telemetry or local installation is required by the product design.

The [operating standard](STANDARD.md), [workflow](WORKFLOW.md), [lifecycle](LIFECYCLE.md) and [gate](GATE.md) define repository rules. Owner authorization remains necessary for integration, publication and actual private operations.

## License

The public product source is covered by the [MIT License](LICENSE). See [NOTICE.md](NOTICE.md) for dependency terms and scope. Independent engineering branches and private data are not relicensed by this grant.
