# B — Repository and storage structure (WDX-FND-B R1)

Proposed realization of the accepted hybrid architecture. No folder, branch or installation created by this design. Product main at bdbacf33789ef07ee747fbef912c849836e30fd1 remains greenfield. Use existing Provenistem and Code Stack as optional engineering workspaces, not application dependencies.

## B01 Canonical source and adoption topology

Public vixttha/WaifuDex-Agent-Template main = reusable product distribution only. Development/issue branches derived from approved product main; never merge independent tools. Current dedicated branches remain unchanged: Provenistem, Code-Stack, Version-Issues-Hub, Veraphify, readme-hq, Schedule-HQ (inactive). Existing skill and verification branches historical. Public product source contains blank templates and synthetic data only. No public private-collection installation. For an adopter-controlled PRIVATE repository, establish a separately approved dedicated WaifuDex branch (BNAI Layer 1) with pinned distribution, adopter binding, recoverable private state and private collection references. Product distribution itself is not an installation. Private repo main may contain consumer-specific nonpublic files; use explicit installation scope, never assume fork privacy or push real collection to public parent. A browser-only user can retain collection folder and snapshots privately without GitHub; no mandatory service.

## B02 Planned public product paths

```text
README.md
AGENTS.md
VERSION
LICENSE / NOTICE.md
STANDARD.md
WORKFLOW.md
LIFECYCLE.md
GATE.md
docs/
  architecture/       # approved design references and contracts
  adoption/           # human/agent setup, privacy and portability
schemas/ucms/v1/      # envelope, shared defs, 18 payload schemas
schemas/package/v1/   # manifest, package, profile and result contracts
src/
  core/               # parse, canonicalize, types, validate, graph
  collection/         # state, revisions, import/export, assets, recovery
  creative/           # drafts, DNA, fingerprint, comparison, libraries
  capabilities/       # provider-neutral operation and environment bindings
  dashboard/
    pages/            # 12 logical views
    components/       # reusable accessible UI
    themes/           # CSS tokens and data-only theme registry
    assets/           # generic licensed UI assets only
build/                # build-time package/HTML scripts (not standalone CLI)
skills/               # primary entry and specialist skill folders
templates/            # blank adopter configuration and examples
tests/
  fixtures/synthetic/ # invented nonprivate data only
  unit/
  integration/
  browser/
  packaging/
.github/workflows/    # exact source public verification after authorization
dist/                 # generated synthetic preview, explicit publication only
package.json
lockfile              # exact name selected with package manager
tsconfig.json
```

Public build scripts are implementation tools, not a Layer 4 user-facing CLI. Core has no dependency on dashboard or agent instructions; collection consumes core, creative consumes collection interfaces, dashboard consumes read models and staged operations, packaging consumes validated snapshots, skills describe operations and fallback, not executable payloads. No backend, MCP, mandatory hosted database or provider-specific service. Source code licenses/third-party notices require separate owner decision before distribution; no copying BNAI or Code Stack proprietary text.

## B03 Private collection layout (logical root, not public source)

```text
private-collection/
  manifest.json                  # current validated snapshot inventory
  manifests/<digest>.json         # immutable prior manifests
  records/<type>/<uuid>/<rev>.json # immutable record versions
  assets/sha256/<first2>/<digest> # original or separately hashed derivative bytes
  staging/                       # isolated incomplete imports and drafts
  receipts/                      # private verification/transfer records
  exports/                       # explicit selected packages and HTML snapshots
  backups/                       # owner-controlled recovery copies
  preferences/                   # private UI/theme selections, not DNA
```

BNAI private installation branch can retain configuration and durable references to verified private manifests (or metadata if owner permits); large assets stored as recoverable private folder/archive, not mandatory Git/LFS. Relative paths derived only from normalized identifiers, never user filenames. Original filenames retained as data. Record storage canonical regardless of dashboard; manifest binds exact content and heads. Backups independent of agent history and browser storage. Imported data and generated snapshots cannot grant tool authority. No private data on public hosted runners; use authorized browser working state/private-capable environment and explicit local file import/export (no required local install), or manual fallback with no unsupported operation claims. If access is absent, stop affected action rather than use public CI for private processing.

## B04 Dashboard architecture

12 views: Overview (proposed default configurable), Character Library, Character Profile, Character DNA, Artwork Gallery, Creation Studio, Wardrobe/Design Libraries, Worlds & Lore, Design History/Comparison, Agent Workspace, Import & Export, Customization. Artwork-forward and management-forward layouts, gallery/list/compact mode, global search/filter and independent profiles. Hash navigation with safe IDs, accessible focus and keyboard, mobile/tablet/desktop responsive. No executable imported CSS/JS; theme data limited to validated tokens, approved background assets, positioning/blur/brightness/opacity, animation reduced-motion/static fallback; per-character/collection/page override hierarchy (page > character > collection > global where applicable), explicit layout preferences. No mutation to character data from theme change. Overview is proposed default (Q097); support both presentation emphases (Q098) without hard-wiring personal tastes. Offline one HTML with inert embedded data, no network, script-safe serialization, exact output byte budget, verified original download and explicit updated file export. Browser capability detection and ChatGPT viewer independently checked; fallback to ordinary browser or structured package if blocked; no claim viewer supports editing/download/storage universally.

## B05 Source boundary checks

Test public tree and artifact allowlist, no private refs/payloads/secrets; synthetic fixtures visibly marked; dependency graph no core→UI cycle; reproducible output and original assets; archive/import path security. Distinguish source main, private adoption branch, private data, generated snapshot and optional engineering branches. Planned adoption and product updates never overwrite adopter records or merge workspace branches into application source. All actual creation and license review deferred to authorized checkpoint.
