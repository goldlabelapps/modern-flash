/**
 * Modern Flash Poker Dice Movie (.swf.js)
 *
 * Standalone compiled Flash movie module containing the PokerDice MovieClip,
 * interactive 3D SVG cube projection engine, splash screen, and two-player
 * Poker Dice game.
 */

import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { PokerDice } from '../../MovieClips/PokerDice';
import type { PokerDiceProps } from '../../MovieClips/PokerDice/types';
import type {
  FlashMovieDefinition,
  FlashMovieInstance,
  FlashMovieManifest,
  FlashStageContext,
} from '../types';

export const manifest: FlashMovieManifest = {
  id: 'poker-dice',
  name: 'Poker Dice Flash Movie',
  version: '1.0.0',
  description:
    'Interactive 3D SVG Poker Dice MovieClip and two-player showdown game with GSAP physics and balanced dual-die logo.',
  author: 'Goldlabel°',
  stage: {
    width: 1200,
    height: 675,
    aspectRatio: '16/9',
    backgroundColor: 'transparent',
    fps: 60,
  },
  defaultProps: {
    showControls: true,
    autoSpin: true,
    interactive: true,
  },
};

export function mount(context: FlashStageContext): FlashMovieInstance {
  const container = context.container;
  const root: Root = createRoot(container);

  let currentProps: PokerDiceProps = {
    ...(manifest.defaultProps as unknown as PokerDiceProps),
    ...(context.props as unknown as PokerDiceProps),
    onComplete: () => {
      context.onComplete?.();
      context.dispatchEvent('flash:complete', { id: manifest.id });
    },
  };

  const render = (props: PokerDiceProps) => {
    root.render(React.createElement(PokerDice, props));
  };

  // Initial render
  render(currentProps);

  return {
    play(): void {
      currentProps = { ...currentProps, autoSpin: true };
      render(currentProps);
    },
    pause(): void {
      currentProps = { ...currentProps, autoSpin: false };
      render(currentProps);
    },
    stop(): void {
      currentProps = { ...currentProps, autoSpin: false };
      render(currentProps);
    },
    destroy(): void {
      try {
        root.unmount();
      } catch (err) {
        console.warn('[PokerDiceMovie] Error during root unmount:', err);
      }
    },
    setProps(newProps: Record<string, unknown>): void {
      currentProps = {
        ...currentProps,
        ...(newProps as unknown as PokerDiceProps),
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
