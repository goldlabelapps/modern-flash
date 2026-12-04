/**
 * Modern Flash 3D Town Movie (.swf.js)
 *
 * Standalone compiled Flash movie module containing the interactive isometric
 * 3D Town MovieClip with GSAP-driven building construction, animated traffic,
 * rooftop beacons, and day/night mode support.
 */

import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ThreeDTown } from '../../MovieClips/ThreeDTown';
import type { ThreeDTownProps } from '../../MovieClips/ThreeDTown/types';
import type {
  FlashMovieDefinition,
  FlashMovieInstance,
  FlashMovieManifest,
  FlashStageContext,
} from '../types';

export const manifest: FlashMovieManifest = {
  id: '3d-town',
  name: '3D Town Flash Movie',
  version: '1.0.0',
  description:
    'Interactive isometric 3D vector town with staggered GSAP building construction, moving vehicles, rooftop beacons, and day/night skyline modes.',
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
    cesiumBaseUrl: '/cesium/',
  },
};

export function mount(context: FlashStageContext): FlashMovieInstance {
  const container = context.container;
  const root: Root = createRoot(container);

  let currentProps: ThreeDTownProps = {
    ...(manifest.defaultProps as unknown as ThreeDTownProps),
    ...(context.props as unknown as ThreeDTownProps),
    onComplete: () => {
      context.onComplete?.();
      context.dispatchEvent('flash:complete', { id: manifest.id });
    },
  };

  const render = (props: ThreeDTownProps) => {
    root.render(React.createElement(ThreeDTown, props));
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
        console.warn('[ThreeDTownMovie] Error during root unmount:', err);
      }
    },
    setProps(newProps: Record<string, unknown>): void {
      currentProps = {
        ...currentProps,
        ...(newProps as unknown as ThreeDTownProps),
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
