import { useState, type FC, type RefObject } from 'react';
import type { WomblatorMode } from './types';

export interface RetroTVProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  videoUrl: string;
  title: string;
  hasStarted: boolean;
  isPlaying: boolean;
  isMuted?: boolean;
  isFavourite?: boolean;
  mode?: WomblatorMode;
  onTogglePlay: () => void;
  onToggleMute?: () => void;
  onToggleFavourite?: () => void;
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
  isPlaying,
  isMuted = false,
  isFavourite = false,
  mode = 'light',
  onTogglePlay,
  onToggleMute,
  onToggleFavourite,
  onPlayStateChange,
  onEnded,
}) => {
  const [isFavFocused, setIsFavFocused] = useState(false);
  const [isMuteFocused, setIsMuteFocused] = useState(false);
  const isDark = mode === 'dark';
  const shadowColor = isDark ? '#020617' : '#2A2A2A';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
      }}
    >
      {/* 1970s rabbit-ear aerials */}
      <svg
        viewBox="0 0 180 34"
        width={160}
        height={30}
        aria-hidden="true"
        style={{ display: 'block', marginBottom: -2 }}
      >
        <line
          x1="90"
          y1="30"
          x2="42"
          y2="4"
          stroke={isDark ? '#94a3b8' : '#475569'}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <line
          x1="90"
          y1="30"
          x2="138"
          y2="4"
          stroke={isDark ? '#94a3b8' : '#475569'}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="42" cy="4" r="3" fill="#15868F" />
        <circle cx="138" cy="4" r="3" fill="#15868F" />
        <rect
          x="74"
          y="26"
          width="32"
          height="8"
          rx="3"
          fill="#2A2A2A"
        />
      </svg>

      {/* Walnut cabinet */}
      <div
        style={{
          width: '100%',
          padding: '14px 14px 16px',
          boxSizing: 'border-box',
          borderRadius: 18,
          background:
            'linear-gradient(145deg, #7c4d2b 0%, #5c371d 55%, #462814 100%)',
          border: '3px solid #2A2A2A',
          boxShadow: `6px 6px 0px 0px ${shadowColor}, inset 0 2px 0 rgba(255,255,255,0.16)`,
          display: 'grid',
          gridTemplateColumns: '1fr 56px',
          gap: 12,
          alignItems: 'stretch',
        }}
      >
        {/* CRT screen bezel & clickable viewport */}
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
          style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '4 / 3',
            padding: 0,
            margin: 0,
            borderRadius: 16,
            border: '4px solid #1e1b18',
            background: '#0b0f14',
            overflow: 'hidden',
            cursor: 'pointer',
            boxShadow: 'inset 0 0 18px rgba(0, 0, 0, 0.85)',
            outlineOffset: 3,
          }}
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
            style={{
              display: 'block',
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              opacity: hasStarted ? 1 : 0,
            }}
          />
        </button>

        {/* Right-hand 1970s control & speaker panel */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 6px',
            borderRadius: 10,
            background: '#2c221c',
            border: '2px solid #1e1611',
            boxShadow: 'inset 0 2px 6px rgba(0, 0, 0, 0.6)',
          }}
        >
          {/* Control buttons: Favourite & Mute */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              type="button"
              onClick={onToggleFavourite}
              onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible')) {
                  setIsFavFocused(true);
                }
              }}
              onBlur={() => setIsFavFocused(false)}
              aria-label={
                isFavourite
                  ? `Remove ${title} from favourites`
                  : `Add ${title} to favourites`
              }
              aria-pressed={isFavourite}
              style={{
                width: 44,
                height: 44,
                padding: 0,
                margin: 0,
                borderRadius: 10,
                border: `2px solid ${isFavourite ? '#ef4444' : '#14100d'}`,
                background: isFavourite ? 'rgba(239, 68, 68, 0.16)' : '#1c1612',
                color: isFavourite ? '#ef4444' : '#d6d3d1',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(0,0,0,0.5)',
                outline: isFavFocused ? '3px solid #15868F' : 'none',
                outlineOffset: 2,
              }}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill={isFavourite ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible')) {
                  setIsMuteFocused(true);
                }
              }}
              onBlur={() => setIsMuteFocused(false)}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              aria-pressed={isMuted}
              style={{
                width: 44,
                height: 44,
                padding: 0,
                margin: 0,
                borderRadius: 10,
                border: `2px solid ${isMuted ? '#f59e0b' : '#14100d'}`,
                background: isMuted ? 'rgba(245, 158, 11, 0.16)' : '#1c1612',
                color: isMuted ? '#f59e0b' : '#d6d3d1',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(0,0,0,0.5)',
                outline: isMuteFocused ? '3px solid #15868F' : 'none',
                outlineOffset: 2,
              }}
            >
              {isMuted ? (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              ) : (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              )}
            </button>
          </div>

          {/* Speaker grille slats */}
          <div
            aria-hidden="true"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              width: '100%',
              padding: '0 4px',
              boxSizing: 'border-box',
            }}
          >
            {[0, 1, 2, 3, 4, 5].map((slat) => (
              <div
                key={slat}
                style={{
                  height: 3,
                  borderRadius: 2,
                  background: '#14100d',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RetroTV;
