import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ShareBtn } from '../../components/ShareBtn';
import { WORDPRESS_PRESET_COLORS } from '../../themes/wordpress';
import { AdvertOverlay } from './AdvertOverlay';
import { CesiumRouteStage, sanitizeTrackPoints } from './CesiumRouteStage';
import { FlashOverlay } from './FlashOverlay';
import { GPXRouteLogoButton } from './GPXRouteLogo';
import { SAMPLE_GPX_ROUTE } from './sampleRoute';
import type { FlyHandlers, GPXRouteProps, GpxRouteData } from './types';

/**
 * GPXRoute Flash MovieClip
 *
 * Edge-to-edge 3D Cesium GPX route player with overview orbit,
 * flythrough playback, timeline scrubbing, zoom, and fullscreen support.
 */
export const GPXRoute: React.FC<GPXRouteProps> = ({
  width = '100%',
  height = '100%',
  route,
  points,
  title,
  routeType,
  startPointName,
  endPointName,
  countryCode,
  flag,
  totalDistanceKm,
  trackColor = '#10b981',
  cesiumIonToken,
  googleApiKey,
  cesiumBaseUrl = '/cesium/',
  autoPlay = false,
  shareRightOffset,
  onComplete,
  className,
  style,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOrbitReady, setIsOrbitReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isOrbitMode, setIsOrbitMode] = useState(!autoPlay);
  const [isOrbitPaused, setIsOrbitPaused] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [progress, setProgress] = useState(0);
  const wasPlayingBeforeOrbitRef = useRef(false);
  const [flyHandlers, setFlyHandlers] = useState<Partial<FlyHandlers>>({});

  const effectivePoints = useMemo(() => {
    if (points && points.length > 0) return points;
    if (route?.points && route.points.length > 0) return route.points;
    return SAMPLE_GPX_ROUTE.points;
  }, [points, route]);

  const safePoints = useMemo(() => sanitizeTrackPoints(effectivePoints), [effectivePoints]);

  const effectiveRoute: GpxRouteData = useMemo(() => {
    const base = route || (!points || points.length === 0 ? SAMPLE_GPX_ROUTE : undefined);
    return {
      id: base?.id || '',
      title: title ?? base?.title ?? 'GPX Route',
      points: safePoints,
      routeType: routeType ?? base?.routeType ?? 'car',
      startPointName: startPointName ?? base?.startPointName,
      endPointName: endPointName ?? base?.endPointName,
      countryCode: countryCode ?? base?.countryCode,
      flag: flag ?? base?.flag,
      distanceKm: totalDistanceKm ?? base?.distanceKm ?? 0,
    };
  }, [
    route,
    points,
    title,
    safePoints,
    routeType,
    startPointName,
    endPointName,
    countryCode,
    flag,
    totalDistanceKm,
  ]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const cesiumFullscreen = (window as unknown as {
        Cesium?: { Fullscreen?: { fullscreen: boolean } };
      }).Cesium?.Fullscreen;
      if (cesiumFullscreen) {
        setIsFullscreen(cesiumFullscreen.fullscreen);
      } else if (typeof document !== 'undefined') {
        setIsFullscreen(Boolean(document.fullscreenElement));
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    const targetElement = containerRef.current;
    if (!targetElement) return;

    const cesiumFullscreen = (window as unknown as {
      Cesium?: {
        Fullscreen?: {
          supportsFullscreen: () => boolean;
          fullscreen: boolean;
          exitFullscreen: () => void;
          requestFullscreen: (el: HTMLElement) => void;
        };
      };
    }).Cesium?.Fullscreen;

    if (cesiumFullscreen?.supportsFullscreen()) {
      if (cesiumFullscreen.fullscreen) {
        cesiumFullscreen.exitFullscreen();
      } else {
        cesiumFullscreen.requestFullscreen(targetElement);
      }
    } else if (typeof document !== 'undefined') {
      if (document.fullscreenElement) {
        document.exitFullscreen?.();
      } else {
        targetElement.requestFullscreen?.();
      }
    }
  }, []);

  const handleMapReady = useCallback(() => {
    // Ready callback from Cesium stage
  }, []);

  const handleOrbitStarted = useCallback(() => {
    setIsOrbitReady(true);
  }, []);

  const handleRegisterFlyHandlers = useCallback((handlers: FlyHandlers) => {
    setFlyHandlers(handlers);
  }, []);

  const handleFullOrbit = useCallback(() => {
    setIsOrbitMode(false);
    setIsPlaying(true);
    flyHandlers.seek?.(0);
  }, [flyHandlers]);

  const handleRouteComplete = useCallback(() => {
    setIsPlaying(false);
    setIsOrbitMode(true);
    onComplete?.();
  }, [onComplete]);

  const handleTogglePlay = useCallback(() => {
    setIsOrbitPaused(false);
    if (isOrbitMode) {
      setIsOrbitMode(false);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((prev) => !prev);
  }, [isOrbitMode]);

  const handleToggleOrbit = useCallback(() => {
    if (isOrbitPaused) {
      setIsOrbitPaused(false);
      setIsOrbitMode(true);
      return;
    }
    setIsOrbitMode((prev) => {
      const next = !prev;
      if (next) {
        wasPlayingBeforeOrbitRef.current = isPlaying;
        setIsPlaying(false);
      } else {
        setIsPlaying(wasPlayingBeforeOrbitRef.current);
      }
      return next;
    });
  }, [isOrbitPaused, isPlaying]);

  const handleGoToStart = useCallback(() => {
    setIsOrbitPaused(false);
    if (isOrbitMode) {
      setIsOrbitMode(false);
    }
    setIsPlaying(false);
    flyHandlers.seek?.(0);
  }, [flyHandlers, isOrbitMode]);

  const handleGoToEnd = useCallback(() => {
    setIsOrbitPaused(false);
    if (isOrbitMode) {
      setIsOrbitMode(false);
    }
    setIsPlaying(false);
    flyHandlers.seek?.(1);
  }, [flyHandlers, isOrbitMode]);

  const handleSeek = useCallback(
    (progressVal: number) => {
      setIsOrbitPaused(false);
      if (isOrbitMode) {
        setIsOrbitMode(false);
      }
      flyHandlers.seek?.(progressVal);
    },
    [flyHandlers, isOrbitMode]
  );

  const handleZoomClick = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
    }
    if (isOrbitMode) {
      setIsOrbitPaused(true);
    }
    setIsZoomOpen(true);
  }, [isPlaying, isOrbitMode]);

  const handleCloseZoom = useCallback(() => {
    setIsZoomOpen(false);
  }, []);

  if (safePoints.length === 0) {
    return (
      <div
        className={className}
        style={{
          width,
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: WORDPRESS_PRESET_COLORS.blueberry1,
          color: WORDPRESS_PRESET_COLORS.white,
          fontSize: '12px',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          ...style,
        }}
      >
        No GPS track points available to initialise Cesium 3D View.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-testid="gpx-route-movie-clip"
      className={className}
      style={{
        position: 'relative',
        width,
        height,
        margin: 0,
        padding: 0,
        borderRadius: 0,
        overflow: 'hidden',
        backgroundColor: WORDPRESS_PRESET_COLORS.blueberry1,
        ...style,
      }}
    >
      <CesiumRouteStage
        points={safePoints}
        title={effectiveRoute.title}
        routeType={effectiveRoute.routeType}
        startPointName={effectiveRoute.startPointName}
        endPointName={effectiveRoute.endPointName}
        trackColor={trackColor}
        isStarted={isPlaying}
        isOrbitMode={isOrbitMode}
        isOrbitPaused={isOrbitPaused}
        zoom={zoom}
        cesiumIonToken={cesiumIonToken}
        googleApiKey={googleApiKey}
        cesiumBaseUrl={cesiumBaseUrl}
        onPlayingChange={setIsPlaying}
        onProgressChange={setProgress}
        onRouteComplete={handleRouteComplete}
        onFullOrbit={handleFullOrbit}
        onReady={handleMapReady}
        onOrbitStarted={handleOrbitStarted}
        onRegisterFlyHandlers={handleRegisterFlyHandlers}
      />

      <AdvertOverlay isReady={isOrbitReady} routeTitle={effectiveRoute.title} />

      <FlashOverlay
        route={effectiveRoute}
        onFlyToStart={flyHandlers.flyToStart}
        onFlyToFinish={flyHandlers.flyToFinish}
        onTogglePlay={handleTogglePlay}
        onGoToStart={handleGoToStart}
        onGoToEnd={handleGoToEnd}
        onSeek={handleSeek}
        onOrbit={handleToggleOrbit}
        isOrbiting={isOrbitMode && !isOrbitPaused}
        onToggleFullscreen={handleToggleFullscreen}
        isFullscreen={isFullscreen}
        progress={progress}
        isPlaying={isPlaying}
        zoom={zoom}
        onZoomChange={setZoom}
        onZoomClick={handleZoomClick}
        isZoomOpen={isZoomOpen}
        onCloseZoom={handleCloseZoom}
      />

      {/* Brand Logo Link: Top-right */}
      <div
        style={{
          position: 'absolute',
          top: 'clamp(12px, 2vh, 20px)',
          right: 'clamp(12px, 2vw, 24px)',
          zIndex: 36,
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <GPXRouteLogoButton />
      </div>

      {/* Share Button: Bottom-right (left of sound toggle when hosted in GameMenu) */}
      <div
        style={{
          position: 'absolute',
          bottom: 'clamp(12px, 2vh, 20px)',
          right: shareRightOffset ?? 'clamp(12px, 2vw, 24px)',
          zIndex: 36,
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <ShareBtn
          size="fat"
          tone="light"
          title={effectiveRoute.title || 'GPXRoute'}
          description="3D Cesium GPX route flythrough."
          image="/gpx-route-og.png"
        />
      </div>
    </div>
  );
};

export default GPXRoute;
