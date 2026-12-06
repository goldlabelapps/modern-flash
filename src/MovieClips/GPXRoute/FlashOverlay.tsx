import React, { useEffect, useState } from 'react';
import { Header } from './Header';
import {
  CloseIcon,
  MaximizeIcon,
  MinimizeIcon,
  OrbitIcon,
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from './RouteIcons';
import type { GpxRouteData } from './types';

export interface FlashOverlayProps {
  route?: GpxRouteData;
  children?: React.ReactNode;
  onFlyToStart?: () => void;
  onFlyToFinish?: () => void;
  onTogglePlay?: () => void;
  onPlay?: () => void;
  onStart?: () => void;
  onStop?: () => void;
  onSeek?: (progress: number) => void;
  onGoToStart?: () => void;
  onGoToEnd?: () => void;
  onOrbit?: () => void;
  isOrbiting?: boolean;
  onToggleFullscreen?: () => void;
  onFullscreen?: () => void;
  isFullscreen?: boolean;
  progress?: number;
  isPlaying?: boolean;
  zoom?: number;
  onZoomChange?: (zoom: number) => void;
  onZoomClick?: () => void;
  isZoomOpen?: boolean;
  onCloseZoom?: () => void;
}

const iconButtonBaseStyle: React.CSSProperties = {
  flexShrink: 0,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '36px',
  height: '36px',
  padding: '6px',
  borderRadius: '9999px',
  color: '#e2e8f0',
  backgroundColor: 'rgba(30, 41, 59, 0.8)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  border: '1px solid rgba(16, 185, 129, 0.35)',
  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.25)',
  cursor: 'pointer',
  transition: 'background-color 150ms ease, border-color 150ms ease, color 150ms ease',
};

/**
 * FlashOverlay component
 * Self-contained HUD control layer rendered over the Cesium 3D stage.
 */
export function FlashOverlay({
  route,
  children,
  onTogglePlay,
  onPlay,
  onStart,
  onStop,
  onSeek,
  onGoToStart,
  onGoToEnd,
  onOrbit,
  isOrbiting = false,
  onToggleFullscreen,
  onFullscreen,
  isFullscreen = false,
  progress = 0,
  isPlaying = true,
  zoom = 1,
  onZoomChange,
  onZoomClick,
  isZoomOpen = false,
  onCloseZoom,
}: FlashOverlayProps) {
  const handleToggle = onTogglePlay || onPlay || (isPlaying ? onStop : onStart);
  const handleFullscreenToggle = onToggleFullscreen || onFullscreen;
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubValue, setScrubValue] = useState<number | null>(null);

  useEffect(() => {
    if (!isZoomOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseZoom?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isZoomOpen, onCloseZoom]);

  const displayProgress = isScrubbing && scrubValue !== null ? scrubValue : progress;

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setScrubValue(val);
    onSeek?.(val);
  };

  const handlePointerDown = () => {
    setIsScrubbing(true);
  };

  const handlePointerUp = () => {
    setIsScrubbing(false);
    setScrubValue(null);
  };

  const handleGoToStart = () => {
    if (onGoToStart) {
      onGoToStart();
      return;
    }
    onSeek?.(0);
    if (isPlaying) {
      if (onStop) onStop();
      else if (onTogglePlay) onTogglePlay();
    }
  };

  const handleGoToEnd = () => {
    if (onGoToEnd) {
      onGoToEnd();
      return;
    }
    onSeek?.(1);
    if (isPlaying) {
      if (onStop) onStop();
      else if (onTogglePlay) onTogglePlay();
    }
  };

  return (
    <div
      data-gpxroute-overlay="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <style>{`
        [data-gpxroute-overlay="true"] button:focus-visible,
        [data-gpxroute-overlay="true"] input[type="range"]:focus-visible {
          outline: 2px solid #34d399;
          outline-offset: 2px;
        }
        [data-gpxroute-overlay="true"] button:hover:not(:disabled) {
          background-color: rgba(51, 65, 85, 0.92);
          border-color: rgba(52, 211, 153, 0.65);
          color: #ffffff;
        }
        [data-gpxroute-overlay="true"] input[type="range"] {
          accent-color: #34d399;
        }
      `}</style>

      <div style={{ width: '100%', pointerEvents: 'auto' }}>
        {route && <Header route={route} />}
      </div>

      {children}

      <div
        style={{
          width: '100%',
          pointerEvents: 'auto',
          padding: '10px 18px 69px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            {(onSeek || onGoToStart) && (
              <button
                type="button"
                onClick={handleGoToStart}
                aria-label="Return to start"
                title="Return to start"
                style={iconButtonBaseStyle}
              >
                <SkipBackIcon size={17} style={{ color: '#cbd5e1' }} />
              </button>
            )}

            {handleToggle && (
              <button
                type="button"
                onClick={handleToggle}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                title={isPlaying ? 'Pause' : 'Play'}
                style={{
                  ...iconButtonBaseStyle,
                  width: 'auto',
                  padding: '6px 14px',
                  gap: '6px',
                  fontSize: '12px',
                  fontWeight: 700,
                }}
              >
                {isPlaying ? (
                  <>
                    <PauseIcon size={15} style={{ color: '#34d399' }} />
                    <span style={{ color: '#6ee7b7' }}>Pause</span>
                  </>
                ) : (
                  <>
                    <PlayIcon size={15} style={{ color: '#34d399' }} />
                    <span style={{ color: '#6ee7b7' }}>Play</span>
                  </>
                )}
              </button>
            )}

            {(onSeek || onGoToEnd) && (
              <button
                type="button"
                onClick={handleGoToEnd}
                aria-label="Jump to end"
                title="Jump to end"
                style={iconButtonBaseStyle}
              >
                <SkipForwardIcon size={17} style={{ color: '#cbd5e1' }} />
              </button>
            )}

            {onZoomClick && (
              <button
                type="button"
                onClick={onZoomClick}
                aria-label="Zoom"
                title="Zoom"
                style={iconButtonBaseStyle}
              >
                <ZoomInIcon size={17} style={{ color: '#cbd5e1' }} />
              </button>
            )}

            {!isOrbiting && onOrbit && (
              <button
                type="button"
                onClick={onOrbit}
                aria-label="Orbit view"
                title="Orbit view"
                style={iconButtonBaseStyle}
              >
                <OrbitIcon size={17} style={{ color: '#cbd5e1' }} />
              </button>
            )}

            {handleFullscreenToggle && (
              <button
                type="button"
                onClick={handleFullscreenToggle}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                aria-pressed={isFullscreen}
                title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                style={
                  isFullscreen
                    ? {
                        ...iconButtonBaseStyle,
                        color: '#6ee7b7',
                        backgroundColor: 'rgba(2, 44, 34, 0.85)',
                        border: '1px solid #34d399',
                      }
                    : iconButtonBaseStyle
                }
              >
                {isFullscreen ? (
                  <MinimizeIcon size={17} style={{ color: '#34d399' }} />
                ) : (
                  <MaximizeIcon size={17} style={{ color: '#cbd5e1' }} />
                )}
              </button>
            )}
          </div>

          {onSeek && (
            <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center' }}>
              <input
                type="range"
                min={0}
                max={1}
                step={0.0005}
                value={displayProgress}
                onChange={handleSliderChange}
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                aria-label="Timeline scrubber"
                style={{
                  width: '100%',
                  height: '8px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  backgroundColor: 'rgba(15, 23, 42, 0.9)',
                  border: '1px solid rgba(16, 185, 129, 0.4)',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.1)',
                }}
              />
            </div>
          )}
        </div>
      </div>

      {isZoomOpen && (
        <>
          <div
            onClick={onCloseZoom}
            aria-hidden="true"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 40,
              backgroundColor: 'transparent',
              pointerEvents: 'auto',
            }}
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Camera Zoom Control"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              bottom: '14px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 50,
              pointerEvents: 'auto',
              width: 'calc(100% - 24px)',
              maxWidth: '512px',
              userSelect: 'none',
            }}
          >
            <div
              style={{
                borderRadius: '16px',
                backgroundColor: 'rgba(15, 23, 42, 0.92)',
                border: '1px solid rgba(16, 185, 129, 0.4)',
                padding: '12px 16px',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                color: '#f1f5f9',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  fontSize: '12px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontWeight: 700,
                    color: '#ffffff',
                    letterSpacing: '0.02em',
                  }}
                >
                  <ZoomInIcon size={16} style={{ color: '#34d399' }} />
                  <span>Zoom</span>
                  <span
                    style={{
                      marginLeft: '4px',
                      padding: '2px 8px',
                      borderRadius: '9999px',
                      backgroundColor: 'rgba(16, 185, 129, 0.2)',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                      color: '#6ee7b7',
                      fontSize: '11px',
                    }}
                  >
                    {zoom.toFixed(2)}x
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => onZoomChange?.(1.0)}
                    aria-label="Reset zoom"
                    style={{
                      padding: '4px 10px',
                      borderRadius: '9999px',
                      backgroundColor: 'rgba(16, 185, 129, 0.2)',
                      color: '#6ee7b7',
                      border: '1px solid rgba(16, 185, 129, 0.4)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={onCloseZoom}
                    aria-label="Close zoom dialog"
                    style={{
                      padding: '4px',
                      borderRadius: '9999px',
                      backgroundColor: 'transparent',
                      border: 'none',
                      color: '#94a3b8',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <CloseIcon size={16} />
                  </button>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  paddingTop: '2px',
                }}
              >
                <button
                  type="button"
                  onClick={() =>
                    onZoomChange?.(Math.max(0.75, parseFloat((zoom - 0.1).toFixed(2))))
                  }
                  disabled={zoom <= 0.75}
                  aria-label="Zoom out"
                  title="Zoom out"
                  style={{
                    flexShrink: 0,
                    padding: '6px',
                    borderRadius: '8px',
                    backgroundColor: '#1e293b',
                    color: '#e2e8f0',
                    border: '1px solid #334155',
                    cursor: zoom <= 0.75 ? 'not-allowed' : 'pointer',
                    opacity: zoom <= 0.75 ? 0.35 : 1,
                    minWidth: '34px',
                    minHeight: '34px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ZoomOutIcon size={16} />
                </button>

                <input
                  type="range"
                  min={0.75}
                  max={5.0}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => onZoomChange?.(parseFloat(e.target.value))}
                  aria-label="Camera zoom"
                  style={{
                    flex: 1,
                    height: '10px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    backgroundColor: '#020617',
                    border: '1px solid rgba(16, 185, 129, 0.4)',
                  }}
                />

                <button
                  type="button"
                  onClick={() =>
                    onZoomChange?.(Math.min(5.0, parseFloat((zoom + 0.1).toFixed(2))))
                  }
                  disabled={zoom >= 5.0}
                  aria-label="Zoom in"
                  title="Zoom in"
                  style={{
                    flexShrink: 0,
                    padding: '6px',
                    borderRadius: '8px',
                    backgroundColor: '#1e293b',
                    color: '#e2e8f0',
                    border: '1px solid #334155',
                    cursor: zoom >= 5.0 ? 'not-allowed' : 'pointer',
                    opacity: zoom >= 5.0 ? 0.35 : 1,
                    minWidth: '34px',
                    minHeight: '34px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ZoomInIcon size={16} />
                </button>

                <button
                  type="button"
                  onClick={onCloseZoom}
                  style={{
                    flexShrink: 0,
                    padding: '7px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#10b981',
                    color: '#020617',
                    fontWeight: 700,
                    fontSize: '12px',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default FlashOverlay;
