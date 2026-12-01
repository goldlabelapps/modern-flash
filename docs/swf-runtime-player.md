# Flash Player Runtime & SWF Asset Architecture

Modern Flash implements a modern web-standard revival of the classic Macromedia Flash architecture. Instead of proprietary binary browser plugins and NPAPI interfaces, the system decouples into two lightweight web primitives:

1. **The Flash Player Engine (`<flash-player>`)**: A standalone W3C Web Component (8.43 KB minified / 3.06 KB gzipped) providing Shadow DOM stage encapsulation, zero-scroll geometry, scale-mode viewports, and Web Audio API bus management.
2. **Compiled Movie Assets (`*.swf.js`)**: Isolated JavaScript module bundles containing vector glyphs, timelines, GSAP ActionScript physics, and audio cues, ready for dynamic loading over HTTP.

This architecture enables any external codebase (such as Goldlabel, Astro, Svelte, Vue, Ruby on Rails, or plain HTML) to embed and control interactive vector animations without React dependencies, bundler configuration, or styling conflicts.

---

## Architectural Comparison

| Original Macromedia Flash (1996 to 2010) | Modern Flash Web Standard | Role in Production |
| :--- | :--- | :--- |
| **Flash Player** (`<object>` / `<embed>`) | **`<flash-player>` Web Component** (`flash-player.min.js`) | Host stage container mounted once in the consumer application. Provides Shadow DOM boundary, Web Audio context, and lifecycle hooks. |
| **Compiled Movie File** (`*.swf`) | **Compiled Movie Asset** (`dist/movies/*.swf.js`) | Self-contained ES module bundle containing vector assets and GSAP timelines. Stripped of foreign runtime chod. |
| **`loadMovie(url, target)`** | **`<flash-player src="...">` or `player.load(url)`** | Dynamic asset loading over HTTP or CDN. Consumer applications never configure build pipelines for the movie. |
| **`Stage.scaleMode`** | **`scale-mode="showAll | exactFit | noScale"`** | Strict viewport geometry: letterboxed aspect containment, stretched filling, or 1:1 pixel rendering. |
| **Stage Isolation** | **Shadow DOM Boundary** | Absolute CSS isolation. Host styling cannot pollute movie elements, and movie styles cannot leak into the host page. |

---

## The Host Player Engine: `<flash-player>`

The runtime player is distributed as `dist/flash-player.min.js` (IIFE) and `dist/flash-player.js` (ESM). It registers `<flash-player>` globally via `customElements.define`.

### Supported HTML Attributes

| Attribute | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `src` | string | `undefined` | URL to the compiled movie asset (e.g. `/movies/ident.swf.js` or external CDN). |
| `movie` | string | `undefined` | Registered movie identifier in `window.FlashPlayer.registry` (for pre-bundled assets). |
| `width` | string | `'100%'` | Stage container width constraint. |
| `height` | string | `'100%'` | Stage container height constraint. |
| `aspect-ratio`| string | `'16/9'` | Default aspect ratio applied to stage canvas if unspecified. |
| `scale-mode` | enum | `'showAll'` | Viewport scale mode: `showAll` (letterboxed contain), `exactFit` (stretched), `noScale` (1:1 centered). |
| `background` | string | `'#070709'` | Stage background colour fill. Overrides the movie manifest default. |
| `autoplay` | boolean | `true` | Whether playback begins immediately upon asset load. |
| `loop` | boolean | `true` | Whether timeline loops upon reaching completion. |
| `speed` | number | `1` | Playback speed multiplier passed to GSAP timelines. |

### Dynamic Property Passthrough

The player maps HTML attributes directly to the underlying movie instance props. For example, setting `headline="Goldlabel"` or `cta-label="Enter Studio"` on `<flash-player>` passes those values directly into the movie instance without recompilation.

---

## The Movie Contract: `FlashMovieDefinition`

Compiled movies adhere to the formal TypeScript interface defined in `src/player/types.ts`:

```typescript
export interface FlashMovieManifest {
  id: string;
  name: string;
  version: string;
  stage: {
    width: number | string;
    height: number | string;
    aspectRatio?: string;
    backgroundColor?: string;
    fps?: number;
  };
  defaultProps?: Record<string, unknown>;
}

export interface FlashMovieInstance {
  play(): void;
  pause(): void;
  stop(): void;
  destroy(): void;
  setProps(props: Record<string, unknown>): void;
}

export interface FlashMovieDefinition {
  manifest: FlashMovieManifest;
  mount: (context: FlashStageContext) => FlashMovieInstance;
}
```

When `<flash-player>` loads a movie module, it calls `mount(stageContext)`. The movie creates its internal root, mounts its vector shapes and ActionScript choreographies, and returns a controller instance.

---

## Consumer Integration: Goldlabel and Foreign Stacks

External codebases integrate Modern Flash movies with zero framework requirements:

### Standard HTML Embed

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>External Application</title>
  <!-- 1. Include the modern flash player once -->
  <script type="module" src="https://modern-flash.pro/flash-player.js"></script>
</head>
<body>
  <!-- 2. Mount the compiled Ident movie anywhere -->
  <flash-player
    src="https://modern-flash.pro/movies/ident.swf.js"
    headline="Goldlabel"
    tagline="Next generation web applications."
    cta-label="Enter Studio"
    href="https://goldlabel.pro"
    target="_blank"
    width="100%"
    height="420px"
    scale-mode="showAll"
    background="#070709"
    autoplay="true"
    loop="true">
  </flash-player>
</body>
</html>
```

### JavaScript Programmatic Control

The custom element exposes a full programmatic control surface:

```javascript
const player = document.querySelector('flash-player');

// Playback transport controls
player.play();
player.pause();
player.stop();

// Dynamic property updates without remounting
player.setProps({
  headline: 'Goldlabel Studio',
  ctaLabel: 'Launch Console'
});

// Host event telemetry listeners
player.addEventListener('flash:loading', (e) => {
  console.log('Loading asset:', e.detail.src);
});

player.addEventListener('flash:loaded', (e) => {
  console.log('Movie ready:', e.detail.manifest.name);
});

player.addEventListener('flash:complete', (e) => {
  console.log('Sequence finished for movie:', e.detail.id);
});
```

---

## Build Pipeline & Asset Generation

Modern Flash provides dedicated build targets in `package.json` for player and movie compilation:

```bash
# Compile standalone <flash-player> Web Component runtime (dist/flash-player.min.js)
pnpm run build:player

# Compile a single standalone movie asset (dist/movies/goldlabel.swf.js)
pnpm run build:movies goldlabel

# Compile all standalone movie assets (dist/movies/*.swf.js)
pnpm run build:movies

# Compile & publish a single movie across Studio, Next.js, WordPress, and Goldlabel
pnpm run compile goldlabel

# Compile & publish all movies across every target
pnpm run compile
```

Compilation builds use Vite with Rollup. Tree-shaking isolates each movie's dependencies, ensuring movies remain compact and self-contained. For full Studio HMR and publishing details, see the [Flash Movie Compilation and Studio Pipeline](compilation-pipeline.md).
