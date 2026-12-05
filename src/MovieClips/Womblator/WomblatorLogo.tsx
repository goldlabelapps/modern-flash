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
  const chipGradId = `${uid}-chip`;
  const chipBorderId = `${uid}-chip-border`;
  const noisePatternId = `${uid}-noise`;
  const scanlinePatternId = `${uid}-scanlines`;
  const crtClipId = `${uid}-crt-clip`;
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
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="48%" stopColor={isDark ? '#fff3c4' : '#fde047'} />
            <stop offset="100%" stopColor={isDark ? '#fde047' : '#f59e0b'} />
          </linearGradient>

          <linearGradient id={woodGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7c4d2b" />
            <stop offset="55%" stopColor="#5c371d" />
            <stop offset="100%" stopColor="#3d2210" />
          </linearGradient>

          <linearGradient id={chipGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isDark ? '#332820' : '#2e241d'} />
            <stop offset="100%" stopColor={isDark ? '#18120e' : '#16110d'} />
          </linearGradient>

          <linearGradient id={chipBorderId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#fde047" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.7" />
          </linearGradient>

          <clipPath id={crtClipId}>
            <rect x="10" y="26" width="40" height="36" rx="4.5" />
          </clipPath>

          {/* 1970s CRT white-noise snow pattern */}
          <pattern id={noisePatternId} width="12" height="12" patternUnits="userSpaceOnUse">
            <rect width="12" height="12" fill="#232933" />
            <rect x="0" y="0" width="2" height="1.5" fill="#f8fafc" opacity="0.85" />
            <rect x="4" y="0" width="2" height="1.5" fill="#94a3b8" opacity="0.65" />
            <rect x="8" y="0" width="2" height="1.5" fill="#0f172a" opacity="0.8" />
            <rect x="2" y="1.5" width="2.5" height="1.5" fill="#e2e8f0" opacity="0.75" />
            <rect x="6" y="1.5" width="2" height="1.5" fill="#475569" opacity="0.7" />
            <rect x="10" y="1.5" width="2" height="1.5" fill="#f1f5f9" opacity="0.9" />
            <rect x="1" y="3" width="2" height="1.5" fill="#64748b" opacity="0.75" />
            <rect x="5" y="3" width="2.5" height="1.5" fill="#f8fafc" opacity="0.9" />
            <rect x="9" y="3" width="2" height="1.5" fill="#cbd5e1" opacity="0.6" />
            <rect x="0" y="4.5" width="2" height="1.5" fill="#cbd5e1" opacity="0.7" />
            <rect x="3" y="4.5" width="2" height="1.5" fill="#0f172a" opacity="0.85" />
            <rect x="7" y="4.5" width="2.5" height="1.5" fill="#e2e8f0" opacity="0.85" />
            <rect x="10" y="4.5" width="2" height="1.5" fill="#334155" opacity="0.75" />
            <rect x="2" y="6" width="2" height="1.5" fill="#f8fafc" opacity="0.9" />
            <rect x="5" y="6" width="2" height="1.5" fill="#475569" opacity="0.75" />
            <rect x="8" y="6" width="2" height="1.5" fill="#f1f5f9" opacity="0.7" />
            <rect x="0" y="7.5" width="2.5" height="1.5" fill="#1e293b" opacity="0.8" />
            <rect x="4" y="7.5" width="2" height="1.5" fill="#cbd5e1" opacity="0.85" />
            <rect x="7" y="7.5" width="2" height="1.5" fill="#64748b" opacity="0.65" />
            <rect x="10" y="7.5" width="2" height="1.5" fill="#f8fafc" opacity="0.8" />
            <rect x="1" y="9" width="2" height="1.5" fill="#e2e8f0" opacity="0.8" />
            <rect x="5" y="9" width="2.5" height="1.5" fill="#0f172a" opacity="0.75" />
            <rect x="9" y="9" width="2" height="1.5" fill="#f1f5f9" opacity="0.85" />
            <rect x="0" y="10.5" width="2" height="1.5" fill="#94a3b8" opacity="0.75" />
            <rect x="3" y="10.5" width="2" height="1.5" fill="#f8fafc" opacity="0.8" />
            <rect x="7" y="10.5" width="2" height="1.5" fill="#334155" opacity="0.8" />
            <rect x="10" y="10.5" width="2" height="1.5" fill="#cbd5e1" opacity="0.65" />
          </pattern>

          {/* 625-line PAL horizontal raster scanlines */}
          <pattern id={scanlinePatternId} width="4" height="3" patternUnits="userSpaceOnUse">
            <rect x="0" y="0" width="4" height="1.2" fill="#000000" fillOpacity="0.38" />
          </pattern>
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
          {/* CRT screen with 1970s white-noise snow */}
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
          <g clipPath={`url(#${crtClipId})`}>
            <rect x="10" y="26" width="40" height="36" fill={`url(#${noisePatternId})`} />
            {/* Horizontal static tear streaks */}
            <rect x="10" y="34" width="40" height="2" fill="#f8fafc" fillOpacity="0.28" />
            <rect x="10" y="49" width="40" height="1.5" fill="#e2e8f0" fillOpacity="0.22" />
            {/* Raster scanlines */}
            <rect x="10" y="26" width="40" height="36" fill={`url(#${scanlinePatternId})`} />
            {/* Curved CRT glass sheen */}
            <path
              d="M11 27 H36 L20 45 H11 Z"
              fill="#ffffff"
              fillOpacity="0.1"
            />
          </g>

          {/* Control strip */}
          <circle cx="60" cy="32" r="3.5" fill="#22c55e" />
          <rect x="56" y="42" width="8" height="2.5" rx="1" fill="#14100d" />
          <rect x="56" y="48" width="8" height="2.5" rx="1" fill="#14100d" />
          <rect x="56" y="54" width="8" height="2.5" rx="1" fill="#14100d" />
        </g>

        {/* Retro WOMBLATOR wordmark */}
        <g transform="translate(96, 0)">
          <text
            x="178"
            y="60"
            textAnchor="middle"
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
            x="178"
            y="60"
            textAnchor="middle"
            fill={`url(#${wordGradId})`}
            stroke={isDark ? '#1c140d' : '#231a14'}
            strokeWidth="2"
            strokeLinejoin="round"
            paintOrder="stroke fill"
            style={{
              fontFamily: 'Georgia, "Times New Roman", Times, serif',
              fontSize: 48,
              fontWeight: 900,
              letterSpacing: '0.03em',
            }}
          >
            WOMBLATOR
          </text>

          {/* PAL ARCHIVE broadcast chip centered under WOMBLATOR */}
          <g transform="translate(78, 0)">
            {/* Offset shadow */}
            <rect
              x="4"
              y="69"
              width="196"
              height="24"
              rx="6"
              fill={isDark ? '#020617' : '#14100d'}
              fillOpacity={isDark ? 0.75 : 0.35}
            />
            {/* Chip body */}
            <rect
              x="2"
              y="67"
              width="196"
              height="24"
              rx="6"
              fill={`url(#${chipGradId})`}
              stroke={`url(#${chipBorderId})`}
              strokeWidth="1.4"
            />
            {/* Subtle top bevel highlight */}
            <line
              x1="8"
              y1="68.5"
              x2="192"
              y2="68.5"
              stroke="#ffffff"
              strokeOpacity="0.16"
              strokeWidth="1"
              strokeLinecap="round"
            />
            {/* Mini PAL colour-bar swatch */}
            <rect
              x="9"
              y="72"
              width="24"
              height="14"
              rx="2.5"
              fill="#0b0f14"
              stroke="rgba(255, 255, 255, 0.2)"
              strokeWidth="0.8"
            />
            <rect x="11" y="73.5" width="5" height="11" fill="#f5efe0" />
            <rect x="16" y="73.5" width="5" height="11" fill="#f59e0b" />
            <rect x="21" y="73.5" width="5" height="11" fill="#14b8a6" />
            <rect x="26" y="73.5" width="5" height="11" fill="#ef4444" />
            {/* Hairline divider */}
            <line
              x1="40"
              y1="72"
              x2="40"
              y2="86"
              stroke="rgba(255, 255, 255, 0.18)"
              strokeWidth="1"
            />
            <text
              x="118"
              y="83.2"
              textAnchor="middle"
              fill="#fffbeb"
              style={{
                fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: '0.14em',
              }}
            >
              PAL ARCHIVE
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}

export default WomblatorLogo;
