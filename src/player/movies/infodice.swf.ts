/**
 * Modern Flash InfoDice Movie (.swf.js)
 *
 * Standalone compiled Flash movie module containing the InfoDice MovieClip,
 * six-card interactive grid, and 3D SVG die with inline editing and custom face uploads.
 */

import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { InfoDice } from '../../MovieClips/InfoDice';
import type { InfoDiceProps } from '../../MovieClips/InfoDice/types';
import type {
  FlashMovieDefinition,
  FlashMovieInstance,
  FlashMovieManifest,
  FlashStageContext,
} from '../types';

export const manifest: FlashMovieManifest = {
  id: 'infodice',
  name: 'InfoDice Flash Movie',
  version: '1.0.0',
  description:
    'Interactive 3D InfoDice and unrolled card grid on the Modern Flash stage.',
  author: 'Goldlabel°',
  stage: {
    width: 1200,
    height: 675,
    aspectRatio: '16/9',
    backgroundColor: 'transparent',
    fps: 60,
  },
  defaultProps: {
    width: '100%',
    height: '100%',
  },
};

export function mount(context: FlashStageContext): FlashMovieInstance {
  const container = context.container;
  const root: Root = createRoot(container);

  let currentProps: InfoDiceProps = {
    ...(manifest.defaultProps as unknown as InfoDiceProps),
    ...(context.props as unknown as InfoDiceProps),
    onComplete: () => {
      context.onComplete?.();
      context.dispatchEvent('flash:complete', { id: manifest.id });
    },
  };

  const render = (props: InfoDiceProps) => {
    root.render(React.createElement(InfoDice, props));
  };

  render(currentProps);

  return {
    play(): void {
      render(currentProps);
    },
    pause(): void {
      render(currentProps);
    },
    stop(): void {
      render(currentProps);
    },
    destroy(): void {
      try {
        root.unmount();
      } catch (err) {
        console.warn('[InfoDiceMovie] Error during root unmount:', err);
      }
    },
    setProps(newProps: Record<string, unknown>): void {
      currentProps = {
        ...currentProps,
        ...(newProps as unknown as InfoDiceProps),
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
  win.FlashPlayer?.registerMovie(definition);
}

export default definition;
