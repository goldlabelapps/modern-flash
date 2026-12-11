/**
 * Modern Flash Player Custom Element (<flash-player>).
 *
 * Implements a standalone Web Component host engine for compiled Flash movies (.swf.js).
 * Enforces zero-scroll isolation, scale-mode geometry, Shadow DOM boundary encapsulation,
 * and audio context provisioning.
 */

import { FlashRegistry } from './registry';
import type {
  FlashMovieDefinition,
  FlashMovieInstance,
  FlashStageContext,
  StageScaleMode,
} from './types';

const PLAYER_STYLES = `
:host {
  display: block;
  position: relative;
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  background-color: transparent;
  width: 100%;
  height: 100%;
  min-height: 120px;
}

*, *::before, *::after {
  box-sizing: border-box;
}

.flash-stage-viewport {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  overscroll-behavior: none;
}

.flash-stage-canvas {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Scale mode: showAll (letterboxed / contain) */
:host([scale-mode="showAll"]) .flash-stage-canvas {
  max-width: 100%;
  max-height: 100%;
}

/* Scale mode: exactFit (stretch 100%) */
:host([scale-mode="exactFit"]) .flash-stage-canvas {
  width: 100% !important;
  height: 100% !important;
}

/* Scale mode: noScale (fixed natural center) */
:host([scale-mode="noScale"]) .flash-stage-canvas {
  width: auto;
  height: auto;
}

.flash-loading-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background-color: #111318;
  color: #f4f4f5;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  z-index: 50;
  transition: opacity 0.25s ease-out;
  pointer-events: none;
  padding: 16px;
  text-align: center;
}

.flash-loading-overlay.hidden {
  opacity: 0;
  visibility: hidden;
}

.flash-preloader-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 220px;
  max-width: 90%;
}

.flash-preloader-meta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
  letter-spacing: 0.02em;
}

.flash-preloader-filename {
  font-weight: 600;
  color: #ffffff;
}

.flash-preloader-size {
  color: #a1a1aa;
}

.flash-preloader-track {
  width: 220px;
  max-width: 100%;
  height: 6px;
  background: rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  overflow: hidden;
}

.flash-preloader-fill {
  height: 100%;
  width: 0%;
  background: #f4f4f5;
  border-radius: 999px;
  transition: width 0.12s linear;
}

.flash-preloader-fill.indeterminate {
  width: 40%;
  animation: flash-preloader-slide 1.1s ease-in-out infinite;
}

.flash-preloader-status {
  font-size: 11px;
  color: #a1a1aa;
}

@keyframes flash-preloader-slide {
  0% { transform: translateX(-110%); }
  100% { transform: translateX(260%); }
}

.flash-error-banner {
  padding: 16px 20px;
  background: #18181B;
  border: 1px solid #EF4444;
  border-radius: 6px;
  color: #F87171;
  font-family: monospace;
  font-size: 12px;
  max-width: 90%;
  text-align: center;
}
`;

export class FlashPlayerElement extends HTMLElement {
  static get observedAttributes(): string[] {
    return [
      'src',
      'movie',
      'width',
      'height',
      'aspect-ratio',
      'scale-mode',
      'background',
      'color',
      'autoplay',
      'loop',
      'speed',
      'sound-enabled',
      'headline',
      'tagline',
      'cta-label',
      'href',
      'target',
    ];
  }

  private shadow: ShadowRoot;
  private viewportEl!: HTMLDivElement;
  private canvasEl!: HTMLDivElement;
  private overlayEl!: HTMLDivElement;
  private preloaderFilenameEl!: HTMLSpanElement;
  private preloaderSizeEl!: HTMLSpanElement;
  private preloaderFillEl!: HTMLDivElement;
  private preloaderStatusEl!: HTMLSpanElement;
  private activeInstance: FlashMovieInstance | null = null;
  private activeDefinition: FlashMovieDefinition | null = null;
  private audioCtx: AudioContext | null = null;

  public get definition(): FlashMovieDefinition | null {
    return this.activeDefinition;
  }

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: 'open' });
  }

  connectedCallback(): void {
    this.renderInitialChrome();
    this.applyHostStyles();
    this.resolveAndMountMovie();
  }

  disconnectedCallback(): void {
    this.destroyActiveMovie();
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;

    if (name === 'src' || name === 'movie') {
      if (this.isConnected) {
        this.resolveAndMountMovie();
      }
    } else if (name === 'width' || name === 'height' || name === 'aspect-ratio' || name === 'background' || name === 'color') {
      this.applyHostStyles();
    } else if (this.activeInstance) {
      // Pass updated prop dynamically to active movie instance
      this.activeInstance.setProps(this.collectProps());
    }
  }

  /**
   * Programmatic API: Load a movie by URL or registered ID.
   */
  async load(srcOrId: string, customProps?: Record<string, unknown>): Promise<void> {
    if (srcOrId.includes('/') || srcOrId.endsWith('.js')) {
      this.setAttribute('src', srcOrId);
    } else {
      this.setAttribute('movie', srcOrId);
    }

    if (customProps) {
      Object.entries(customProps).forEach(([key, val]) => {
        if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
          this.setAttribute(`data-${key}`, String(val));
        }
      });
    }

    await this.resolveAndMountMovie();
  }

  /**
   * Programmatic API: Trigger movie playback.
   */
  play(): void {
    this.activeInstance?.play();
    this.dispatchCustomEvent('flash:play');
  }

  /**
   * Programmatic API: Pause movie playback.
   */
  pause(): void {
    this.activeInstance?.pause();
    this.dispatchCustomEvent('flash:pause');
  }

  /**
   * Programmatic API: Stop movie playback and reset to initial state.
   */
  stop(): void {
    this.activeInstance?.stop();
    this.dispatchCustomEvent('flash:stop');
  }

  /**
   * Programmatic API: Dynamically update movie properties.
   */
  setProps(props: Record<string, unknown>): void {
    this.activeInstance?.setProps(props);
  }

  /**
   * Programmatic API: Clean up the movie instance.
   */
  destroy(): void {
    this.destroyActiveMovie();
  }

  private renderInitialChrome(): void {
    if (this.shadow.querySelector('.flash-stage-viewport')) return;

    const styleEl = document.createElement('style');
    styleEl.textContent = PLAYER_STYLES;

    this.viewportEl = document.createElement('div');
    this.viewportEl.className = 'flash-stage-viewport';

    this.canvasEl = document.createElement('div');
    this.canvasEl.className = 'flash-stage-canvas';

    this.overlayEl = document.createElement('div');
    this.overlayEl.className = 'flash-loading-overlay hidden';
    this.overlayEl.innerHTML = `
      <div class="flash-preloader-card" role="status" aria-live="polite">
        <div class="flash-preloader-meta">
          <span class="flash-preloader-filename">Loading…</span>
          <span class="flash-preloader-size"></span>
        </div>
        <div class="flash-preloader-track">
          <div class="flash-preloader-fill indeterminate"></div>
        </div>
        <span class="flash-preloader-status">Loading…</span>
      </div>
    `;

    this.preloaderFilenameEl = this.overlayEl.querySelector('.flash-preloader-filename') as HTMLSpanElement;
    this.preloaderSizeEl = this.overlayEl.querySelector('.flash-preloader-size') as HTMLSpanElement;
    this.preloaderFillEl = this.overlayEl.querySelector('.flash-preloader-fill') as HTMLDivElement;
    this.preloaderStatusEl = this.overlayEl.querySelector('.flash-preloader-status') as HTMLSpanElement;

    this.viewportEl.appendChild(this.canvasEl);
    this.viewportEl.appendChild(this.overlayEl);

    this.shadow.appendChild(styleEl);
    this.shadow.appendChild(this.viewportEl);
  }

  private applyHostStyles(): void {
    const width = this.getAttribute('width');
    const height = this.getAttribute('height');
    const aspect = this.getAttribute('aspect-ratio');
    const background = this.getAttribute('background') || this.getAttribute('color');
    const scaleMode = (this.getAttribute('scale-mode') as StageScaleMode) || 'showAll';

    if (width) this.style.width = width;
    if (height) this.style.height = height;
    if (aspect) this.style.aspectRatio = aspect;
    if (background) this.style.backgroundColor = background;

    this.setAttribute('scale-mode', scaleMode);
  }

  private collectProps(): Record<string, unknown> {
    const props: Record<string, unknown> = {};

    // Map kebab-case attribute names to standard camelCase movie props
    const attributeMap: Record<string, string> = {
      headline: 'headline',
      tagline: 'tagline',
      'cta-label': 'ctaLabel',
      href: 'href',
      target: 'target',
      speed: 'speed',
      autoplay: 'autoPlay',
      loop: 'loop',
      'sound-enabled': 'soundEnabled',
      'show-domain-badge': 'showDomainBadge',
    };

    Object.entries(attributeMap).forEach(([attr, propKey]) => {
      if (this.hasAttribute(attr)) {
        const val = this.getAttribute(attr);
        if (val === '' || val === 'true') {
          props[propKey] = true;
        } else if (val === 'false') {
          props[propKey] = false;
        } else if (propKey === 'speed' && val !== null) {
          props[propKey] = parseFloat(val) || 1;
        } else {
          props[propKey] = val;
        }
      }
    });

    // Collect data-* attributes
    Array.from(this.attributes).forEach((attr) => {
      if (attr.name.startsWith('data-')) {
        const camelKey = attr.name
          .slice(5)
          .replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
        props[camelKey] = attr.value;
      }
    });

    return props;
  }

  private async resolveAndMountMovie(): Promise<void> {
    const src = this.getAttribute('src');
    const movieId = this.getAttribute('movie');

    if (!src && !movieId) return;

    this.destroyActiveMovie();
    this.showLoading(true);
    this.dispatchCustomEvent('flash:loading', { src, movieId });

    try {
      let definition: FlashMovieDefinition | undefined;

      if (movieId && FlashRegistry.has(movieId)) {
        definition = FlashRegistry.get(movieId);
      } else if (src) {
        definition = await this.loadMovieAsset(src);
      }

      if (!definition) {
        throw new Error(`Flash Movie could not be resolved from src="${src}" or movie="${movieId}".`);
      }

      this.activeDefinition = definition;
      this.mountMovie(definition);
      this.showLoading(false);
      this.dispatchCustomEvent('flash:loaded', {
        manifest: definition.manifest,
        scaleMode: this.getAttribute('scale-mode') || 'showAll',
      });
    } catch (err) {
      this.showLoading(false);
      this.renderError((err as Error).message);
      this.dispatchCustomEvent('flash:error', { error: err });
    }
  }

  private extractFilename(url: string): string {
    try {
      const pathname = new URL(url, document.baseURI).pathname;
      return pathname.split('/').filter(Boolean).pop() || url;
    } catch {
      return url.split('/').filter(Boolean).pop() || url;
    }
  }

  private formatBytes(bytes: number): string {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  private updatePreloader(filename: string, loadedBytes: number, totalBytes: number): void {
    if (!this.overlayEl) return;

    this.preloaderFilenameEl.textContent = filename;
    this.preloaderSizeEl.textContent =
      totalBytes > 0
        ? `(${this.formatBytes(totalBytes)})`
        : loadedBytes > 0
          ? `(${this.formatBytes(loadedBytes)})`
          : '';

    if (totalBytes > 0) {
      const pct = Math.min(100, Math.round((loadedBytes / totalBytes) * 100));
      this.preloaderFillEl.classList.remove('indeterminate');
      this.preloaderFillEl.style.width = `${pct}%`;
      this.preloaderStatusEl.textContent = `Loading ${this.formatBytes(loadedBytes)} of ${this.formatBytes(totalBytes)}`;
    } else {
      this.preloaderFillEl.classList.add('indeterminate');
      this.preloaderFillEl.style.width = '';
      this.preloaderStatusEl.textContent =
        loadedBytes > 0 ? `Loading ${this.formatBytes(loadedBytes)}…` : 'Loading…';
    }
  }

  private async loadMovieAsset(url: string): Promise<FlashMovieDefinition> {
    // Resolve relative URL against current document base
    const absoluteUrl = new URL(url, document.baseURI).href;
    const filename = this.extractFilename(url);
    this.updatePreloader(filename, 0, 0);

    try {
      const response = await fetch(absoluteUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch "${url}" (HTTP ${response.status}).`);
      }
      const contentLength = Number(response.headers.get('content-length')) || 0;
      let loadedBytes = 0;
      this.updatePreloader(filename, 0, contentLength);

      if (response.body) {
        const reader = response.body.getReader();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            loadedBytes += value.byteLength;
            this.updatePreloader(filename, loadedBytes, contentLength);
            this.dispatchCustomEvent('flash:progress', {
              filename,
              loadedBytes,
              totalBytes: contentLength,
            });
          }
        }
      } else {
        const buf = await response.arrayBuffer();
        loadedBytes = buf.byteLength;
        this.updatePreloader(filename, loadedBytes, contentLength || loadedBytes);
      }
    } catch (fetchErr) {
      // If fetch fails (e.g., CORS on external script), fall back to native module import
      if (fetchErr instanceof Error && fetchErr.message.startsWith('Failed to fetch "')) {
        throw fetchErr;
      }
    }

    // Use native ES module import (hits cache when fetch succeeded and preserves relative imports)
    const module = await import(/* @vite-ignore */ absoluteUrl);

    // Support both default export and named FlashMovieDefinition exports
    const definition = module.default || module.FlashMovie || module.definition;

    if (!definition || typeof definition.mount !== 'function') {
      throw new Error(`Movie module at "${url}" does not export a valid FlashMovieDefinition.`);
    }

    return definition as FlashMovieDefinition;
  }

  private mountMovie(definition: FlashMovieDefinition): void {
    const scaleMode = (this.getAttribute('scale-mode') as StageScaleMode) || 'showAll';
    const collectedProps = {
      ...definition.manifest.defaultProps,
      ...this.collectProps(),
    };

    // Apply movie manifest stage background if not overridden by host element
    if (!this.getAttribute('background') && !this.getAttribute('color')) {
      if (definition.manifest.stage?.backgroundColor) {
        this.style.backgroundColor = definition.manifest.stage.backgroundColor;
      }
    }

    // Apply movie natural aspect ratio if not explicitly specified
    if (!this.getAttribute('aspect-ratio') && definition.manifest.stage?.aspectRatio) {
      this.style.aspectRatio = definition.manifest.stage.aspectRatio;
    }

    const stageContext: FlashStageContext = {
      container: this.canvasEl,
      shadowRoot: this.shadow,
      manifest: definition.manifest,
      props: collectedProps,
      audioContext: this.getAudioContext(),
      scaleMode,
      onComplete: () => {
        this.dispatchCustomEvent('flash:complete', { id: definition.manifest.id });
      },
      dispatchEvent: (name, detail) => {
        this.dispatchCustomEvent(name, detail);
      },
    };

    this.activeInstance = definition.mount(stageContext);
  }

  private destroyActiveMovie(): void {
    if (this.activeInstance) {
      try {
        this.activeInstance.destroy();
      } catch (err) {
        console.error('[FlashPlayer] Error destroying active movie instance:', err);
      }
      this.activeInstance = null;
    }

    if (this.canvasEl) {
      this.canvasEl.innerHTML = '';
    }

    this.activeDefinition = null;
  }

  private showLoading(show: boolean): void {
    if (!this.overlayEl) return;
    if (show) {
      this.overlayEl.classList.remove('hidden');
    } else {
      this.overlayEl.classList.add('hidden');
    }
  }

  private renderError(message: string): void {
    if (!this.canvasEl) return;
    this.canvasEl.innerHTML = `
      <div class="flash-error-banner" role="alert">
        <strong>Flash Player Error</strong><br />
        <span>${message}</span>
      </div>
    `;
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
      }
    }
    return this.audioCtx;
  }

  private dispatchCustomEvent(name: string, detail?: unknown): void {
    this.dispatchEvent(
      new CustomEvent(name, {
        bubbles: true,
        composed: true,
        detail,
      }),
    );
  }
}

// Auto-register standard custom element
if (typeof window !== 'undefined' && !customElements.get('flash-player')) {
  customElements.define('flash-player', FlashPlayerElement);
}
