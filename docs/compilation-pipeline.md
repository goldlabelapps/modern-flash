# Flash Movie Compilation and Studio Pipeline

Modern Flash centres on authoring, previewing, and compiling vector Flash movies. This directory houses the open-source Flash engine (`src/`), MovieClips (`src/MovieClips/`), sound effects (`public/sfx/`), and standalone SWF movie definitions (`src/player/movies/*.swf.ts`).

The primary authoring target is **Modern Flash Studio**:

- **Local Docker Studio**: `http://localhost:3800/` (Vite dev server with Hot Module Replacement)
- **Production Studio**: `https://studio.modern-flash.pro/` (static build in `dist-studio/` served via Caddy on the production VM)

---

## 1. Immediate Authoring Loop in Studio

During movie development, edits to source files take effect in Studio without manual build steps:

1. Docker Compose mounts the workspace root (`./:/app`) into the `vite` container running `pnpm studio` (`vite --port 3800 --host`).
2. Saving changes in `src/MovieClips/<Movie>/` triggers Vite Hot Module Replacement (HMR), updating `http://localhost:3800/` immediately.
3. Route directly to any movie in Studio by slug (for example, `http://localhost:3800/goldlabel`, `http://localhost:3800/ident`, or `http://localhost:3800/battletank`).
4. Multi-target compilation remains dormant during active visual iteration so edits stay fast.

---

## 2. Compilation Triggers and Commands

When a movie is ready to publish across downstream consumers, invoke the compilation pipeline via conversational command or directly with `pnpm`:

| Conversational Trigger | CLI Equivalent | Behaviour |
| :--- | :--- | :--- |
| **`compile <movie>`** | `pnpm run compile <movie>` | Compiles the targeted `<movie>.swf.ts` (for example, `compile goldlabel`) alongside the core library, WordPress bundle, and `<flash-player>` runtime, then publishes to all targets. |
| **`compile all`** | `pnpm run compile all` | Discovers and compiles every `*.swf.ts` movie in `src/player/movies/`, builds the runtime and bundles, and publishes everywhere. |
| **`compile`** | `pnpm run compile` | Default alias for `compile all`. Compiles all available movies and publishes everywhere. |
| **`deploy studio`** | `bash scripts/deploy.sh studio` | Runs the compilation pipeline, builds `dist-studio/`, rsyncs to `/var/www/modern-flash-studio/`, and verifies `https://studio.modern-flash.pro/`. |

Target matching is case-insensitive (`Goldlabel` and `goldlabel` both resolve to `src/player/movies/goldlabel.swf.ts`). Passing an unrecognised movie name halts immediately with the list of available compiled movie identifiers.

---

## 3. Pipeline Stages

Running `scripts/sync-flash.sh` executes four build stages followed by multi-target publication:

1. **Core Library (`pnpm run build:lib`)**: Compiles `dist/index.js` and TypeScript declarations (`dist/*.d.ts`) consumed by Next.js (`:3830`) and React/NPM packages.
2. **WordPress Standalone Bundle (`pnpm run build:bundle`)**: Compiles `dist/flash-bundle.min.js` for `[modern_flash]` shortcodes and vanilla HTML stages.
3. **Flash Player Runtime (`pnpm run build:player`)**: Compiles the `<flash-player>` Web Component (`dist/flash-player.js` and `dist/flash-player.min.js`).
4. **SWF Movie Modules (`scripts/build-movies.mjs`)**: Compiles each targeted `src/player/movies/<id>.swf.ts` entry into self-contained ES (`dist/movies/<id>.swf.js`) and IIFE (`dist/movies/<id>.swf.iife.js`) bundles.

---

## 4. Publish Destinations and SHA-256 Verification

Compiled outputs are copied to every active runtime destination with SHA-256 checksum verification:

| Destination | Contents Published | Consumers |
| :--- | :--- | :--- |
| `dist/` | `index.js`, `*.d.ts`, `flash-bundle.min.js`, `flash-player*.js`, `movies/*.swf.*` | Local NPM consumers and Next.js (`:3830`) |
| `public/` | `flash-player.js`, `flash-player.min.js`, `movies/*.swf.*` | Vite Studio (`:3800`), `dist-studio/` (`studio.modern-flash.pro`), `test-player.html`, and Next.js (`nextjs/public/`) |
| `../themes-plugins/plugins/mwp-flash/dist/` | `flash-bundle.min.js`, `flash-player*.js`, `movies/*.swf.*` | WordPress themes (`mwp_baseline`, `mwp_brutalist`, `mwp_govmint`) and containers (`:3880`, `:8080`-`:8083`) |
| `../nx-private/apps/goldlabel/public/flash/` | `flash-player.js`, `flash-player.min.js`, `movies/*.swf.*` | Sibling Goldlabel web application (published automatically when present on disk) |

Note that `public/flash-player.js`, `public/flash-player.min.js`, and `public/movies/` are excluded via `.gitignore` so compiled binaries serve cleanly without cluttering git history.

---

## 5. Adding a New Compilable Movie

To register a new MovieClip for `compile <movie>` and `compile all`:

1. Create the MovieClip component under `src/MovieClips/<Name>/` and export it from `src/MovieClips/index.ts`.
2. Add a `<name>.swf.ts` definition in `src/player/movies/` implementing `FlashMovieDefinition` (`manifest` and `mount`). See [Flash Player Runtime & SWF Asset Architecture](swf-runtime-player.md) for the contract specification.
3. Run `pnpm run compile <name>` (or say `compile <name>`) to build `<name>.swf.js` and `<name>.swf.iife.js` and publish across all targets.
