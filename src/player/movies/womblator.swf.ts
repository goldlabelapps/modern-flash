/**
 * Modern Flash Womblator Movie (.swf.js)
 *
 * Standalone compiled Flash movie module containing the Womblator MovieClip.
 */

import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Womblator } from '../../MovieClips/Womblator';
import type { WomblatorProps } from '../../MovieClips/Womblator/types';
import type {
  FlashMovieDefinition,
  FlashMovieInstance,
  FlashMovieManifest,
  FlashStageContext,
} from '../types';

export const manifest: FlashMovieManifest = {
  id: 'womblator',
  name: 'Womblator Flash Movie',
  version: '1.0.0',
  description:
    'GSAP-orchestrated Womblator vector stage MovieClip.',
  author: 'Goldlabel°',
  stage: {
    width: 1200,
    height: 700,
    aspectRatio: '1200/700',
    backgroundColor: 'transparent',
    fps: 60,
  },
  defaultProps: {
    autoPlay: true,
    loop: true,
    speed: 1,
  },
};

export function mount(context: FlashStageContext): FlashMovieInstance {
  const container = context.container;
  const root: Root = createRoot(container);

  let currentProps: WomblatorProps = {
    ...(manifest.defaultProps as unknown as WomblatorProps),
    ...(context.props as unknown as WomblatorProps),
    onComplete: () => {
      context.onComplete?.();
      context.dispatchEvent('flash:complete', { id: manifest.id });
    },
  };

  const render = (props: WomblatorProps) => {
    root.render(React.createElement(Womblator, props));
  };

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
        console.warn('[WomblatorMovie] Error during root unmount:', err);
      }
    },
    setProps(newProps: Record<string, unknown>): void {
      currentProps = {
        ...currentProps,
        ...(newProps as unknown as WomblatorProps),
      };
      render(currentProps);
    },
  };
}

export const definition: FlashMovieDefinition = {
  manifest,
  mount,
};

if (typeof window !== 'undefined') {
  const win = window as unknown as {
    FlashPlayer?: { registerMovie: (def: FlashMovieDefinition) => void };
  };
  if (win.FlashPlayer && typeof win.FlashPlayer.registerMovie === 'function') {
    win.FlashPlayer.registerMovie(definition);
  }
}

export default definition;
