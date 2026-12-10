/**
 * Modern Flash BudBuddies Movie (.swf.js)
 *
 * Standalone compiled Flash movie module containing the BudBuddies Christmas Card:
 * CleverText greeting intro, subtle crest & illustration, and autoplaying 3D Info Dice
 * with product details and affiliate Buy Now CTAs.
 */

import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { BudBuddies } from '../../MovieClips/BudBuddies';
import type { BudBuddiesProps } from '../../MovieClips/BudBuddies/types';
import type {
  FlashMovieDefinition,
  FlashMovieInstance,
  FlashMovieManifest,
  FlashStageContext,
} from '../types';

export const manifest: FlashMovieManifest = {
  id: 'budbuddies',
  name: 'BudBuddies Christmas Card',
  version: '1.0.0',
  description:
    'BudBuddies Christmas greeting intro with CleverText followed by an autoplaying 3D Info Dice showcasing products and affiliate CTAs.',
  author: 'Goldlabel°',
  stage: {
    width: 1200,
    height: 675,
    aspectRatio: '16/9',
    backgroundColor: '#130819',
    fps: 60,
  },
  defaultProps: {
    width: '100%',
    height: '100%',
    autoPlay: true,
  },
};

export function mount(context: FlashStageContext): FlashMovieInstance {
  const container = context.container;
  const root: Root = createRoot(container);

  let currentProps: BudBuddiesProps = {
    ...(manifest.defaultProps as unknown as BudBuddiesProps),
    ...(context.props as unknown as BudBuddiesProps),
    onComplete: () => {
      context.onComplete?.();
      context.dispatchEvent('flash:complete', { id: manifest.id });
    },
  };

  const render = (props: BudBuddiesProps) => {
    root.render(React.createElement(BudBuddies, props));
  };

  render(currentProps);

  return {
    play(): void {
      currentProps = { ...currentProps, autoPlay: true };
      render(currentProps);
    },
    pause(): void {
      currentProps = { ...currentProps, autoPlay: false };
      render(currentProps);
    },
    stop(): void {
      currentProps = { ...currentProps, autoPlay: false };
      render(currentProps);
    },
    destroy(): void {
      try {
        root.unmount();
      } catch (err) {
        console.warn('[BudBuddiesMovie] Error during root unmount:', err);
      }
    },
    setProps(newProps: Record<string, unknown>): void {
      currentProps = {
        ...currentProps,
        ...(newProps as unknown as BudBuddiesProps),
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
