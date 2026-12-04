import { useId, type CSSProperties } from 'react';

export interface ThreeDTownLogoProps {
  /** Rendered width of the vector logo (CSS length or pixels). */
  width?: number | string;
  /** Rendered height of the vector logo (CSS length or pixels). */
  height?: number | string;
  /** Optional CSS class name for layout or CTA styling. */
  className?: string;
  /** Optional inline styles. */
  style?: CSSProperties;
  /** Accessible label when used as a standalone graphic or CTA. */
  ariaLabel?: string;
  /** Mark true when placed beside an existing heading so screen readers skip duplicate text. */
  decorative?: boolean;
}

/**
 * Reusable pure-vector 3D Town emblem.
 * Bold "3D" wordmark paired with a bevelled "TOWN" banner ribbon and an
 * isometric 3D mini-skyline crest breaking out of the frame.
 */
export function ThreeDTownLogo({
  width = '100%',
  height = 'auto',
  className,
  style,
  ariaLabel = '3D Town',
  decorative = false,
}: ThreeDTownLogoProps) {
  const uid = useId().replace(/:/g, '');
  const metalId = `${uid}-metal`;
  const wordId = `${uid}-word`;
  const ribbonId = `${uid}-ribbon`;

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        display: 'inline-block',
        width,
        height: height === 'auto' ? undefined : height,
        aspectRatio: '480 / 132',
        overflow: 'visible',
        ...style,
      }}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : ariaLabel}
      aria-hidden={decorative ? true : undefined}
    >
      <svg
        viewBox="0 -14 480 132"
        width="100%"
        height="100%"
        style={{ display: 'block', overflow: 'visible', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={metalId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="35%" stopColor="#94A3B8" />
            <stop offset="70%" stopColor="#475569" />
            <stop offset="100%" stopColor="#F8FAFC" />
          </linearGradient>

          <linearGradient id={wordId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="46%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>

          <linearGradient id={ribbonId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#15868F" />
            <stop offset="55%" stopColor="#0E7490" />
            <stop offset="100%" stopColor="#164E63" />
          </linearGradient>
        </defs>

        {/* "3D" Wordmark shifted left, centred at x = 150 */}
        <g>
          <text
            x="150"
            y="53"
            textAnchor="middle"
            fill="#000000"
            fillOpacity="0.68"
            transform="translate(0, 3)"
            style={{
              fontFamily: '"Arial Black", "Impact", system-ui, sans-serif',
              fontSize: '60px',
              fontWeight: 900,
              letterSpacing: '0.08em',
            }}
          >
            3D
          </text>
          <text
            x="150"
            y="53"
            textAnchor="middle"
            fill={`url(#${wordId})`}
            stroke="#050811"
            strokeWidth="5"
            strokeLinejoin="round"
            paintOrder="stroke fill"
            style={{
              fontFamily: '"Arial Black", "Impact", system-ui, sans-serif',
              fontSize: '60px',
              fontWeight: 900,
              letterSpacing: '0.08em',
            }}
          >
            3D
          </text>
        </g>

        {/* Teal "TOWN" Banner Ribbon centred under 3D at x = 150 */}
        <g transform="translate(0, 4)">
          <rect
            x="30"
            y="67"
            width="240"
            height="40"
            rx="10"
            fill="#000000"
            fillOpacity="0.45"
            transform="translate(0, 2)"
          />
          <rect
            x="30"
            y="66"
            width="240"
            height="40"
            rx="10"
            fill={`url(#${ribbonId})`}
            stroke={`url(#${metalId})`}
            strokeWidth="1.8"
          />
          <text
            x="150"
            y="95"
            textAnchor="middle"
            fill="#000000"
            fillOpacity="0.45"
            transform="translate(0, 1.5)"
            style={{
              fontFamily: '"Arial Black", "Impact", system-ui, sans-serif',
              fontSize: '28px',
              fontWeight: 900,
              letterSpacing: '0.18em',
            }}
          >
            TOWN
          </text>
          <text
            x="150"
            y="95"
            textAnchor="middle"
            fill="#FFFFFF"
            style={{
              fontFamily: '"Arial Black", "Impact", system-ui, sans-serif',
              fontSize: '28px',
              fontWeight: 900,
              letterSpacing: '0.18em',
            }}
          >
            TOWN
          </text>
        </g>

        {/* Right-Side Isometric 3D Mini-Skyline Crest breaking out of the frame */}
        <g transform="translate(302, -4)">
          {/* Ground Shadow Diamond */}
          <polygon
            points="82,116 146,84 82,52 18,84"
            fill="#000000"
            fillOpacity="0.45"
          />
          {/* Isometric Base Plinth */}
          <polygon points="82,110 144,79 82,48 20,79" fill="#1E293B" stroke="#050811" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="20,79 82,110 82,118 20,87" fill="#0F172A" stroke="#050811" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="82,110 144,79 144,87 82,118" fill="#090D16" stroke="#050811" strokeWidth="2" strokeLinejoin="round" />

          {/* Back-Left Amber Tower */}
          <g>
            <polygon points="56,64 78,53 56,42 34,53" fill="#FDE047" stroke="#050811" strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="34,53 56,64 56,92 34,81" fill="#F59E0B" stroke="#050811" strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="56,64 78,53 78,81 56,92" fill="#B45309" stroke="#050811" strokeWidth="1.8" strokeLinejoin="round" />
          </g>

          {/* Tall Centre-Back Skyscraper */}
          <g>
            <polygon points="82,30 108,17 82,4 56,17" fill="#7DD3FC" stroke="#050811" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="56,17 82,30 82,88 56,75" fill="#0284C7" stroke="#050811" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="82,30 108,17 108,75 82,88" fill="#0369A1" stroke="#050811" strokeWidth="2" strokeLinejoin="round" />
            {/* Lit Windows */}
            <polygon points="62,28 70,32 70,39 62,35" fill="#FEF08A" />
            <polygon points="62,43 70,47 70,54 62,50" fill="#FEF08A" />
            <polygon points="62,58 70,62 70,69 62,65" fill="#FEF08A" />
            <polygon points="90,33 98,29 98,36 90,40" fill="#BAE6FD" />
            <polygon points="90,48 98,44 98,51 90,55" fill="#BAE6FD" />
            {/* Spire */}
            <line x1="82" y1="17" x2="82" y2="-4" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="82" cy="-5" r="3.5" fill="#EF4444" stroke="#050811" strokeWidth="1.2" />
          </g>

          {/* Front-Right Coral Block */}
          <g>
            <polygon points="108,76 130,65 108,54 86,65" fill="#FDA4AF" stroke="#050811" strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="86,65 108,76 108,100 86,89" fill="#E11D48" stroke="#050811" strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="108,76 130,65 130,89 108,100" fill="#9F1239" stroke="#050811" strokeWidth="1.8" strokeLinejoin="round" />
          </g>

          {/* Front-Centre Emerald Cube */}
          <g>
            <polygon points="80,92 100,82 80,72 60,82" fill="#6EE7B7" stroke="#050811" strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="60,82 80,92 80,108 60,98" fill="#10B981" stroke="#050811" strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="80,92 100,82 100,98 80,108" fill="#047857" stroke="#050811" strokeWidth="1.8" strokeLinejoin="round" />
          </g>
        </g>
      </svg>
    </div>
  );
}

export default ThreeDTownLogo;
