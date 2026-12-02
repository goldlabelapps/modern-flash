/**
 * Modern Flash Typewriter Movie (.swf.js)
 *
 * Standalone compiled Flash movie module containing the mechanical Typewriter
 * MovieClip with radial swinging typebars, ribbon vibrator, carriage return
 * physics, and markup/HTML text support.
 */

import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Typewriter } from '../../MovieClips/Typewriter';
import type { TypewriterProps } from '../../MovieClips/Typewriter/types';
import type {
  FlashMovieDefinition,
  FlashMovieInstance,
  FlashMovieManifest,
  FlashStageContext,
} from '../types';

export const manifest: FlashMovieManifest = {
  id: 'typewriter',
  name: 'Typewriter Flash Movie',
  version: '1.0.0',
  description:
    'Mechanical manual typewriter animation with radial steel typebars striking cotton rag paper to stamp plain text or HTML markup.',
  author: 'Goldlabel°',
  stage: {
    width: 1200,
    height: 630,
    aspectRatio: '1200/630',
    backgroundColor: '#ffffff',
    fps: 60,
  },
  defaultProps: {
    text: 'Modern Publishing',
    mode: 'light',
    autoPlay: true,
    loop: false,
    speed: 1,
    holdDuration: 3,
    sound: true,
    href: '/',
  },
};

export function mount(context: FlashStageContext): FlashMovieInstance {
  const container = context.container;
  const root: Root = createRoot(container);

  let currentProps: TypewriterProps = {
    ...(manifest.defaultProps as unknown as TypewriterProps),
    ...(context.props as unknown as TypewriterProps),
    onComplete: () => {
      context.onComplete?.();
      context.dispatchEvent('flash:complete', { id: manifest.id });
    },
  };

  const render = (props: TypewriterProps) => {
    root.render(React.createElement(Typewriter, props));
  };

  // Initial render
  render(currentProps);

  return {
    play(): void {
      currentProps = { ...currentProps, autoPlay: true };
      render(currentProps);
    },
    pause(): void {
      currentProps = { ...currentProps, autoPlay: false, loop: false };
      render(currentProps);
    },
    stop(): void {
      currentProps = { ...currentProps, autoPlay: false, loop: false };
      render(currentProps);
    },
    destroy(): void {
      try {
        root.unmount();
      } catch (err) {
        console.warn('[TypewriterMovie] Error during root unmount:', err);
      }
    },
    setProps(newProps: Record<string, unknown>): void {
      currentProps = {
        ...currentProps,
        ...(newProps as unknown as TypewriterProps),
      };
      render(currentProps);
    },
  };
}

export const definition: FlashMovieDefinition = {
  manifest,
  mount,
};

// Auto-register in global FlashPlayer registry if loaded via traditional <script>
if (typeof window !== 'undefined') {
  const win = window as unknown as {
    FlashPlayer?: { registerMovie: (def: FlashMovieDefinition) => void };
  };
  win.FlashPlayer?.registerMovie(definition);
}

export default definition;
