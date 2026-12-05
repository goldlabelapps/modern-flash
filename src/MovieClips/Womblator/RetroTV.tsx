import { useEffect, useRef, useState, type FC, type RefObject } from 'react';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../../themes/apple/sproing';
import type { WomblatorMode } from './types';

export interface RetroTVProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  videoUrl: string;
  title: string;
  hasStarted: boolean;
  isFullscreen?: boolean;
  isMuted?: boolean;
  clipNumber?: number;
  mode?: WomblatorMode;
  surroundSrc?: string;
  onTogglePlay: () => void;
  onToggleFullscreen?: () => void;
  onPlayStateChange: (playing: boolean) => void;
  onEnded: () => void;
}

/**
 * 1970s wooden-cabinet CRT television frame for PAL-era Womblator clips.
 */
export const RetroTV: FC<RetroTVProps> = ({
  videoRef,
  videoUrl,
  title,
  hasStarted,
  isFullscreen = false,
  isMuted = false,
  clipNumber,
  mode = 'light',
  surroundSrc,
  onTogglePlay,
  onToggleFullscreen,
  onPlayStateChange,
  onEnded,
}) => {
  const [isCompact, setIsCompact] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 560px)').matches
      : false,
  );
  const [isPortrait, setIsPortrait] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.innerHeight > window.innerWidth
      : false,
  );
  const screenRef = useRef<HTMLButtonElement>(null);
  const nativeFullscreenRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 560px)');
    setIsCompact(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsCompact(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const updateOrientation = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
    };
    updateOrientation();
    window.addEventListener('resize', updateOrientation);
    window.addEventListener('orientationchange', updateOrientation);
    return () => {
      window.removeEventListener('resize', updateOrientation);
      window.removeEventListener('orientationchange', updateOrientation);
    };
  }, []);

  useEffect(() => {
    const screenEl = screenRef.current;
    if (!screenEl) return;

    if (isFullscreen) {
      if (!prefersReducedMotion()) {
        gsap.fromTo(
          screenEl,
          { scale: 0.72, opacity: 0.85 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.35,
            ease: 'back.out(1.4)',
            clearProps: 'transform,opacity',
          },
        );
      }

      if (typeof screenEl.requestFullscreen === 'function') {
        screenEl
          .requestFullscreen()
          .then(() => {
            nativeFullscreenRef.current = true;
            const orientation = (
              screen as Screen & {
                orientation?: { lock?: (mode: string) => Promise<void> };
              }
            ).orientation;
            orientation?.lock?.('landscape')?.catch(() => {
              // Orientation lock is unsupported on desktop and iOS Safari
            });
          })
          .catch(() => {
            nativeFullscreenRef.current = false;
          });
      }
    } else {
      if (
        typeof document !== 'undefined' &&
        document.fullscreenElement === screenEl
      ) {
        nativeFullscreenRef.current = false;
        document.exitFullscreen?.().catch(() => {});
      }
      try {
        const orientation = (
          screen as Screen & { orientation?: { unlock?: () => void } }
        ).orientation;
        orientation?.unlock?.();
      } catch {
        // Ignore orientation unlock errors
      }
    }
  }, [isFullscreen]);

  useEffect(() => {
    if (!isFullscreen || typeof document === 'undefined') return;

    const handleFullscreenChange = () => {
      if (nativeFullscreenRef.current && !document.fullscreenElement) {
        nativeFullscreenRef.current = false;
        onToggleFullscreen?.();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        onToggleFullscreen?.();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen, onToggleFullscreen]);

  const isDark = mode === 'dark';
  const shadowColor = isDark ? 'rgba(2, 6, 23, 0.72)' : 'rgba(42, 27, 16, 0.36)';

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
      }}
    >
      {/* Salvaged coat-hanger & cotton-reel aerials */}
      <svg
        viewBox="0 0 220 46"
        width={196}
        height={41}
        aria-hidden="true"
        style={{ display: 'block', marginBottom: -4, zIndex: 2 }}
      >
        {/* Left & right bent wire aerials */}
        <path
          d="M 102 38 Q 84 22 48 9"
          fill="none"
          stroke="#64748b"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M 102 38 Q 84 22 48 9"
          fill="none"
          stroke="#cbd5e1"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.65"
        />
        <path
          d="M 118 38 Q 140 20 176 11"
          fill="none"
          stroke="#64748b"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M 118 38 Q 140 20 176 11"
          fill="none"
          stroke="#cbd5e1"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.65"
        />

        {/* Little red Womble ribbon tied on the left aerial */}
        <path
          d="M 65 15 L 55 21 L 60 25 Z"
          fill="#c83e2b"
          stroke="#5c1a12"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d="M 65 15 L 72 24 L 66 26 Z"
          fill="#d94e3a"
          stroke="#5c1a12"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <circle cx="65" cy="15" r="2.8" fill="#b02f1e" stroke="#5c1a12" strokeWidth="1" />

        {/* Brass thimble tips */}
        <circle cx="48" cy="9" r="4.2" fill="#d4a24c" stroke="#4a3210" strokeWidth="1.4" />
        <circle cx="47" cy="8" r="1.2" fill="#fef08a" opacity="0.7" />
        <circle cx="176" cy="11" r="4.2" fill="#d4a24c" stroke="#4a3210" strokeWidth="1.4" />
        <circle cx="175" cy="10" r="1.2" fill="#fef08a" opacity="0.7" />

        {/* Salvaged wooden cotton-reel insulator base */}
        <rect
          x="84"
          y="33"
          width="52"
          height="11"
          rx="4"
          fill="#7a4b2a"
          stroke="#2a1b10"
          strokeWidth="2"
        />
        <rect x="92" y="31" width="36" height="4" rx="2" fill="#b78344" stroke="#2a1b10" strokeWidth="1.4" />
      </svg>

      {/* Burrow-built reclaimed timber cabinet */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          padding:
            'clamp(8px, 2.2vw, 16px) clamp(8px, 2.2vw, 16px) clamp(10px, 2.6vw, 20px)',
          boxSizing: 'border-box',
          borderRadius: 20,
          backgroundColor: '#7a4b2a',
          backgroundImage: [
            // Subtle reclaimed timber grain lines
            'repeating-linear-gradient(2deg, rgba(42, 27, 16, 0.08) 0px, rgba(42, 27, 16, 0.08) 2px, transparent 2px, transparent 11px)',
            'repeating-linear-gradient(-1deg, rgba(255, 228, 186, 0.06) 0px, rgba(255, 228, 186, 0.06) 1px, transparent 1px, transparent 17px)',
            'linear-gradient(155deg, #986238 0%, #754624 52%, #553016 100%)',
          ].join(', '),
          border: '3px solid #2a1b10',
          boxShadow: `0 12px 24px ${shadowColor}, 5px 6px 0px 0px #2a1b10, inset 0 2px 0 rgba(255, 232, 198, 0.28), inset 0 -3px 0 rgba(42, 27, 16, 0.45)`,
          display: 'grid',
          gridTemplateColumns: isCompact ? '1fr' : '1fr clamp(58px, 14vw, 78px)',
          gap: isCompact ? 0 : 'clamp(8px, 2vw, 14px)',
          alignItems: 'stretch',
        }}
      >
        {/* Optional transparent bitmap surround overlay */}
        {surroundSrc && (
          <img
            src={surroundSrc}
            alt=""
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'fill',
              pointerEvents: 'none',
              zIndex: 4,
            }}
          />
        )}

        {/* Brass corner brackets with slotted screws */}
        {[
          { top: 6, left: 6 },
          { top: 6, right: 6 },
          { bottom: 6, left: 6 },
          { bottom: 6, right: 6 },
        ].map((pos, idx) => (
          <div
            key={idx}
            aria-hidden="true"
            style={{
              position: 'absolute',
              ...pos,
              width: 11,
              height: 11,
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 35%, #f3d27a 0%, #c08a32 65%, #7c5316 100%)',
              border: '1.5px solid #2a1b10',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45)',
              zIndex: 2,
              pointerEvents: 'none',
            }}
          />
        ))}

        {/* Cream 1970s bakelite inner bezel + CRT screen (omitted light bezel on mobile) */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: isCompact ? 6 : 'clamp(5px, 1.4vw, 8px)',
            padding: isCompact
              ? 0
              : 'clamp(6px, 1.8vw, 10px) clamp(6px, 1.8vw, 10px) clamp(5px, 1.5vw, 8px)',
            borderRadius: isCompact ? 0 : 16,
            background: isCompact
              ? 'transparent'
              : 'linear-gradient(165deg, #efe4c8 0%, #dfd0ab 60%, #cbb98f 100%)',
            border: isCompact ? 'none' : '2.5px solid #2a1b10',
            boxShadow: isCompact
              ? 'none'
              : 'inset 0 2px 0 rgba(255, 255, 255, 0.55), inset 0 -2px 4px rgba(92, 68, 36, 0.28), 0 2px 4px rgba(0, 0, 0, 0.25)',
            minWidth: 0,
          }}
        >
          {/* CRT screen bezel & clickable viewport */}
          <button
            ref={screenRef}
            type="button"
            onClick={onToggleFullscreen ?? onTogglePlay}
            aria-label={
              isFullscreen
                ? `Exit full screen for ${title}`
                : `Play ${title} full screen`
            }
            style={
              isFullscreen
                ? {
                    position: 'fixed',
                    inset: 0,
                    width: '100vw',
                    height: '100dvh',
                    padding: 0,
                    margin: 0,
                    borderRadius: 0,
                    border: 'none',
                    background: '#000000',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    boxShadow: 'none',
                    zIndex: 9999,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    outlineOffset: -3,
                  }
                : {
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '4 / 3',
                    padding: 0,
                    margin: 0,
                    borderRadius: 14,
                    border: '4px solid #2a1b10',
                    background: '#0b0f14',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    boxShadow: 'inset 0 0 22px rgba(0, 0, 0, 0.9)',
                    outlineOffset: 3,
                  }
            }
          >
          {/* Placeholder graphic before the card is tapped */}
          {!hasStarted && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background:
                  'radial-gradient(circle at 50% 45%, #1e293b 0%, #090d14 100%)',
              }}
            >
              <svg
                viewBox="0 0 240 180"
                width="100%"
                height="100%"
                aria-hidden="true"
                style={{ display: 'block' }}
              >
                {/* 70s colour test bars */}
                <rect x="24" y="24" width="32" height="84" fill="#e2e8f0" opacity="0.85" />
                <rect x="56" y="24" width="32" height="84" fill="#f59e0b" opacity="0.85" />
                <rect x="88" y="24" width="32" height="84" fill="#14b8a6" opacity="0.85" />
                <rect x="120" y="24" width="32" height="84" fill="#22c55e" opacity="0.85" />
                <rect x="152" y="24" width="32" height="84" fill="#a855f7" opacity="0.85" />
                <rect x="184" y="24" width="32" height="84" fill="#ef4444" opacity="0.85" />

                {/* Test card circle & crosshairs */}
                <circle
                  cx="120"
                  cy="90"
                  r="48"
                  fill="rgba(15, 23, 42, 0.72)"
                  stroke="#f8fafc"
                  strokeWidth="2.5"
                />
                <line x1="120" y1="42" x2="120" y2="138" stroke="#f8fafc" strokeWidth="1.5" opacity="0.6" />
                <line x1="72" y1="90" x2="168" y2="90" stroke="#f8fafc" strokeWidth="1.5" opacity="0.6" />

                {/* Standby label */}
                <rect x="64" y="132" width="112" height="24" rx="4" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
                <text
                  x="120"
                  y="148"
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="11"
                  fontWeight="700"
                  letterSpacing="2"
                  fontFamily="system-ui, -apple-system, sans-serif"
                >
                  STAND BY
                </text>
              </svg>
            </div>
          )}

          <video
            ref={videoRef}
            src={videoUrl}
            muted={isMuted}
            playsInline
            preload="metadata"
            onPlay={() => onPlayStateChange(true)}
            onPause={() => {
              if (!videoRef.current?.ended) {
                onPlayStateChange(false);
              }
            }}
            onEnded={onEnded}
            style={
              isFullscreen
                ? {
                    display: 'block',
                    width: isPortrait ? '100dvh' : '100%',
                    height: isPortrait ? '100vw' : '100%',
                    maxWidth: 'none',
                    maxHeight: 'none',
                    flexShrink: 0,
                    transform: isPortrait ? 'rotate(90deg)' : 'none',
                    objectFit: 'contain',
                    objectPosition: 'center',
                    opacity: hasStarted ? 1 : 0,
                  }
                : {
                    display: 'block',
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center',
                    opacity: hasStarted ? 1 : 0,
                  }
            }
          />

          {/* Subtle curved CRT glass sheen */}
          {!isFullscreen && (
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                background:
                  'radial-gradient(ellipse 95% 85% at 22% 14%, rgba(255, 250, 235, 0.14) 0%, transparent 52%), radial-gradient(circle at 50% 50%, transparent 62%, rgba(0, 0, 0, 0.34) 100%)',
              }}
            />
          )}

          {/* Bottom-left circular clip number indicator */}
          {!isFullscreen && clipNumber !== undefined && (
            <span
              aria-label={`Clip ${clipNumber}`}
              style={{
                position: 'absolute',
                left: 'clamp(6px, 2vw, 12px)',
                bottom: 'clamp(6px, 2vw, 12px)',
                width: 'clamp(36px, 10vw, 64px)',
                height: 'clamp(36px, 10vw, 64px)',
                borderRadius: '50%',
                background: 'rgba(15, 23, 42, 0.76)',
                border: '2.5px solid rgba(255, 250, 235, 0.45)',
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.45)',
                color: '#fffbeb',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                fontSize: 'clamp(14px, 3.8vw, 24px)',
                fontWeight: 800,
                fontVariantNumeric: 'tabular-nums',
                lineHeight: 1,
                pointerEvents: 'none',
                zIndex: 2,
              }}
            >
              {clipNumber}
            </span>
          )}
        </button>

          {/* Salvaged brass burrow nameplate */}
          <div
            aria-hidden="true"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '2px clamp(6px, 2vw, 10px)',
                borderRadius: 4,
                background: 'linear-gradient(180deg, #e5bf67 0%, #b8832c 100%)',
                border: '1.5px solid #2a1b10',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45)',
                fontFamily: 'Georgia, "Times New Roman", Times, serif',
                fontSize: 'clamp(7.5px, 2vw, 10px)',
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: '#2a1b10',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
              }}
            >
              Wimbledon Common
            </span>
          </div>
        </div>

        {/* Right-hand 1970s burrow control & tartan speaker panel (desktop/tablet) */}
        {!isCompact && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px clamp(4px, 1.4vw, 8px)',
              borderRadius: 12,
              background: 'linear-gradient(180deg, #3a2417 0%, #2a1910 100%)',
              border: '2px solid #1c110b',
              boxShadow: 'inset 0 2px 6px rgba(0, 0, 0, 0.55)',
              gap: 10,
            }}
          >
            {/* Salvaged rotary bakelite tuner dials */}
            <div
              aria-hidden="true"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle at 32% 32%, #f1e6cc 0%, #cab891 65%, #9c885f 100%)',
                  border: '2px solid #1c110b',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    width: 4,
                    height: 16,
                    borderRadius: 2,
                    background: '#2a1b10',
                    transform: 'rotate(28deg)',
                  }}
                />
              </div>
            </div>

            {/* Woven Womble tartan & hessian speaker grille */}
            <div
              aria-hidden="true"
              style={{
                width: '100%',
                flex: '1 1 auto',
                minHeight: 54,
                borderRadius: 8,
                border: '2px solid #1c110b',
                backgroundColor: '#b99d73',
                backgroundImage: [
                  'repeating-linear-gradient(0deg, rgba(168, 42, 34, 0.34) 0px, rgba(168, 42, 34, 0.34) 3px, transparent 3px, transparent 14px)',
                  'repeating-linear-gradient(90deg, rgba(168, 42, 34, 0.34) 0px, rgba(168, 42, 34, 0.34) 3px, transparent 3px, transparent 14px)',
                  'repeating-linear-gradient(0deg, rgba(31, 78, 55, 0.36) 6px, rgba(31, 78, 55, 0.36) 8px, transparent 8px, transparent 14px)',
                  'repeating-linear-gradient(90deg, rgba(31, 78, 55, 0.36) 6px, rgba(31, 78, 55, 0.36) 8px, transparent 8px, transparent 14px)',
                ].join(', '),
                boxShadow: 'inset 0 2px 6px rgba(28, 17, 11, 0.55)',
              }}
            />
          </div>
        )}
      </div>

      {/* Turned wooden bun feet */}
      <div
        aria-hidden="true"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          width: '82%',
          padding: '0 8px',
          boxSizing: 'border-box',
        }}
      >
        {[0, 1].map((foot) => (
          <div
            key={foot}
            style={{
              width: 34,
              height: 10,
              borderRadius: '0 0 8px 8px',
              background: 'linear-gradient(180deg, #5c361b 0%, #3a200e 100%)',
              border: '2px solid #2a1b10',
              borderTop: 'none',
              boxShadow: `0 4px 8px ${shadowColor}`,
            }}
          />
        ))}
      </div>

    </div>
  );
};

export default RetroTV;
