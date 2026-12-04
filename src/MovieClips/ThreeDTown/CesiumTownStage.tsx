import React, { useEffect, useRef, useState } from 'react';
import type { TownLocation } from './types';

export interface CesiumTownStageProps {
  town: TownLocation;
  googleApiKey?: string;
  cesiumIonToken?: string;
  cesiumBaseUrl?: string;
  onReady?: () => void;
}

type CesiumModule = typeof import('cesium');

export const CesiumTownStage: React.FC<CesiumTownStageProps> = ({
  town,
  googleApiKey,
  cesiumIonToken,
  cesiumBaseUrl = '/cesium/',
  onReady,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<import('cesium').Viewer | null>(null);
  const cesiumRef = useRef<CesiumModule | null>(null);

  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [statusNote, setStatusNote] = useState<string>('Initialising Cesium 3D engine...');

  useEffect(() => {
    let cancelled = false;

    async function initCesium() {
      if (!containerRef.current) return;

      try {
        setStatus('loading');
        setStatusNote('Loading Cesium 3D & Google Photorealistic 3D Tiles...');

        (window as unknown as { CESIUM_BASE_URL?: string }).CESIUM_BASE_URL = cesiumBaseUrl;

        const [Cesium] = await Promise.all([
          import('cesium'),
          import('cesium/Build/Cesium/Widgets/widgets.css'),
        ]);

        if (cancelled || !containerRef.current) return;
        cesiumRef.current = Cesium;

        if (googleApiKey) {
          Cesium.GoogleMaps.defaultApiKey = googleApiKey;
        }
        if (cesiumIonToken) {
          Cesium.Ion.defaultAccessToken = cesiumIonToken;
        }

        const viewer = new Cesium.Viewer(containerRef.current, {
          animation: false,
          timeline: false,
          baseLayerPicker: false,
          geocoder: false,
          homeButton: false,
          sceneModePicker: false,
          navigationHelpButton: false,
          fullscreenButton: false,
          infoBox: false,
          selectionIndicator: false,
          creditContainer: document.createElement('div'),
          requestRenderMode: false,
        });

        if (viewer.scene.skyAtmosphere) {
          viewer.scene.skyAtmosphere.show = true;
        }
        viewerRef.current = viewer;

        // Try Google Photorealistic 3D Tiles first
        let tilesLoaded = false;
        if (googleApiKey) {
          try {
            const googleTileset = await Cesium.createGooglePhotorealistic3DTileset({
              onlyUsingWithGoogleGeocoder: true,
            });
            if (!cancelled) {
              viewer.scene.primitives.add(googleTileset);
              viewer.scene.globe.show = false;
              tilesLoaded = true;
            }
          } catch (tilesErr) {
            console.warn('[ThreeDTown] Google Photorealistic 3D Tiles unavailable, using globe imagery fallback:', tilesErr);
          }
        }

        // Fallback to Globe + Satellite/Map Imagery + World Terrain + OSM Buildings
        if (!tilesLoaded && !cancelled) {
          viewer.scene.globe.show = true;

          // Ensure base imagery is present (Ion World Imagery or OpenStreetMap)
          if (viewer.imageryLayers.length === 0) {
            try {
              if (cesiumIonToken) {
                const worldImagery = await Cesium.createWorldImageryAsync({
                  style: Cesium.IonWorldImageryStyle.AERIAL_WITH_LABELS,
                });
                if (!cancelled) viewer.imageryLayers.addImageryProvider(worldImagery);
              } else {
                const osmImagery = new Cesium.OpenStreetMapImageryProvider({
                  url: 'https://tile.openstreetmap.org/',
                });
                if (!cancelled) viewer.imageryLayers.addImageryProvider(osmImagery);
              }
            } catch (imgErr) {
              console.warn('[ThreeDTown] Imagery fallback warning:', imgErr);
            }
          }

          if (cesiumIonToken) {
            try {
              viewer.terrainProvider = await Cesium.createWorldTerrainAsync();
              const osmBuildings = await Cesium.createOsmBuildingsAsync();
              if (!cancelled) {
                viewer.scene.primitives.add(osmBuildings);
              }
            } catch (ionErr) {
              console.warn('[ThreeDTown] Cesium Ion terrain/buildings warning:', ionErr);
            }
          }
        }

        if (cancelled) return;

        flyToTown(Cesium, viewer, town, true);
        setStatus('ready');
        setStatusNote('');
        onReady?.();
      } catch (err) {
        if (cancelled) return;
        console.error('[ThreeDTown] Failed to initialise Cesium:', err);
        setStatus('error');
        setStatusNote(err instanceof Error ? err.message : 'Failed to start Cesium 3D.');
      }
    }

    initCesium();

    return () => {
      cancelled = true;
      if (viewerRef.current && !viewerRef.current.isDestroyed()) {
        viewerRef.current.destroy();
      }
      viewerRef.current = null;
    };
    // Only re-init viewer if API credentials or base URL change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [googleApiKey, cesiumIonToken, cesiumBaseUrl]);

  // Fly camera whenever selected town changes after viewer is ready
  useEffect(() => {
    const viewer = viewerRef.current;
    const Cesium = cesiumRef.current;
    if (!viewer || !Cesium || viewer.isDestroyed()) return;

    flyToTown(Cesium, viewer, town, false);
  }, [town]);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: '#050914',
      }}
    >
      <div
        ref={containerRef}
        style={{
          width: '100%',
          height: '100%',
        }}
      />

      {status !== 'ready' && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            backgroundColor: 'rgba(5, 9, 20, 0.78)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            color: '#f8fafc',
            padding: 24,
            textAlign: 'center',
            zIndex: 10,
          }}
        >
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: status === 'error' ? '#f87171' : '#38bdf8',
            }}
          >
            {status === 'error' ? 'Cesium 3D Error' : `Flying to ${town.name}`}
          </div>
          <div style={{ fontSize: 14, color: '#cbd5e1', maxWidth: 420 }}>{statusNote}</div>
        </div>
      )}
    </div>
  );
};

function flyToTown(
  Cesium: CesiumModule,
  viewer: import('cesium').Viewer,
  town: TownLocation,
  immediate: boolean,
) {
  const altitude = town.altitude ?? 850;
  // Offset slightly south so looking north-northeast frames the town centre cleanly in 3D
  const latOffset = -0.0065;
  const destination = Cesium.Cartesian3.fromDegrees(town.lng, town.lat + latOffset, altitude);

  const options = {
    destination,
    orientation: {
      heading: Cesium.Math.toRadians(12),
      pitch: Cesium.Math.toRadians(-34),
      roll: 0,
    },
    duration: immediate ? 2.0 : 2.6,
  };

  viewer.camera.flyTo(options);
}
