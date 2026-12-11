/**
 * Modern Flash Time Machine Movie (.swf.js)
 *
 * Standalone compiled Flash movie module containing the Timemachine MovieClip,
 * lunar terrain, parallax starfield, and 3-button flight controls.
 */

import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Timemachine, type TimemachineProps } from '../../MovieClips/Timemachine';
import type {
  FlashMovieDefinition,
  FlashMovieInstance,
  FlashMovieManifest,
  FlashStageContext,
} from '../types';

export const manifest: FlashMovieManifest = {
  id: 'timemachine',
  name: 'Time Machine',
  version: '1.0.0',
  description:
    'Vector Time Machine on lunar surface with parallax starfield and 3-button flight controls.',
  author: 'Goldlabel°',
  stage: {
    width: '100%',
    height: '100%',
    aspectRatio: '16/9',
    backgroundColor: '#04070E',
    fps: 60,
  },
  defaultProps: {
    theme: 'dark',
    interactive: true,
    showSignpost: true,
    autoPlay: true,
    loop: true,
    speed: 1,
  },
};

export function mount(context: FlashStageContext): FlashMovieInstance {
  const container = context.container;
  const root: Root = createRoot(container);

  let currentProps: TimemachineProps = {
    ...(manifest.defaultProps as unknown as TimemachineProps),
    ...(context.props as unknown as TimemachineProps),
    onComplete: () => {
      context.onComplete?.();
      context.dispatchEvent('flash:complete', { id: manifest.id });
    },
  };

  const render = (props: TimemachineProps) => {
    root.render(React.createElement(Timemachine, props));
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
        console.warn('[TimemachineMovie] Error during root unmount:', err);
      }
    },
    setProps(newProps: Record<string, unknown>): void {
      currentProps = {
        ...currentProps,
        ...(newProps as unknown as TimemachineProps),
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
