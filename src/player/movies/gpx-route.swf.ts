/**
 * Modern Flash GPXRoute Movie (.swf.js)
 *
 * Standalone compiled Flash movie module containing the GPXRoute 3D Cesium
 * MovieClip with overview orbit, flythrough playback, timeline scrubbing,
 * zoom control, and GSAP intro overlay.
 */

import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { GPXRoute } from '../../MovieClips/GPXRoute';
import type { GPXRouteProps } from '../../MovieClips/GPXRoute/types';
import type {
  FlashMovieDefinition,
  FlashMovieInstance,
  FlashMovieManifest,
  FlashStageContext,
} from '../types';

export const manifest: FlashMovieManifest = {
  id: 'gpx-route',
  name: 'GPXRoute 3D Flash Movie',
  version: '1.0.0',
  description:
    'Interactive 3D Cesium GPX route player with overview orbit, flythrough playback, timeline scrubber, and zoom controls.',
  author: 'Goldlabel°',
  stage: {
    width: 1200,
    height: 675,
    aspectRatio: '16/9',
    backgroundColor: '#020617',
    fps: 60,
  },
  defaultProps: {
    width: '100%',
    height: '100%',
    autoPlay: false,
    loop: false,
    speed: 1,
    cesiumBaseUrl: '/cesium/',
  },
};

export function mount(context: FlashStageContext): FlashMovieInstance {
  const container = context.container;
  const root: Root = createRoot(container);

  let currentProps: GPXRouteProps = {
    ...(manifest.defaultProps as unknown as GPXRouteProps),
    ...(context.props as unknown as GPXRouteProps),
    onComplete: () => {
      context.onComplete?.();
      context.dispatchEvent('flash:complete', { id: manifest.id });
    },
  };

  const render = (props: GPXRouteProps) => {
    root.render(React.createElement(GPXRoute, props));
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
        console.warn('[GPXRouteMovie] Error during root unmount:', err);
      }
    },
    setProps(newProps: Record<string, unknown>): void {
      currentProps = {
        ...currentProps,
        ...(newProps as unknown as GPXRouteProps),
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
