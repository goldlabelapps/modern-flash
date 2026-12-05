import { useId, type CSSProperties } from 'react';
import type { WomblatorMode } from './types';
import madameCholetImg from './assets/chatGPT/womble chairlift.jpg';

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
  ariaLabel = 'The Womblator',
  decorative = false,
}: WomblatorLogoProps) {
  const uid = useId().replace(/:/g, '');
  const wordGradId = `${uid}-word`;
  const woodGradId = `${uid}-wood`;
  const pillGradId = `${uid}-pill`;
  const pillBorderId = `${uid}-pill-border`;
  const thePillGradId = `${uid}-the-pill`;
  const scanlinePatternId = `${uid}-scanlines`;
  const crtClipId = `${uid}-crt-clip`;
  const noseClipId = `${uid}-nose-clip`;
  const isDark = mode === 'dark';

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        display: 'inline-block',
        width,
        height: height === 'auto' ? undefined : height,
        aspectRatio: '480 / 96',
        overflow: 'visible',
        ...style,
      }}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : ariaLabel}
      aria-hidden={decorative ? true : undefined}
    >
      <svg
        viewBox="0 0 480 96"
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

          <linearGradient id={pillGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1e4d3b" />
            <stop offset="55%" stopColor="#133528" />
            <stop offset="100%" stopColor="#0b2219" />
          </linearGradient>

          <linearGradient id={pillBorderId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#fde68a" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0.9" />
          </linearGradient>

          <linearGradient id={thePillGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#c94132" />
            <stop offset="100%" stopColor="#852016" />
          </linearGradient>

          <clipPath id={crtClipId}>
            <rect x="10" y="26" width="40" height="36" rx="4.5" />
          </clipPath>

          {/* Tight snout & nose-tip clip so Madame Cholet's nose pops out of the TV bezel */}
          <clipPath id={noseClipId}>
            <ellipse cx="52.5" cy="46.2" rx="6.5" ry="4.4" />
          </clipPath>

          {/* 625-line PAL horizontal raster scanlines */}
          <pattern id={scanlinePatternId} width="4" height="3" patternUnits="userSpaceOnUse">
            <rect x="0" y="0" width="4" height="1.2" fill="#000000" fillOpacity="0.38" />
          </pattern>
        </defs>

        {/* Left emblem: mini 1970s rabbit-ear CRT */}
        <g transform="translate(0, 1) scale(1.2)">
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
            <image
              href={madameCholetImg}
              x="-4"
              y="9"
              width="140"
              height="140"
              preserveAspectRatio="xMidYMid slice"
            />
            {/* Subtle raster scanlines */}
            <rect x="10" y="26" width="40" height="36" fill={`url(#${scanlinePatternId})`} opacity="0.4" />
            {/* Curved CRT glass sheen */}
            <path
              d="M11 27 H36 L20 45 H11 Z"
              fill="#ffffff"
              fillOpacity="0.12"
            />
          </g>

          {/* Control strip */}
          <circle cx="60" cy="32" r="3.5" fill="#22c55e" />
          <rect x="56" y="42" width="8" height="2.5" rx="1" fill="#14100d" />
          <rect x="56" y="48" width="8" height="2.5" rx="1" fill="#14100d" />
          <rect x="56" y="54" width="8" height="2.5" rx="1" fill="#14100d" />

          {/* Pop-out nose & snout over the CRT bezel */}
          <ellipse
            cx="53.2"
            cy="47.2"
            rx="6.2"
            ry="4.2"
            fill="#000000"
            fillOpacity="0.35"
          />
          <g clipPath={`url(#${noseClipId})`}>
            <image
              href={madameCholetImg}
              x="-4"
              y="9"
              width="140"
              height="140"
              preserveAspectRatio="xMidYMid slice"
            />
          </g>
        </g>

        {/* Retro THE WOMBLATOR wordmark */}
        <g transform="translate(106, 0)">
          {/* Widened horizontal background pill behind WOMBLATOR */}
          <rect
            x="-10"
            y="28"
            width="376"
            height="58"
            rx="14"
            fill="#000000"
            fillOpacity="0.42"
            transform="translate(0, 3)"
          />
          <rect
            x="-10"
            y="28"
            width="376"
            height="58"
            rx="14"
            fill={`url(#${pillGradId})`}
            stroke={`url(#${pillBorderId})`}
            strokeWidth="2"
          />

          <text
            x="178"
            y="73"
            textAnchor="middle"
            fill="#000000"
            fillOpacity="0.45"
            transform="translate(0, 2)"
            style={{
              fontFamily: 'Georgia, "Times New Roman", Times, serif',
              fontSize: 46,
              fontWeight: 900,
              letterSpacing: '0.03em',
            }}
          >
            WOMBLATOR
          </text>
          <text
            x="178"
            y="73"
            textAnchor="middle"
            fill={`url(#${wordGradId})`}
            stroke="#1c140d"
            strokeWidth="2"
            strokeLinejoin="round"
            paintOrder="stroke fill"
            style={{
              fontFamily: 'Georgia, "Times New Roman", Times, serif',
              fontSize: 46,
              fontWeight: 900,
              letterSpacing: '0.03em',
            }}
          >
            WOMBLATOR
          </text>

          {/* Supertext badge: THE overlapping the top edge of the WOMBLATOR pill */}
          <rect
            x="141"
            y="12"
            width="74"
            height="22"
            rx="7"
            fill="#000000"
            fillOpacity="0.4"
            transform="translate(0, 2)"
          />
          <rect
            x="141"
            y="12"
            width="74"
            height="22"
            rx="7"
            fill={`url(#${thePillGradId})`}
            stroke={`url(#${pillBorderId})`}
            strokeWidth="1.6"
          />
          <text
            x="178"
            y="27.5"
            textAnchor="middle"
            fill="#000000"
            fillOpacity="0.4"
            transform="translate(0, 1)"
            style={{
              fontFamily: '"Arial Black", "Impact", system-ui, sans-serif',
              fontSize: 13,
              fontWeight: 900,
              letterSpacing: '0.26em',
            }}
          >
            THE
          </text>
          <text
            x="178"
            y="27.5"
            textAnchor="middle"
            fill="#ffffff"
            style={{
              fontFamily: '"Arial Black", "Impact", system-ui, sans-serif',
              fontSize: 13,
              fontWeight: 900,
              letterSpacing: '0.26em',
            }}
          >
            THE
          </text>
        </g>
      </svg>
    </div>
  );
}

export default WomblatorLogo;
