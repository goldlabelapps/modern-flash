import type React from 'react';

export type RouteType =
  | 'car'
  | 'motorbike'
  | 'train'
  | 'walk'
  | 'ski'
  | 'boat'
  | 'venue';

export type GPXRouteMode = 'light' | 'dark';

export interface GpxPoint {
  lat: number;
  lon: number;
  ele?: number;
  time?: string;
}

export interface GpxRouteData {
  id?: string;
  title?: string;
  routeType?: RouteType;
  countryCode?: string;
  flag?: string;
  points: GpxPoint[];
  distanceKm?: number;
  startPointName?: string;
  endPointName?: string;
}

export interface CameraProfile {
  trackingRange: number;
  pitchDeg: number;
  pointOrbitRange: number;
  minOverviewRange: number;
}

export interface FlyHandlers {
  flyToStart: () => void;
  flyToFinish: () => void;
  startFlythrough: () => void;
  seek: (progress: number) => void;
  startOverviewOrbit?: () => void;
  stopOverviewOrbit?: () => void;
}

export interface GPXRouteProps {
  /** Width of the MovieClip container (defaults to '100%') */
  width?: number | string;
  /** Height of the MovieClip container (defaults to '100%') */
  height?: number | string;
  /** Optional full route data object */
  route?: GpxRouteData;
  /** GPS track points (falls back to built-in sample route when omitted) */
  points?: GpxPoint[];
  /** Route title */
  title?: string;
  /** Activity / vehicle type controlling camera profile and flythrough speed */
  routeType?: RouteType;
  /** Label for the start marker */
  startPointName?: string;
  /** Label for the finish marker */
  endPointName?: string;
  /** ISO country code for flag badge */
  countryCode?: string;
  /** Explicit flag SVG URL */
  flag?: string;
  /** Total route distance in kilometres */
  totalDistanceKm?: number;
  /** CSS colour string for the 3D track polyline */
  trackColor?: string;
  /** Explicit Cesium Ion access token (falls back to VITE_CESIUM_ION_TOKEN / NEXT_PUBLIC_CESIUM_ION_TOKEN) */
  cesiumIonToken?: string;
  /** Explicit Google Maps API key for Photorealistic 3D Tiles (optional) */
  googleApiKey?: string;
  /** Base URL where Cesium static assets (Workers, Assets, Widgets, ThirdParty) are served */
  cesiumBaseUrl?: string;
  /** Standard Flash MovieClip props */
  autoPlay?: boolean;
  loop?: boolean;
  speed?: number;
  mode?: GPXRouteMode;
  theme?: GPXRouteMode;
  /** Optional right offset override for the bottom-right ShareBtn (e.g. when hosted alongside a sound toggle). */
  shareRightOffset?: string;
  onComplete?: () => void;
  className?: string;
  style?: React.CSSProperties;
}
