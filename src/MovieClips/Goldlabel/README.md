# Goldlabel° Flash Movie (1200 x 630)

Vector-orchestrated brand ident designed for 1200x630 Open Graph snapshotting and responsive stage playback with event-driven light/dark mode switching, GSAP sproing physics, and animated Pingpongball degree character.

## Core Specifications

- **Resolution & Aspect Ratio**: 1200 x 630 (Open Graph social card standard, 1.904:1).
- **Background & Light/Dark Theme**: Event-based coordination via `flash:mode`, `goldlabel:mode`, or `theme-change`. Correct black background on dark mode; clean light backdrop on light mode.
- **Degree Character Animation**: Dynamic sproing physics adapted from the Pingpongball MovieClip, animating across the canvas before settling into position as the brand degree character (°).
- **Stage Lifecycle**: Smooth vector build-up, 3-second hold on the resolved lockup, animated exit transition, and seamless loop.
- **Vector Assets**: `src/MovieClips/Goldlabel/assets/`

## Active Authoring & Deferred Compilation Contract

During active development on the Goldlabel Movie:

1. **Source Location**: Make all edits in `src/MovieClips/Goldlabel/` (and `src/player/movies/goldlabel.swf.ts`).
2. **Live Studio Preview**: Inspect real-time changes via Vite Studio on `http://localhost:3800/` (or `pnpm run studio` / Docker `:3800`). Hot Module Replacement (HMR) reflects timeline and styling updates instantly.
3. **Deferred Compilation Gate**: Do **NOT** run multi-target compilation or packaging (`pnpm run compile`, `pnpm run build:movies`, `pnpm run build:bundle`, `pnpm run sync`, `bash scripts/sync-flash.sh`) during iteration. Leave the compilation pipeline dormant until the commander explicitly says **"compile goldlabel"**, **"compile all"**, or **"compile"**.
4. **Targeted & Full Compilation**: When authorised with **"compile goldlabel"**, execute `pnpm run compile goldlabel` to compile `dist/movies/goldlabel.swf.js` alongside the runtime and publish to `public/movies/`, WordPress (`themes-plugins/plugins/modern-flash/dist/`), and the Goldlabel app (`nx-private/apps/goldlabel/public/flash/`). Use `pnpm run compile` (or `compile all`) to compile and publish every movie.
