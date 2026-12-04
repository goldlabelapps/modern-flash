import type { CSSProperties } from 'react';

export type ThreeDTownMode = 'light' | 'dark';

export interface TownViewport {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface TownLocation {
  /** Short town or village name (e.g. "Whitby"). */
  name: string;
  /** Full formatted location label (e.g. "Whitby, North Yorkshire, UK"). */
  label: string;
  /** Latitude in decimal degrees. */
  lat: number;
  /** Longitude in decimal degrees. */
  lng: number;
  /** Optional bounding viewport for camera framing. */
  viewport?: TownViewport;
  /** Optional default camera altitude in metres. */
  altitude?: number;
}

export interface TownSuggestion {
  placeId: string;
  primaryText: string;
  secondaryText: string;
  fullText: string;
  lat?: number;
  lng?: number;
}

export interface ThreeDTownProps {
  /**
   * Stage presentation width (defaults to '100%').
   */
  width?: number | string;

  /**
   * Stage presentation height (defaults to '100%').
   */
  height?: number | string;

  /**
   * Optional town query to load immediately; when omitted, starts on the town search screen.
   */
  initialTown?: string;

  /**
   * Google Maps Platform API key for town lookup and Photorealistic 3D Tiles.
   * Defaults to NEXT_PUBLIC_GOOGLE_MAPS_API_KEY / VITE_GOOGLE_MAPS_API_KEY.
   */
  googleApiKey?: string;

  /**
   * Optional Cesium Ion access token for fallback terrain/buildings.
   * Defaults to NEXT_PUBLIC_CESIUM_ION_TOKEN / VITE_CESIUM_ION_TOKEN.
   */
  cesiumIonToken?: string;

  /**
   * Base URL where Cesium static assets (Workers, Assets, Widgets, ThirdParty) are served.
   * Defaults to '/cesium/'.
   */
  cesiumBaseUrl?: string;

  /**
   * Colour mode: 'dark' or 'light'.
   */
  mode?: ThreeDTownMode;

  /**
   * Alias for mode.
   */
  theme?: ThreeDTownMode;

  /**
   * Whether movie automatically begins playback on mount (defaults to true).
   */
  autoPlay?: boolean;

  /**
   * Whether animation sequence loops continuously (defaults to true).
   */
  loop?: boolean;

  /**
   * Timeline playback speed multiplier (defaults to 1).
   */
  speed?: number;

  /**
   * Callback fired whenever the intro/selection sequence completes.
   */
  onComplete?: () => void;

  /**
   * Optional CSS class name attached to outer container.
   */
  className?: string;

  /**
   * Optional inline styles attached to outer container.
   */
  style?: CSSProperties;
}
