import { useId, type CSSProperties } from 'react';
import type { WomblatorMode } from './types';

export interface WomblatorLogoProps {
  /** Rendered width of the vector logo (CSS length or pixels). */
  width?: number | string;
  /** Rendered height of the vector logo (CSS length or pixels). */
  height?: number | string;
  /** Colour mode for contrast calibration. */
  mode?: WomblatorMode;
  /** Optional CSS class name. */
  className?: string;
  /** Optional inline styles. */
  style?: CSSProperties;
  /** Accessible label when used as a standalone graphic. */
  ariaLabel?: string;
  /** Mark true when placed beside an existing heading. */
  decorative?: boolean;
}

/**
 * Pure-vector 1970s PAL-era Womblator emblem.
 */
export function WomblatorLogo({
  width = 'min(380px, 86vw)',
  height = 'auto',
  mode = 'light',
  className,
  style,
  ariaLabel = 'Womblator',
  decorative = false,
}: WomblatorLogoProps) {
  const uid = useId().replace(/:/g, '');
  const wordGradId = `${uid}-word`;
  const woodGradId = `${uid}-wood`;
  const isDark = mode === 'dark';

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        display: 'inline-block',
        width,
        height: height === 'auto' ? undefined : height,
        aspectRatio: '460 / 96',
        overflow: 'visible',
        ...style,
      }}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : ariaLabel}
      aria-hidden={decorative ? true : undefined}
    >
      <svg
        viewBox="0 0 460 96"
        width="100%"
        height="100%"
        style={{ display: 'block', overflow: 'visible', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={wordGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isDark ? '#fff7e6' : '#c26d1f'} />
            <stop offset="52%" stopColor={isDark ? '#f5c26b' : '#9a5214'} />
            <stop offset="100%" stopColor={isDark ? '#d9822b' : '#5c371d'} />
          </linearGradient>

          <linearGradient id={woodGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7c4d2b" />
            <stop offset="55%" stopColor="#5c371d" />
            <stop offset="100%" stopColor="#3d2210" />
          </linearGradient>
        </defs>

        {/* Left emblem: mini 1970s rabbit-ear CRT */}
        <g transform="translate(8, 6)">
          {/* Aerials */}
          <line
            x1="38"
            y1="18"
            x2="20"
            y2="3"
            stroke={isDark ? '#cbd5e1' : '#475569'}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <line
            x1="38"
            y1="18"
            x2="56"
            y2="3"
            stroke={isDark ? '#cbd5e1' : '#475569'}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="20" cy="3" r="2.8" fill="#15868F" />
          <circle cx="56" cy="3" r="2.8" fill="#15868F" />

          {/* Shadow */}
          <rect x="6" y="21" width="68" height="54" rx="10" fill="#14100d" />
          {/* Walnut TV cabinet */}
          <rect
            x="2"
            y="17"
            width="68"
            height="54"
            rx="10"
            fill={`url(#${woodGradId})`}
            stroke="#2b2118"
            strokeWidth="2.5"
          />
          {/* CRT screen with PAL colour bars */}
          <rect
            x="8"
            y="24"
            width="44"
            height="40"
            rx="6"
            fill="#0b0f14"
            stroke="#1e1b18"
            strokeWidth="2"
          />
          <rect x="12" y="28" width="9" height="32" fill="#f5efe0" opacity="0.9" />
          <rect x="21" y="28" width="9" height="32" fill="#f59e0b" opacity="0.9" />
          <rect x="30" y="28" width="9" height="32" fill="#14b8a6" opacity="0.9" />
          <rect x="39" y="28" width="9" height="32" fill="#ef4444" opacity="0.9" />

          {/* Control strip */}
          <circle cx="60" cy="32" r="3.5" fill="#22c55e" />
          <rect x="56" y="42" width="8" height="2.5" rx="1" fill="#14100d" />
          <rect x="56" y="48" width="8" height="2.5" rx="1" fill="#14100d" />
          <rect x="56" y="54" width="8" height="2.5" rx="1" fill="#14100d" />
        </g>

        {/* Retro WOMBLATOR wordmark */}
        <g transform="translate(96, 0)">
          <text
            x="0"
            y="60"
            fill={isDark ? '#020617' : '#2b2118'}
            fillOpacity={isDark ? 0.85 : 0.25}
            transform="translate(3, 3)"
            style={{
              fontFamily: 'Georgia, "Times New Roman", Times, serif',
              fontSize: 48,
              fontWeight: 900,
              letterSpacing: '0.03em',
            }}
          >
            WOMBLATOR
          </text>
          <text
            x="0"
            y="60"
            fill={`url(#${wordGradId})`}
            stroke={isDark ? '#2b2118' : '#231a14'}
            strokeWidth="1.2"
            style={{
              fontFamily: 'Georgia, "Times New Roman", Times, serif',
              fontSize: 48,
              fontWeight: 900,
              letterSpacing: '0.03em',
            }}
          >
            WOMBLATOR
          </text>

          {/* Subtitle rule & tag */}
          <rect
            x="2"
            y="70"
            width="132"
            height="18"
            rx="4"
            fill={isDark ? '#2a211b' : '#231a14'}
          />
          <text
            x="68"
            y="83"
            textAnchor="middle"
            fill="#f5efe0"
            style={{
              fontFamily: 'Georgia, "Times New Roman", Times, serif',
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '0.16em',
            }}
          >
            PAL ARCHIVE
          </text>
        </g>
      </svg>
    </div>
  );
}

export default WomblatorLogo;
