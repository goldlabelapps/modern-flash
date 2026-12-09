import React, { useEffect, useMemo, useRef, useState } from 'react';
import { WORDPRESS_PRESET_COLORS } from '../../themes/wordpress';
import type * as CesiumType from 'cesium';
import type { CameraProfile, FlyHandlers, GpxPoint } from './types';

export interface CesiumRouteStageProps {
  points: GpxPoint[];
  title?: string;
  routeType?: string;
  startPointName?: string;
  endPointName?: string;
  trackColor?: string;
  isStarted?: boolean;
  isOrbitMode?: boolean;
  zoom?: number;
  isOrbitPaused?: boolean;
  cesiumIonToken?: string;
  googleApiKey?: string;
  cesiumBaseUrl?: string;
  onPlayingChange?: (isPlaying: boolean) => void;
  onProgressChange?: (progress: number) => void;
  onRouteComplete?: () => void;
  onFullOrbit?: () => void;
  onReady?: () => void;
  onOrbitStarted?: () => void;
  onRegisterFlyHandlers?: (handlers: FlyHandlers) => void;
}

interface MetaEnv {
  NEXT_PUBLIC_CESIUM_ION_TOKEN?: string;
  VITE_CESIUM_ION_TOKEN?: string;
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?: string;
  VITE_GOOGLE_MAPS_API_KEY?: string;
}

function getEnv(): MetaEnv {
  try {
    return ((import.meta as unknown as { env?: MetaEnv }).env) || {};
  } catch {
    return {};
  }
}

export function resolveCesiumIonToken(explicitToken?: string): string | undefined {
  if (explicitToken?.trim()) return explicitToken.trim();
  const env = getEnv();
  return env.NEXT_PUBLIC_CESIUM_ION_TOKEN || env.VITE_CESIUM_ION_TOKEN;
}

export function resolveGoogleApiKey(explicitKey?: string): string | undefined {
  if (explicitKey?.trim()) return explicitKey.trim();
  const env = getEnv();
  return env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || env.VITE_GOOGLE_MAPS_API_KEY;
}

export const CAMERA_PROFILES: Record<string, CameraProfile> = {
  walk: {
    trackingRange: 200,
    pitchDeg: -30,
    pointOrbitRange: 300,
    minOverviewRange: 450,
  },
  hiking: {
    trackingRange: 200,
    pitchDeg: -30,
    pointOrbitRange: 300,
    minOverviewRange: 450,
  },
  diving: {
    trackingRange: 60,
    pitchDeg: -25,
    pointOrbitRange: 120,
    minOverviewRange: 200,
  },
  boat: {
    trackingRange: 200,
    pitchDeg: -30,
    pointOrbitRange: 300,
    minOverviewRange: 400,
  },
  ski: {
    trackingRange: 160,
    pitchDeg: -28,
    pointOrbitRange: 250,
    minOverviewRange: 350,
  },
  motorbike: {
    trackingRange: 250,
    pitchDeg: -30,
    pointOrbitRange: 350,
    minOverviewRange: 500,
  },
  car: {
    trackingRange: 250,
    pitchDeg: -30,
    pointOrbitRange: 350,
    minOverviewRange: 500,
  },
  train: {
    trackingRange: 300,
    pitchDeg: -30,
    pointOrbitRange: 400,
    minOverviewRange: 600,
  },
};

export function getCameraProfile(routeType?: string): CameraProfile {
  if (!routeType) return CAMERA_PROFILES.car;
  const key = routeType.toLowerCase();
  return CAMERA_PROFILES[key] || CAMERA_PROFILES.car;
}

function getCheckeredFlagCanvasUri(): string {
  const svgString = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
    <line x1="14" y1="8" x2="14" y2="56" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/>
    <circle cx="14" cy="7" r="2.5" fill="#f8fafc"/>
    <rect x="17" y="10" width="12" height="9" fill="#ffffff"/>
    <rect x="29" y="10" width="12" height="9" fill="#000000"/>
    <rect x="41" y="10" width="12" height="9" fill="#ffffff"/>
    <rect x="17" y="19" width="12" height="9" fill="#000000"/>
    <rect x="29" y="19" width="12" height="9" fill="#ffffff"/>
    <rect x="41" y="19" width="12" height="9" fill="#000000"/>
    <rect x="17" y="28" width="12" height="9" fill="#ffffff"/>
    <rect x="29" y="28" width="12" height="9" fill="#000000"/>
    <rect x="41" y="28" width="12" height="9" fill="#ffffff"/>
  </svg>`;
  return `data:image/svg+xml;base64,${btoa(svgString)}`;
}

function getVenueIconUri(): string {
  const svgString = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
    <defs>
      <filter id="venueShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#000000" flood-opacity="0.6"/>
      </filter>
      <linearGradient id="venueGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#10b981"/>
        <stop offset="100%" stop-color="#047857"/>
      </linearGradient>
    </defs>
    <path d="M32 4 C19.85 4 10 13.85 10 26 C10 40.5 32 60 32 60 C32 60 54 40.5 54 26 C54 13.85 44.15 4 32 4 Z"
          fill="url(#venueGrad)" stroke="#ffffff" stroke-width="2" filter="url(#venueShadow)"/>
    <circle cx="32" cy="25" r="14" fill="#0f172a" stroke="#34d399" stroke-width="1.5"/>
    <path d="M23 20 L32 14 L41 20 Z" fill="#34d399"/>
    <rect x="25" y="21.5" width="2" height="7" rx="0.5" fill="#f8fafc"/>
    <rect x="31" y="21.5" width="2" height="7" rx="0.5" fill="#f8fafc"/>
    <rect x="37" y="21.5" width="2" height="7" rx="0.5" fill="#f8fafc"/>
    <rect x="22.5" y="29.5" width="19" height="2" rx="0.5" fill="#34d399"/>
  </svg>`;
  return `data:image/svg+xml;base64,${btoa(svgString)}`;
}

/**
 * Sanitises and cleans GPX track points:
 * 1. Validates that lat and lon are finite numbers within WGS84 bounds.
 * 2. Ensures ele is a finite number (defaulting to 0 if missing).
 * 3. Filters out consecutive duplicate or near-identical coordinates (< 0.1 m)
 *    which would otherwise cause Cesium GroundPolylineGeometry / Hermite
 *    interpolation to divide by zero.
 */
export function sanitizeTrackPoints(points: GpxPoint[]): GpxPoint[] {
  if (!Array.isArray(points) || points.length === 0) return [];

  const validPoints: GpxPoint[] = [];

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (!p) continue;
    const lat = typeof p.lat === 'number' ? p.lat : parseFloat(String(p.lat));
    const lon = typeof p.lon === 'number' ? p.lon : parseFloat(String(p.lon));
    const ele =
      typeof p.ele === 'number' && !isNaN(p.ele)
        ? p.ele
        : p.ele !== undefined
          ? parseFloat(String(p.ele))
          : 0;

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      continue;
    }

    const safeEle = Number.isFinite(ele) ? ele : 0;

    if (validPoints.length > 0) {
      const prev = validPoints[validPoints.length - 1];
      const latDiff = Math.abs(lat - prev.lat);
      const lonDiff = Math.abs(lon - prev.lon);
      if (latDiff < 0.000001 && lonDiff < 0.000001) {
        continue;
      }
    }

    validPoints.push({
      ...p,
      lat,
      lon,
      ele: safeEle,
    });
  }

  if (validPoints.length === 0 && points.length > 0) {
    const p0 = points[0];
    const lat0 = typeof p0?.lat === 'number' ? p0.lat : parseFloat(String(p0?.lat));
    const lon0 = typeof p0?.lon === 'number' ? p0.lon : parseFloat(String(p0?.lon));
    if (Number.isFinite(lat0) && Number.isFinite(lon0)) {
      validPoints.push({
        ...p0,
        lat: lat0,
        lon: lon0,
        ele: typeof p0.ele === 'number' && Number.isFinite(p0.ele) ? p0.ele : 0,
      });
    }
  }

  return validPoints;
}

function calculateBearing(lat1: number, lon1: number, lat2: number, lon2: number): number {
  if (!Number.isFinite(lat1) || !Number.isFinite(lon1) || !Number.isFinite(lat2) || !Number.isFinite(lon2)) {
    return 0;
  }
  const rad = Math.PI / 180;
  const phi1 = lat1 * rad;
  const phi2 = lat2 * rad;
  const deltaLambda = (lon2 - lon1) * rad;
  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);
  let bearing = Math.atan2(y, x);
  if (!Number.isFinite(bearing)) return 0;
  if (bearing < 0) bearing += 2 * Math.PI;
  return bearing;
}

function getInterpolatedPoint(points: GpxPoint[], cumDistances: number[], dist: number) {
  if (!points || points.length === 0) return { lat: 0, lon: 0, ele: 0 };
  if (points.length === 1) return { lat: points[0].lat, lon: points[0].lon, ele: points[0].ele ?? 0 };

  const maxDist = cumDistances[cumDistances.length - 1] || 0;
  const clampedDist = Math.max(0, Math.min(maxDist, Number.isFinite(dist) ? dist : 0));
  let idx = 0;
  while (idx < cumDistances.length - 2 && cumDistances[idx + 1] < clampedDist) {
    idx++;
  }
  const p1 = points[idx];
  const p2 = points[idx + 1] || p1;
  const segDist = (cumDistances[idx + 1] ?? 0) - (cumDistances[idx] ?? 0);
  const t = segDist > 0 ? (clampedDist - cumDistances[idx]) / segDist : 0;
  const safeT = Number.isFinite(t) ? Math.max(0, Math.min(1, t)) : 0;
  return {
    lat: p1.lat + (p2.lat - p1.lat) * safeT,
    lon: p1.lon + (p2.lon - p1.lon) * safeT,
    ele: (p1.ele ?? 0) + ((p2.ele ?? 0) - (p1.ele ?? 0)) * safeT,
  };
}

function getTrackStateAtProgress(
  points: GpxPoint[],
  cumDistances: number[],
  totalMeters: number,
  progress: number
) {
  if (!points || points.length === 0) return null;
  if (points.length === 1 || !Number.isFinite(totalMeters) || totalMeters <= 0) {
    return {
      lat: points[0].lat,
      lon: points[0].lon,
      ele: points[0].ele ?? 0,
      heading: 0,
    };
  }

  const clampedProgress = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const targetDist = clampedProgress * totalMeters;
  const current = getInterpolatedPoint(points, cumDistances, targetDist);

  const lookaheadDist = Math.min(120, Math.max(25, totalMeters * 0.03));
  let targetBearing: number;

  if (targetDist + lookaheadDist <= totalMeters) {
    const ahead = getInterpolatedPoint(points, cumDistances, targetDist + lookaheadDist);
    targetBearing = calculateBearing(current.lat, current.lon, ahead.lat, ahead.lon);
  } else if (targetDist > lookaheadDist) {
    const behind = getInterpolatedPoint(points, cumDistances, targetDist - lookaheadDist);
    targetBearing = calculateBearing(behind.lat, behind.lon, current.lat, current.lon);
  } else {
    const first = points[0];
    const last = points[points.length - 1];
    targetBearing = calculateBearing(first.lat, first.lon, last.lat, last.lon);
  }

  return {
    lat: current.lat,
    lon: current.lon,
    ele: current.ele,
    heading: Number.isFinite(targetBearing) ? targetBearing : 0,
  };
}

export const CesiumRouteStage: React.FC<CesiumRouteStageProps> = ({
  points,
  title,
  routeType,
  startPointName,
  endPointName,
  trackColor = '#10b981',
  isStarted = true,
  isOrbitMode = false,
  zoom = 1,
  isOrbitPaused = false,
  cesiumIonToken,
  googleApiKey,
  cesiumBaseUrl = '/cesium/',
  onPlayingChange,
  onProgressChange,
  onRouteComplete,
  onFullOrbit,
  onReady,
  onOrbitStarted,
  onRegisterFlyHandlers,
}) => {
  const safePoints = useMemo(() => sanitizeTrackPoints(points), [points]);

  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<CesiumType.Viewer | null>(null);
  const cesiumRef = useRef<typeof CesiumType | null>(null);
  const movingEntityRef = useRef<CesiumType.Entity | null>(null);
  const orbitRemoveListenerRef = useRef<(() => void) | null>(null);
  const isOrbitingRef = useRef(false);
  const wasOrbitingRef = useRef(false);
  const isOrbitModeRef = useRef(isOrbitMode);
  const currentHeadingRef = useRef<number | null>(null);
  const latestProgressRef = useRef(0);
  const cumDistancesRef = useRef<number[]>([]);
  const totalMetersRef = useRef<number>(0);
  const hasNotifiedOrbitStartedRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  const zoomRef = useRef(Number.isFinite(zoom) && zoom > 0 ? zoom : 1);
  const isOrbitPausedRef = useRef(isOrbitPaused);
  const currentOrbitTargetRef = useRef<CesiumType.Cartesian3 | null>(null);
  const currentOrbitBaseRangeRef = useRef<number>(0);
  const currentOrbitPitchRef = useRef<number>(0);
  const currentOrbitAngleRef = useRef<number>(0);
  const groundElevationRef = useRef<number | null>(null);

  const onOrbitStartedRef = useRef(onOrbitStarted);
  useEffect(() => {
    onOrbitStartedRef.current = onOrbitStarted;
  }, [onOrbitStarted]);

  const notifyOrbitStarted = React.useCallback(() => {
    if (hasNotifiedOrbitStartedRef.current) return;
    hasNotifiedOrbitStartedRef.current = true;
    onOrbitStartedRef.current?.();
  }, []);

  const onPlayingChangeRef = useRef(onPlayingChange);
  useEffect(() => {
    onPlayingChangeRef.current = onPlayingChange;
  }, [onPlayingChange]);

  const onProgressChangeRef = useRef(onProgressChange);
  useEffect(() => {
    onProgressChangeRef.current = onProgressChange;
  }, [onProgressChange]);

  const onRouteCompleteRef = useRef(onRouteComplete);
  useEffect(() => {
    onRouteCompleteRef.current = onRouteComplete;
  }, [onRouteComplete]);

  const onFullOrbitRef = useRef(onFullOrbit);
  useEffect(() => {
    onFullOrbitRef.current = onFullOrbit;
  }, [onFullOrbit]);

  const onReadyRef = useRef(onReady);
  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  const onRegisterFlyHandlersRef = useRef(onRegisterFlyHandlers);
  useEffect(() => {
    onRegisterFlyHandlersRef.current = onRegisterFlyHandlers;
  }, [onRegisterFlyHandlers]);

  const isStartedRef = useRef(isStarted);
  useEffect(() => {
    isStartedRef.current = isStarted;
  }, [isStarted]);

  useEffect(() => {
    isOrbitModeRef.current = isOrbitMode;
  }, [isOrbitMode]);

  const cameraProfile = useMemo(() => getCameraProfile(routeType), [routeType]);

  const stopOrbit = React.useCallback(() => {
    isOrbitingRef.current = false;
    currentOrbitTargetRef.current = null;
    if (movingEntityRef.current) {
      movingEntityRef.current.show = true;
    }
    if (orbitRemoveListenerRef.current) {
      orbitRemoveListenerRef.current();
      orbitRemoveListenerRef.current = null;
    }
    if (viewerRef.current && !viewerRef.current.isDestroyed()) {
      viewerRef.current.camera.cancelFlight();
      if (cesiumRef.current) {
        viewerRef.current.camera.lookAtTransform(cesiumRef.current.Matrix4.IDENTITY);
      }
    }
  }, []);

  const updateCameraToTrackProgress = React.useCallback(
    (progress: number, smooth = false) => {
      if (isOrbitingRef.current || !viewerRef.current || !cesiumRef.current) return;
      const viewer = viewerRef.current;
      const Cesium = cesiumRef.current;

      const state = getTrackStateAtProgress(
        safePoints,
        cumDistancesRef.current,
        totalMetersRef.current,
        progress
      );
      if (!state) return;

      let appliedHeading = state.heading;

      if (smooth && currentHeadingRef.current !== null) {
        let diff = state.heading - currentHeadingRef.current;
        while (diff < -Math.PI) diff += 2 * Math.PI;
        while (diff > Math.PI) diff -= 2 * Math.PI;

        const dampingFactor = 0.06;
        appliedHeading = currentHeadingRef.current + diff * dampingFactor;
        while (appliedHeading < 0) appliedHeading += 2 * Math.PI;
        while (appliedHeading >= 2 * Math.PI) appliedHeading -= 2 * Math.PI;
      }

      currentHeadingRef.current = appliedHeading;

      let terrainH = Number.isFinite(state.ele) ? state.ele : 0;
      const carto = Cesium.Cartographic.fromDegrees(state.lon, state.lat);
      if (viewer.scene?.globe) {
        const sampledH = viewer.scene.globe.getHeight(carto);
        if (typeof sampledH === 'number' && Number.isFinite(sampledH)) {
          terrainH = Math.max(terrainH, sampledH);
        }
      }

      let targetCenter: CesiumType.Cartesian3 | undefined;
      if (movingEntityRef.current && movingEntityRef.current.position && viewer.clock) {
        const entityPos = movingEntityRef.current.position.getValue(viewer.clock.currentTime);
        if (
          entityPos &&
          Number.isFinite(entityPos.x) &&
          Number.isFinite(entityPos.y) &&
          Number.isFinite(entityPos.z)
        ) {
          const entityCarto = Cesium.Cartographic.fromCartesian(entityPos);
          if (entityCarto.height < terrainH) {
            targetCenter = Cesium.Cartesian3.fromDegrees(state.lon, state.lat, terrainH + 2);
          } else {
            targetCenter = entityPos;
          }
        }
      }

      if (!targetCenter) {
        targetCenter = Cesium.Cartesian3.fromDegrees(state.lon, state.lat, terrainH + 2);
      }

      if (
        !targetCenter ||
        !Number.isFinite(targetCenter.x) ||
        !Number.isFinite(targetCenter.y) ||
        !Number.isFinite(targetCenter.z)
      ) {
        return;
      }

      const safeZoom = Number.isFinite(zoomRef.current) && zoomRef.current > 0 ? zoomRef.current : 1;
      const effectiveRange = Math.max(20, cameraProfile.trackingRange / safeZoom);

      viewer.camera.lookAt(
        targetCenter,
        new Cesium.HeadingPitchRange(
          appliedHeading,
          Cesium.Math.toRadians(cameraProfile.pitchDeg),
          effectiveRange
        )
      );
    },
    [safePoints, cameraProfile]
  );

  const updateCameraToTrackProgressRef = useRef(updateCameraToTrackProgress);
  useEffect(() => {
    updateCameraToTrackProgressRef.current = updateCameraToTrackProgress;
  }, [updateCameraToTrackProgress]);

  const startOrbiting = React.useCallback(
    (
      targetCenter: CesiumType.Cartesian3,
      range: number,
      pitch: number,
      initialHeading: number,
      onOneOrbitComplete?: () => void
    ) => {
      if (!viewerRef.current || !cesiumRef.current) return;
      if (
        !targetCenter ||
        !Number.isFinite(targetCenter.x) ||
        !Number.isFinite(targetCenter.y) ||
        !Number.isFinite(targetCenter.z)
      ) {
        return;
      }
      const viewer = viewerRef.current;
      const Cesium = cesiumRef.current;

      stopOrbit();
      isOrbitingRef.current = true;
      currentOrbitTargetRef.current = targetCenter;
      currentOrbitBaseRangeRef.current = range;
      currentOrbitPitchRef.current = pitch;
      currentOrbitAngleRef.current = initialHeading;

      if (movingEntityRef.current) {
        movingEntityRef.current.show = false;
      }

      let angle = initialHeading;
      let rotatedRadians = 0;
      let hasCompletedFullOrbit = false;
      const startTime = Date.now();
      let pauseAccumulatedMs = 0;
      let lastFrameTime = Date.now();
      const pauseDurationMs = 600;
      const rampDurationMs = 1200;

      const removeListener = viewer.scene.preRender.addEventListener(() => {
        if (viewer.isDestroyed()) return;
        const now = Date.now();
        const delta = now - lastFrameTime;
        lastFrameTime = now;

        const safeZoom = Number.isFinite(zoomRef.current) && zoomRef.current > 0 ? zoomRef.current : 1;
        let effectiveRange = Math.max(30, currentOrbitBaseRangeRef.current / safeZoom);

        if (safePoints.length === 1 && viewer.scene?.globe) {
          const carto = Cesium.Cartographic.fromDegrees(safePoints[0].lon, safePoints[0].lat);
          const h = viewer.scene.globe.getHeight(carto);
          if (
            h !== undefined &&
            Number.isFinite(h) &&
            h !== 0 &&
            (groundElevationRef.current === null || Math.abs(h - groundElevationRef.current) > 0.5)
          ) {
            groundElevationRef.current = h;
            currentOrbitTargetRef.current = Cesium.Cartesian3.fromDegrees(
              safePoints[0].lon,
              safePoints[0].lat,
              h + 8
            );
          }
        }

        const center = currentOrbitTargetRef.current || targetCenter;
        if (
          !center ||
          !Number.isFinite(center.x) ||
          !Number.isFinite(center.y) ||
          !Number.isFinite(center.z)
        ) {
          return;
        }

        if (viewer.scene?.globe) {
          const camCarto = Cesium.Cartographic.fromCartesian(viewer.camera.positionWC);
          if (camCarto) {
            const terrainH = viewer.scene.globe.getHeight(camCarto);
            if (typeof terrainH === 'number' && Number.isFinite(terrainH)) {
              const centerCarto = Cesium.Cartographic.fromCartesian(center);
              const centerH = centerCarto ? centerCarto.height : 0;
              const sinPitch = Math.sin(Math.abs(pitch));
              if (sinPitch > 0.05) {
                const minRequiredRange = (terrainH + 35 - centerH) / sinPitch;
                if (minRequiredRange > effectiveRange) {
                  effectiveRange = Math.min(effectiveRange * 3, minRequiredRange);
                }
              }
            }
          }
        }

        if (isOrbitPausedRef.current) {
          pauseAccumulatedMs += delta;
          viewer.camera.lookAt(
            center,
            new Cesium.HeadingPitchRange(angle, pitch, effectiveRange)
          );
          return;
        }

        const elapsed = now - startTime - pauseAccumulatedMs;

        if (elapsed < pauseDurationMs) {
          viewer.camera.lookAt(
            center,
            new Cesium.HeadingPitchRange(angle, pitch, effectiveRange)
          );
          return;
        }

        const rampProgress = Math.min(1, (elapsed - pauseDurationMs) / rampDurationMs);
        const speedFactor = rampProgress * rampProgress;

        const step = Cesium.Math.toRadians(0.08 * speedFactor);
        angle += step;
        currentOrbitAngleRef.current = angle;
        rotatedRadians += step;

        if (!hasCompletedFullOrbit && rotatedRadians >= 2 * Math.PI) {
          hasCompletedFullOrbit = true;
          onOneOrbitComplete?.();
        }

        viewer.camera.lookAt(
          center,
          new Cesium.HeadingPitchRange(angle, pitch, effectiveRange)
        );
      });

      orbitRemoveListenerRef.current = () => {
        removeListener();
        if (viewer && !viewer.isDestroyed()) {
          viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);
        }
      };
    },
    [stopOrbit, safePoints]
  );

  const overviewOrbit = React.useCallback(() => {
    if (!viewerRef.current || !cesiumRef.current || !safePoints || safePoints.length === 0) return;
    const viewer = viewerRef.current;
    const Cesium = cesiumRef.current;

    viewer.trackedEntity = undefined;
    if (viewer.clock) {
      viewer.clock.shouldAnimate = false;
    }
    stopOrbit();
    isOrbitingRef.current = true;
    if (movingEntityRef.current) {
      movingEntityRef.current.show = false;
    }
    viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);

    const isSinglePoint = safePoints.length === 1;
    let initialElevation = Number.isFinite(safePoints[0].ele) ? (safePoints[0].ele as number) : 0;
    if (viewer.scene?.globe) {
      const carto = Cesium.Cartographic.fromDegrees(safePoints[0].lon, safePoints[0].lat);
      const h = viewer.scene.globe.getHeight(carto);
      if (h !== undefined && Number.isFinite(h) && h !== 0) {
        initialElevation = h;
        groundElevationRef.current = h;
      }
    }
    const venueElevation = groundElevationRef.current ?? initialElevation;

    const positions = safePoints.map((p) =>
      Cesium.Cartesian3.fromDegrees(
        p.lon,
        p.lat,
        isSinglePoint ? venueElevation : (Number.isFinite(p.ele) ? (p.ele as number) : 0)
      )
    );

    const rawCenter =
      isSinglePoint || positions.length < 2
        ? Cesium.Cartesian3.fromDegrees(safePoints[0].lon, safePoints[0].lat, venueElevation + 8)
        : Cesium.BoundingSphere.fromPoints(positions).center;

    if (
      !rawCenter ||
      !Number.isFinite(rawCenter.x) ||
      !Number.isFinite(rawCenter.y) ||
      !Number.isFinite(rawCenter.z)
    ) {
      return;
    }

    const boundingSphere =
      isSinglePoint || positions.length < 2
        ? new Cesium.BoundingSphere(rawCenter, 50)
        : Cesium.BoundingSphere.fromPoints(positions);

    const safeRadius =
      Number.isFinite(boundingSphere.radius) && boundingSphere.radius > 0
        ? boundingSphere.radius
        : 50;

    const centerCarto = Cesium.Cartographic.fromCartesian(boundingSphere.center);
    let surfaceElevation = 0;
    if (viewer.scene?.globe) {
      const sampledH = viewer.scene.globe.getHeight(centerCarto);
      if (typeof sampledH === 'number' && Number.isFinite(sampledH) && sampledH !== 0) {
        surfaceElevation = sampledH;
      }
    }
    const maxEle = safePoints.reduce(
      (max, p) => Math.max(max, Number.isFinite(p.ele) ? (p.ele as number) : 0),
      0
    );
    const targetElevation = Math.max(surfaceElevation, maxEle, centerCarto.height) + (isSinglePoint ? 8 : 20);
    const targetCenter = Cesium.Cartesian3.fromRadians(
      centerCarto.longitude,
      centerCarto.latitude,
      targetElevation
    );

    const adjustedBoundingSphere = new Cesium.BoundingSphere(targetCenter, safeRadius);

    const currentHeading = Number.isFinite(viewer.camera.heading) ? viewer.camera.heading : 0;
    const pitch = Cesium.Math.toRadians(isSinglePoint ? -28 : -35);
    const range =
      isSinglePoint || positions.length < 2
        ? 400
        : Math.max(safeRadius * 2.2, cameraProfile.minOverviewRange);
    const safeZoom = Number.isFinite(zoomRef.current) && zoomRef.current > 0 ? zoomRef.current : 1;
    const effectiveRange = Math.max(20, range / safeZoom);

    viewer.camera.flyToBoundingSphere(adjustedBoundingSphere, {
      offset: new Cesium.HeadingPitchRange(currentHeading, pitch, effectiveRange),
      duration: 2.2,
      easingFunction: Cesium.EasingFunction.CUBIC_OUT,
      complete: () => {
        if (!isOrbitingRef.current || isStartedRef.current || !isOrbitModeRef.current) return;
        startOrbiting(targetCenter, range, pitch, currentHeading, () => {
          onFullOrbitRef.current?.();
        });
        const v = viewerRef.current;
        if (v?.scene?.globe) {
          if (v.scene.globe.tilesLoaded) {
            notifyOrbitStarted();
          } else if (v.scene.globe.tileLoadProgressEvent) {
            const timer = setTimeout(notifyOrbitStarted, 2500);
            const removeTileListener = v.scene.globe.tileLoadProgressEvent.addEventListener((count: number) => {
              if (count === 0) {
                clearTimeout(timer);
                removeTileListener();
                notifyOrbitStarted();
              }
            });
          } else {
            notifyOrbitStarted();
          }
        } else {
          notifyOrbitStarted();
        }
      },
      cancel: () => {
        // Cancelled flight should not initiate orbit
      },
    });
  }, [safePoints, stopOrbit, startOrbiting, notifyOrbitStarted, cameraProfile]);

  const revertFromOrbit = React.useCallback(() => {
    if (!viewerRef.current || !cesiumRef.current || !safePoints || safePoints.length === 0) return;
    const viewer = viewerRef.current;
    const Cesium = cesiumRef.current;

    stopOrbit();
    viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);

    const currentProg = latestProgressRef.current;
    const state = getTrackStateAtProgress(
      safePoints,
      cumDistancesRef.current,
      totalMetersRef.current,
      currentProg
    );

    if (state) {
      let terrainH = Number.isFinite(state.ele) ? state.ele : 0;
      const carto = Cesium.Cartographic.fromDegrees(state.lon, state.lat);
      if (viewer.scene?.globe) {
        const sampledH = viewer.scene.globe.getHeight(carto);
        if (typeof sampledH === 'number' && Number.isFinite(sampledH)) {
          terrainH = Math.max(terrainH, sampledH);
        }
      }

      let targetCenter: CesiumType.Cartesian3 | undefined;
      if (movingEntityRef.current && movingEntityRef.current.position && viewer.clock) {
        const entityPos = movingEntityRef.current.position.getValue(viewer.clock.currentTime);
        if (
          entityPos &&
          Number.isFinite(entityPos.x) &&
          Number.isFinite(entityPos.y) &&
          Number.isFinite(entityPos.z)
        ) {
          const entityCarto = Cesium.Cartographic.fromCartesian(entityPos);
          if (entityCarto.height < terrainH) {
            targetCenter = Cesium.Cartesian3.fromDegrees(state.lon, state.lat, terrainH + 2);
          } else {
            targetCenter = entityPos;
          }
        }
      }
      if (!targetCenter) {
        targetCenter = Cesium.Cartesian3.fromDegrees(state.lon, state.lat, terrainH + 2);
      }
      if (
        !targetCenter ||
        !Number.isFinite(targetCenter.x) ||
        !Number.isFinite(targetCenter.y) ||
        !Number.isFinite(targetCenter.z)
      ) {
        return;
      }
      const boundingSphere = new Cesium.BoundingSphere(targetCenter, 50);
      const safeZoom = Number.isFinite(zoomRef.current) && zoomRef.current > 0 ? zoomRef.current : 1;
      const effectiveRange = Math.max(20, cameraProfile.trackingRange / safeZoom);
      viewer.camera.flyToBoundingSphere(boundingSphere, {
        offset: new Cesium.HeadingPitchRange(
          state.heading,
          Cesium.Math.toRadians(cameraProfile.pitchDeg),
          effectiveRange
        ),
        duration: 1.8,
        easingFunction: Cesium.EasingFunction.CUBIC_OUT,
        complete: () => {
          currentHeadingRef.current = state.heading;
          updateCameraToTrackProgressRef.current?.(currentProg, false);
        },
        cancel: () => {
          currentHeadingRef.current = state.heading;
          updateCameraToTrackProgressRef.current?.(currentProg, false);
        },
      });
    }
  }, [safePoints, stopOrbit, cameraProfile]);

  const flyToPointAndOrbit = React.useCallback(
    (targetPoint: GpxPoint) => {
      if (!viewerRef.current || !cesiumRef.current || !targetPoint) return;
      const viewer = viewerRef.current;
      const Cesium = cesiumRef.current;

      viewer.trackedEntity = undefined;
      if (viewer.clock) {
        viewer.clock.shouldAnimate = false;
      }
      stopOrbit();
      isOrbitingRef.current = true;
      if (movingEntityRef.current) {
        movingEntityRef.current.show = false;
      }
      viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);

      let targetEle = Number.isFinite(targetPoint.ele) ? (targetPoint.ele as number) : 0;
      const targetCarto = Cesium.Cartographic.fromDegrees(targetPoint.lon, targetPoint.lat);
      if (viewer.scene?.globe) {
        const sampledH = viewer.scene.globe.getHeight(targetCarto);
        if (typeof sampledH === 'number' && Number.isFinite(sampledH)) {
          targetEle = Math.max(targetEle, sampledH);
        }
      }

      const targetPos = Cesium.Cartesian3.fromDegrees(
        targetPoint.lon,
        targetPoint.lat,
        targetEle + 2
      );

      if (
        !targetPos ||
        !Number.isFinite(targetPos.x) ||
        !Number.isFinite(targetPos.y) ||
        !Number.isFinite(targetPos.z)
      ) {
        return;
      }

      const currentHeading = Number.isFinite(viewer.camera.heading) ? viewer.camera.heading : 0;
      const pitch = Cesium.Math.toRadians(cameraProfile.pitchDeg);
      const range = cameraProfile.pointOrbitRange;
      const safeZoom = Number.isFinite(zoomRef.current) && zoomRef.current > 0 ? zoomRef.current : 1;
      const effectiveRange = Math.max(20, range / safeZoom);
      const boundingSphere = new Cesium.BoundingSphere(targetPos, 50);

      viewer.camera.flyToBoundingSphere(boundingSphere, {
        offset: new Cesium.HeadingPitchRange(currentHeading, pitch, effectiveRange),
        duration: 4.4,
        easingFunction: Cesium.EasingFunction.CUBIC_OUT,
        complete: () => {
          if (!isOrbitingRef.current || isStartedRef.current || !isOrbitModeRef.current) return;
          startOrbiting(targetPos, range, pitch, currentHeading);
        },
        cancel: () => {
          // Cancelled flight should not initiate orbit
        },
      });
    },
    [stopOrbit, startOrbiting, cameraProfile]
  );

  useEffect(() => {
    const safeZoom = Number.isFinite(zoom) && zoom > 0 ? zoom : 1;
    zoomRef.current = safeZoom;
    if (!viewerRef.current || !cesiumRef.current) return;
    if (!isOrbitingRef.current) {
      updateCameraToTrackProgressRef.current?.(latestProgressRef.current, false);
      viewerRef.current.scene?.requestRender?.();
    } else if (currentOrbitTargetRef.current) {
      const effectiveRange = Math.max(20, currentOrbitBaseRangeRef.current / safeZoom);
      viewerRef.current.camera.lookAt(
        currentOrbitTargetRef.current,
        new cesiumRef.current.HeadingPitchRange(
          currentOrbitAngleRef.current,
          currentOrbitPitchRef.current,
          effectiveRange
        )
      );
      viewerRef.current.scene?.requestRender?.();
    }
  }, [zoom]);

  useEffect(() => {
    isOrbitPausedRef.current = isOrbitPaused;
    if (isOrbitPaused && viewerRef.current) {
      viewerRef.current.camera.cancelFlight();
    }
  }, [isOrbitPaused]);

  const startFlythrough = React.useCallback(() => {
    if (!viewerRef.current || !cesiumRef.current || !safePoints || safePoints.length === 0) return;
    const viewer = viewerRef.current;
    const Cesium = cesiumRef.current;

    stopOrbit();
    if (movingEntityRef.current) {
      movingEntityRef.current.show = true;
    }
    viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);

    if (viewer.clock && viewer.clock.startTime) {
      viewer.clock.currentTime = viewer.clock.startTime.clone();
      viewer.clock.shouldAnimate = true;
    }

    currentHeadingRef.current = null;
    latestProgressRef.current = 0;
    updateCameraToTrackProgressRef.current?.(0, false);
  }, [safePoints, stopOrbit]);

  const seek = React.useCallback(
    (progress: number) => {
      if (!viewerRef.current || !cesiumRef.current) return;
      const viewer = viewerRef.current;
      const Cesium = cesiumRef.current;
      if (!viewer.clock || !viewer.clock.startTime || !viewer.clock.stopTime) return;

      stopOrbit();
      if (movingEntityRef.current) {
        movingEntityRef.current.show = true;
      }
      const total = Cesium.JulianDate.secondsDifference(viewer.clock.stopTime, viewer.clock.startTime);
      const safeProgress = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
      const targetSec = safeProgress * (Number.isFinite(total) && total > 0 ? total : 0);
      viewer.clock.currentTime = Cesium.JulianDate.addSeconds(
        viewer.clock.startTime,
        targetSec,
        new Cesium.JulianDate()
      );

      currentHeadingRef.current = null;
      latestProgressRef.current = safeProgress;
      updateCameraToTrackProgressRef.current?.(safeProgress, false);
      viewer.scene?.requestRender?.();
    },
    [stopOrbit]
  );

  useEffect(() => {
    if (onRegisterFlyHandlersRef.current && safePoints && safePoints.length > 0) {
      onRegisterFlyHandlersRef.current({
        flyToStart: () => flyToPointAndOrbit(safePoints[0]),
        flyToFinish: () => flyToPointAndOrbit(safePoints[safePoints.length - 1]),
        startFlythrough,
        seek,
        startOverviewOrbit: overviewOrbit,
        stopOverviewOrbit: stopOrbit,
      });
    }
  }, [safePoints, flyToPointAndOrbit, startFlythrough, seek, overviewOrbit, stopOrbit]);

  useEffect(() => {
    if (!viewerRef.current || !cesiumRef.current) return;

    if (isOrbitMode) {
      if (movingEntityRef.current) {
        movingEntityRef.current.show = false;
      }
      wasOrbitingRef.current = true;
      overviewOrbit();
    } else if (wasOrbitingRef.current) {
      wasOrbitingRef.current = false;
      if (movingEntityRef.current) {
        movingEntityRef.current.show = true;
      }
      if (isStartedRef.current) {
        stopOrbit();
        updateCameraToTrackProgressRef.current?.(latestProgressRef.current, false);
      } else {
        revertFromOrbit();
      }
    }
  }, [isOrbitMode, overviewOrbit, revertFromOrbit, stopOrbit]);

  useEffect(() => {
    if (!containerRef.current || !safePoints || safePoints.length === 0) return;

    let viewer: CesiumType.Viewer | null = null;
    let isCancelled = false;
    let cleanupContextListeners: (() => void) | null = null;
    let resizeObserver: ResizeObserver | null = null;

    async function initCesium() {
      if (!containerRef.current) return;

      (window as unknown as { CESIUM_BASE_URL?: string }).CESIUM_BASE_URL = cesiumBaseUrl;

      const [Cesium] = await Promise.all([
        import('cesium'),
        import('cesium/Build/Cesium/Widgets/widgets.css'),
      ]);

      if (isCancelled || !containerRef.current) return;
      cesiumRef.current = Cesium;

      const resolvedToken = resolveCesiumIonToken(cesiumIonToken);
      if (resolvedToken) {
        Cesium.Ion.defaultAccessToken = resolvedToken;
      }

      const resolvedGoogleKey = resolveGoogleApiKey(googleApiKey);
      if (resolvedGoogleKey) {
        Cesium.GoogleMaps.defaultApiKey = resolvedGoogleKey;
      }

      viewer = new Cesium.Viewer(containerRef.current, {
        animation: false,
        timeline: false,
        baseLayerPicker: false,
        fullscreenButton: false,
        geocoder: false,
        homeButton: false,
        infoBox: false,
        sceneModePicker: false,
        selectionIndicator: false,
        navigationHelpButton: false,
        creditContainer: document.createElement('div'),
        terrain: resolvedToken ? Cesium.Terrain.fromWorldTerrain() : undefined,
        showRenderLoopErrors: false,
      });
      viewerRef.current = viewer;

      // Ensure the canvas always matches the container dimensions even if external widgets.css is absent
      viewer.resize();
      if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
        resizeObserver = new ResizeObserver(() => {
          if (viewer && !viewer.isDestroyed()) {
            viewer.resize();
          }
        });
        resizeObserver.observe(containerRef.current);
      }

      // Ensure base imagery is present when no Ion token is configured
      if (!resolvedToken && viewer.imageryLayers.length === 0) {
        try {
          const osmImagery = new Cesium.OpenStreetMapImageryProvider({
            url: 'https://tile.openstreetmap.org/',
          });
          viewer.imageryLayers.addImageryProvider(osmImagery);
        } catch (imgErr) {
          console.warn('[GPXRoute] Imagery fallback warning:', imgErr);
        }
      }

      viewer.scene.renderError.addEventListener((_scene, err) => {
        console.warn('[GPXRoute] Cesium render loop error intercepted:', err);
      });

      const canvas = viewer.scene.canvas;
      const handleContextLost = (event: Event) => {
        event.preventDefault();
        if (viewer && !viewer.isDestroyed()) {
          viewer.useDefaultRenderLoop = false;
        }
        console.warn('[GPXRoute] Cesium WebGL context lost; pausing render loop.');
      };
      const handleContextRestored = () => {
        if (viewer && !viewer.isDestroyed()) {
          viewer.useDefaultRenderLoop = true;
        }
      };
      if (canvas) {
        canvas.addEventListener('webglcontextlost', handleContextLost);
        canvas.addEventListener('webglcontextrestored', handleContextRestored);
        cleanupContextListeners = () => {
          canvas.removeEventListener('webglcontextlost', handleContextLost);
          canvas.removeEventListener('webglcontextrestored', handleContextRestored);
        };
      }

      viewer.scene.screenSpaceCameraController.enableInputs = false;
      viewer.scene.screenSpaceCameraController.enableRotate = false;
      viewer.scene.screenSpaceCameraController.enableTranslate = false;
      viewer.scene.screenSpaceCameraController.enableZoom = false;
      viewer.scene.screenSpaceCameraController.enableTilt = false;
      viewer.scene.screenSpaceCameraController.enableLook = false;

      if (viewer.cesiumWidget?.creditContainer) {
        (viewer.cesiumWidget.creditContainer as HTMLElement).style.display = 'none';
      }

      const hiddenSelectors = [
        '.cesium-viewer-timelineContainer',
        '.cesium-viewer-animationContainer',
        '.cesium-viewer-bottom',
        '.cesium-viewer-toolbar',
        '.cesium-credit-logoContainer',
        '.cesium-widget-credits',
      ];
      hiddenSelectors.forEach((selector) => {
        const el = containerRef.current?.querySelector(selector);
        if (el) {
          (el as HTMLElement).style.display = 'none';
        }
      });

      viewer.scene.globe.depthTestAgainstTerrain = true;

      const positions = safePoints.map((p) =>
        Cesium.Cartesian3.fromDegrees(p.lon, p.lat, p.ele ?? 0)
      );

      if (positions.length >= 2) {
        viewer.entities.add({
          name: title || 'GPX Route Flythrough',
          polyline: {
            positions,
            width: 5,
            material: new Cesium.PolylineGlowMaterialProperty({
              glowPower: 0.2,
              taperPower: 0.5,
              color: Cesium.Color.fromCssColorString(trackColor),
            }),
            clampToGround: true,
          },
        });
      }

      const isVenue = safePoints.length === 1 || routeType === 'venue';
      const markerImage = isVenue ? getVenueIconUri() : getCheckeredFlagCanvasUri();

      viewer.entities.add({
        name: isVenue ? (startPointName || 'Venue') : 'Start Point',
        position: positions[0],
        billboard: {
          image: markerImage,
          width: isVenue ? 42 : 36,
          height: isVenue ? 42 : 36,
          horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
          verticalOrigin: isVenue ? Cesium.VerticalOrigin.BOTTOM : Cesium.VerticalOrigin.CENTER,
          heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
        },
        label: (startPointName || (isVenue ? 'Venue' : undefined))
          ? {
              text: startPointName || 'Venue',
              font: '600 12px Inter, system-ui, sans-serif',
              style: Cesium.LabelStyle.FILL_AND_OUTLINE,
              fillColor: Cesium.Color.fromCssColorString(isVenue ? '#ffffff' : '#34d399'),
              outlineColor: Cesium.Color.fromCssColorString(
                isVenue ? 'rgba(15, 23, 42, 0.8)' : 'rgba(16, 185, 129, 0.35)'
              ),
              outlineWidth: 1,
              showBackground: true,
              backgroundColor: Cesium.Color.fromCssColorString('rgba(15, 23, 42, 0.9)'),
              backgroundPadding: new Cesium.Cartesian2(12, 6),
              horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
              verticalOrigin: Cesium.VerticalOrigin.CENTER,
              pixelOffset: new Cesium.Cartesian2(24, isVenue ? -21 : 0),
              heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
            }
          : undefined,
      });

      if (positions.length > 1) {
        viewer.entities.add({
          name: 'Finish Point',
          position: positions[positions.length - 1],
          billboard: {
            image: getCheckeredFlagCanvasUri(),
            width: 36,
            height: 36,
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            verticalOrigin: Cesium.VerticalOrigin.CENTER,
            heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
          },
          label: endPointName
            ? {
                text: endPointName,
                font: '600 12px Inter, system-ui, sans-serif',
                style: Cesium.LabelStyle.FILL_AND_OUTLINE,
                fillColor: Cesium.Color.fromCssColorString('#34d399'),
                outlineColor: Cesium.Color.fromCssColorString('rgba(16, 185, 129, 0.35)'),
                outlineWidth: 1,
                showBackground: true,
                backgroundColor: Cesium.Color.fromCssColorString('rgba(15, 23, 42, 0.9)'),
                backgroundPadding: new Cesium.Cartesian2(12, 6),
                horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
                verticalOrigin: Cesium.VerticalOrigin.CENTER,
                pixelOffset: new Cesium.Cartesian2(24, 0),
                heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
              }
            : undefined,
        });
      }

      const smoothedElevations = safePoints.map((p, idx) => {
        const windowSize = 9;
        const half = Math.floor(windowSize / 2);
        let sum = 0;
        let count = 0;
        for (let i = idx - half; i <= idx + half; i++) {
          if (i >= 0 && i < safePoints.length) {
            const ele =
              typeof safePoints[i].ele === 'number' && Number.isFinite(safePoints[i].ele)
                ? (safePoints[i].ele as number)
                : 0;
            sum += ele;
            count++;
          }
        }
        return count > 0 ? sum / count : (Number.isFinite(p.ele) ? (p.ele as number) : 0);
      });

      const property = new Cesium.SampledPositionProperty();
      const startJulianDate = Cesium.JulianDate.now();

      if (safePoints.length >= 3) {
        property.setInterpolationOptions({
          interpolationDegree: 2,
          interpolationAlgorithm: Cesium.HermitePolynomialApproximation,
        });
      } else if (safePoints.length === 2) {
        property.setInterpolationOptions({
          interpolationDegree: 1,
          interpolationAlgorithm: Cesium.LinearApproximation,
        });
      }

      const SPEED_PROFILES: Record<string, { targetSpeedMps: number; targetDurationSec: number }> = {
        walk: { targetSpeedMps: 6, targetDurationSec: 180 },
        diving: { targetSpeedMps: 5, targetDurationSec: 180 },
        boat: { targetSpeedMps: 10, targetDurationSec: 160 },
        ski: { targetSpeedMps: 20, targetDurationSec: 120 },
        train: { targetSpeedMps: 30, targetDurationSec: 90 },
        motorbike: { targetSpeedMps: 30, targetDurationSec: 90 },
        car: { targetSpeedMps: 35, targetDurationSec: 90 },
      };

      const profile = SPEED_PROFILES[routeType || 'car'] || SPEED_PROFILES.car;

      const cumDistances: number[] = [0];
      for (let i = 1; i < safePoints.length; i++) {
        const p1 = safePoints[i - 1];
        const p2 = safePoints[i];
        const dLat = (p2.lat - p1.lat) * 111000;
        const dLon = (p2.lon - p1.lon) * 111000 * Math.cos((((p1.lat + p2.lat) / 2) * Math.PI) / 180);
        const distM = Math.sqrt(dLat * dLat + dLon * dLon);
        cumDistances.push(cumDistances[i - 1] + (Number.isFinite(distM) ? distM : 0));
      }
      const totalMeters = cumDistances[cumDistances.length - 1] || 0;
      cumDistancesRef.current = cumDistances;
      totalMetersRef.current = totalMeters;

      const totalDurationSeconds = Math.max(
        profile.targetDurationSec,
        totalMeters > 0 ? totalMeters / profile.targetSpeedMps : profile.targetDurationSec
      );

      safePoints.forEach((p, idx) => {
        const progress = totalMeters > 0 ? cumDistances[idx] / totalMeters : idx / Math.max(1, safePoints.length - 1);
        const offsetSec = (Number.isFinite(progress) ? progress : 0) * totalDurationSeconds;
        const time = Cesium.JulianDate.addSeconds(startJulianDate, offsetSec, new Cesium.JulianDate());
        const pos = Cesium.Cartesian3.fromDegrees(p.lon, p.lat, smoothedElevations[idx] || 0);
        property.addSample(time, pos);
      });

      viewer.clock.multiplier = 1;

      const stopJulianDate = Cesium.JulianDate.addSeconds(startJulianDate, totalDurationSeconds, new Cesium.JulianDate());
      viewer.clock.startTime = startJulianDate.clone();
      viewer.clock.stopTime = stopJulianDate.clone();
      viewer.clock.currentTime = startJulianDate.clone();
      viewer.clock.clockRange = Cesium.ClockRange.CLAMPED;

      const hasVelocityOrientation = safePoints.length >= 2 && totalMeters > 0;
      const movingEntity = viewer.entities.add({
        name: 'Route Position',
        show: !isOrbitModeRef.current,
        position: property,
        orientation: hasVelocityOrientation ? new Cesium.VelocityOrientationProperty(property) : undefined,
      });
      movingEntityRef.current = movingEntity;

      viewer.clock.shouldAnimate = Boolean(isStartedRef.current);

      currentHeadingRef.current = null;
      if (isOrbitModeRef.current) {
        overviewOrbit();
      } else {
        updateCameraToTrackProgressRef.current?.(0, false);
        setTimeout(notifyOrbitStarted, 800);
      }

      const terrainProvider = viewer.scene?.terrainProvider || viewer.terrainProvider;
      const cartographics = safePoints.map((p, idx) =>
        Cesium.Cartographic.fromDegrees(p.lon, p.lat, smoothedElevations[idx] || 0)
      );

      if (terrainProvider && typeof Cesium.sampleTerrainMostDetailed === 'function') {
        Cesium.sampleTerrainMostDetailed(terrainProvider, cartographics)
          .then((updatedCartos) => {
            if (isCancelled || !viewerRef.current || !movingEntityRef.current) return;
            if (
              safePoints.length === 1 &&
              updatedCartos &&
              updatedCartos[0] &&
              typeof updatedCartos[0].height === 'number' &&
              Number.isFinite(updatedCartos[0].height)
            ) {
              const accurateGround = updatedCartos[0].height;
              groundElevationRef.current = accurateGround;
              currentOrbitTargetRef.current = Cesium.Cartesian3.fromDegrees(
                safePoints[0].lon,
                safePoints[0].lat,
                accurateGround + 8
              );
            }
            const accurateProperty = new Cesium.SampledPositionProperty();
            if (safePoints.length >= 3) {
              accurateProperty.setInterpolationOptions({
                interpolationDegree: 2,
                interpolationAlgorithm: Cesium.HermitePolynomialApproximation,
              });
            } else if (safePoints.length === 2) {
              accurateProperty.setInterpolationOptions({
                interpolationDegree: 1,
                interpolationAlgorithm: Cesium.LinearApproximation,
              });
            }

            safePoints.forEach((p, idx) => {
              const progress = totalMeters > 0 ? cumDistances[idx] / totalMeters : idx / Math.max(1, safePoints.length - 1);
              const offsetSec = (Number.isFinite(progress) ? progress : 0) * totalDurationSeconds;
              const time = Cesium.JulianDate.addSeconds(startJulianDate, offsetSec, new Cesium.JulianDate());
              const rawHeight = updatedCartos && updatedCartos[idx]?.height;
              const safeHeight =
                typeof rawHeight === 'number' && Number.isFinite(rawHeight)
                  ? rawHeight
                  : (smoothedElevations[idx] || 0);

              const pos = Cesium.Cartesian3.fromDegrees(p.lon, p.lat, safeHeight);
              accurateProperty.addSample(time, pos);
            });

            if (movingEntityRef.current) {
              movingEntityRef.current.position = accurateProperty;
              if (safePoints.length >= 2 && totalMeters > 0) {
                movingEntityRef.current.orientation = new Cesium.VelocityOrientationProperty(accurateProperty);
              }
            }
          })
          .catch((err) => {
            console.warn('[GPXRoute] Terrain elevation sampling fallback:', err);
          });
      }

      viewer.clock.onTick.addEventListener((clock) => {
        if (cesiumRef.current && clock.startTime && clock.stopTime) {
          const elapsed = cesiumRef.current.JulianDate.secondsDifference(clock.currentTime, clock.startTime);
          const total = cesiumRef.current.JulianDate.secondsDifference(clock.stopTime, clock.startTime);
          const progress = total > 0 ? Math.min(1, Math.max(0, elapsed / total)) : 0;
          latestProgressRef.current = progress;
          if (onProgressChangeRef.current) {
            onProgressChangeRef.current(progress);
          }
          if (!isOrbitingRef.current) {
            updateCameraToTrackProgressRef.current?.(progress, true);
          }
          if (progress >= 0.999 && clock.shouldAnimate) {
            clock.shouldAnimate = false;
            onPlayingChangeRef.current?.(false);
            onRouteCompleteRef.current?.();
          }
        }
        if (!clock.shouldAnimate && onPlayingChangeRef.current) {
          onPlayingChangeRef.current(false);
        }
      });

      onReadyRef.current?.();

      if (onRegisterFlyHandlersRef.current && safePoints && safePoints.length > 0) {
        onRegisterFlyHandlersRef.current({
          flyToStart: () => flyToPointAndOrbit(safePoints[0]),
          flyToFinish: () => flyToPointAndOrbit(safePoints[safePoints.length - 1]),
          startFlythrough,
          seek,
          startOverviewOrbit: overviewOrbit,
          stopOverviewOrbit: stopOrbit,
        });
      }
    }

    initCesium().catch((err) => {
      console.error('[GPXRoute] Failed to load Cesium:', err);
      notifyOrbitStarted();
      if (!isCancelled) {
        setError('Failed to load 3D engine.');
      }
    });

    return () => {
      isCancelled = true;
      stopOrbit();
      resizeObserver?.disconnect();
      resizeObserver = null;
      cleanupContextListeners?.();
      cleanupContextListeners = null;
      if (viewer && !viewer.isDestroyed()) {
        viewer.destroy();
        viewerRef.current = null;
      }
    };
  }, [
    safePoints,
    title,
    routeType,
    startPointName,
    endPointName,
    trackColor,
    cesiumIonToken,
    googleApiKey,
    cesiumBaseUrl,
    stopOrbit,
    flyToPointAndOrbit,
    startFlythrough,
    seek,
    overviewOrbit,
    notifyOrbitStarted,
  ]);

  useEffect(() => {
    if (!viewerRef.current || !viewerRef.current.clock) return;
    const viewer = viewerRef.current;
    if (isStarted) {
      stopOrbit();
      if (
        cesiumRef.current &&
        viewer.clock.stopTime &&
        cesiumRef.current.JulianDate.greaterThanOrEquals(viewer.clock.currentTime, viewer.clock.stopTime)
      ) {
        viewer.clock.currentTime = viewer.clock.startTime.clone();
        currentHeadingRef.current = null;
        updateCameraToTrackProgressRef.current?.(0, false);
      } else {
        updateCameraToTrackProgressRef.current?.(latestProgressRef.current, false);
      }
    }
    viewer.clock.shouldAnimate = isStarted;
  }, [isStarted, stopOrbit]);

  if (error) {
    return (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: WORDPRESS_PRESET_COLORS.blueberry1,
          color: WORDPRESS_PRESET_COLORS.white,
          fontSize: '12px',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        {error}
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <style data-cesium-stage-styles>{`
        .cesium-viewer,
        .cesium-viewer-cesiumWidgetContainer,
        .cesium-widget,
        .cesium-widget canvas {
          width: 100%;
          height: 100%;
          display: block;
        }
        .cesium-viewer,
        .cesium-viewer-cesiumWidgetContainer,
        .cesium-widget {
          position: relative;
          overflow: hidden;
        }
        .cesium-widget canvas {
          touch-action: none;
        }
      `}</style>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
};

export default CesiumRouteStage;
