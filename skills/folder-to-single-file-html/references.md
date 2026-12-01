# Single-file HTML research and techniques

Research reviewed 2026-12-01. These are candidate techniques, not mandatory dependencies. Recheck version-specific documentation before implementation.

## File and language matrix

| Input | Browser treatment | Technique |
|---|---|---|
| HTML, CSS, JavaScript | Native | Inline markup, styles, bundled scripts |
| TypeScript, JSX, React | Build-time transform | Compile and bundle to JavaScript |
| JSON, CSV, XML, YAML, Markdown | Data | Parse safely or render; inert embedded payloads |
| SVG | Native graphic | Inline trusted/sanitized SVG or embed as image |
| PNG, JPEG, WebP, GIF, AVIF | Image bytes | Data URI or embedded bytes decoded to Blob |
| WOFF2 | Font | Inline licensed font bytes with @font-face |
| MP3, WAV, MP4, WebM | Media | Embedded bytes; codec support varies |
| PDF, ZIP, GLB, other binary | Downloadable bytes | MIME-aware Blob; preview requires appropriate viewer |
| Python | Not native | Build-time processing or optional bundled WASM interpreter |
| Rust, C, C++, Go | Not native | Compile compatible portions to WebAssembly |
| SQL, SQLite | Not native | Optional bundled browser database engine |

Embedding does not confer execution support. Browser capabilities and file-size limits vary. Base64 size is approximately 4/3 of the original bytes before other overhead. Preserve originals and use derivative thumbnails for performance.

## Packaging profiles

**Native**: small dashboard, no framework needed. Build-time generator combines approved HTML/CSS/JS/data and assets, using deterministic order and safe serialization.
**Bundler**: larger modular app. Vite and vite-plugin-singlefile are candidate tools, not guaranteed solutions. Pin compatible versions and lockfiles; inspect dynamic imports, workers, WASM, public-folder files, font URLs, SVG and remaining requests. Avoid unneeded framework dependencies.
**Hybrid collection**: self-contained snapshot plus independently recoverable source and original assets; optional IndexedDB working cache. Use explicit export/import and warn about file-size and sandbox limits.

Suggested source layout (adapt to approved project):
- dashboard/pages/, dashboard/components/, dashboard/themes/, dashboard/assets/
- schemas/, templates/, scripts/, tests/
- private collection input outside public template; dist/ generated output excluded from public publishing unless authorized.

## Technique catalog

| Need | Technique |
|---|---|
| Multiple views | Hash routes, accessible internal navigation, history handling |
| Theme/background replacement | CSS custom properties, validated theme manifest, MIME-aware asset references |
| Portable metadata | Versioned JSON schema, stable IDs, inert JSON serialization, migration review |
| Artwork preservation | Original bytes, MIME type, SHA-256, separate thumbnail derivatives |
| Downloads | Blob, object URL, anchor download, revoke URL after use |
| Complete export | Explicit HTML snapshot or ZIP with a pinned offline library |
| Large catalogs | Lazy decode/render, thumbnail grid, virtualization, declared size budget |
| Offline behavior | Inline all required resources; inspect runtime network activity |
| Agent interaction | Data manifests and reviewable proposals; no embedded server or implied write authority |
| Privacy/security | Allowlisted input paths, escaped data, safe DOM sinks, sanitized rich content, no remote telemetry |
| Recovery | Validate imports before commit; backup and round-trip test; optional storage cache |
| Reproducibility | Pin source, toolchain, dependencies; stable order; hash result |
| Viewer restrictions | Feature detection, explicit degraded mode, separate evidence per viewer |

Do not weaken host sandbox/CSP or add remote dependencies to force a preview to work. For restricted viewers, offer normal browser download/open or external packaging only when actually available and authorized.

## Primary references

- HTML data embedding: https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Schemes/data
- Blob URLs and lifetime: https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Schemes/blob
- Download behavior: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a
- CSP sandbox limitations: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/sandbox
- WebAssembly loading: https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Loading_and_running
- Module behavior: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web
- Vite build capabilities: https://vite.dev/guide/features
- Single-file bundler and caveats: https://github.com/richardtallent/vite-plugin-singlefile

The references support implementation choices, not a claim that WaifuDex currently runs inside any specific viewer.
