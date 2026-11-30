import React from 'react';

export interface CrownProps {
  size?: number | string;
  color?: string;
  accentColor?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Authentic vector SVG Tudor Crown heraldry for the Govmint portal movie.
 *
 * Designed with precise vector geometry, high-contrast GDS tokens,
 * and zero external dependencies.
 */
export const Crown: React.FC<CrownProps> = ({
  size = 64,
  color = '#FFFFFF',
  accentColor = '#FFDD00',
  className,
  style,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
      aria-hidden="true"
    >
      {/* Top Cross Pattee */}
      <path
        d="M38 4h4v6h-4z M35 7h10v2h-10z"
        fill={accentColor}
      />
      {/* Orb beneath cross */}
      <circle cx="40" cy="13" r="3" fill={accentColor} />

      {/* Main Arch rib curves */}
      <path
        d="M40 16 C30 18, 16 26, 16 38 C24 36, 32 38, 40 42 C48 38, 56 36, 64 38 C64 26, 50 18, 40 16 Z"
        fill="rgba(255, 221, 0, 0.12)"
        stroke={accentColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Centre Arch */}
      <path
        d="M40 16 V42"
        stroke={accentColor}
        strokeWidth="2"
        strokeDasharray="2 2"
      />

      {/* Diadem Circlet / Rim */}
      <rect
        x="12"
        y="42"
        width="56"
        height="12"
        rx="2"
        fill="#0B0C0C"
        stroke={color}
        strokeWidth="2"
      />

      {/* Jewels on Circlet */}
      <circle cx="20" cy="48" r="2.5" fill={accentColor} />
      <rect x="28" y="46" width="4" height="4" rx="1" fill="#1D70B8" />
      <circle cx="40" cy="48" r="3" fill="#D4351C" />
      <rect x="48" y="46" width="4" height="4" rx="1" fill="#1D70B8" />
      <circle cx="60" cy="48" r="2.5" fill={accentColor} />

      {/* Crosses and Fleurons on Rim Peak */}
      <path
        d="M16 42 L16 37 L19 39 L22 36 L25 42 M35 42 L35 34 L38 36 L40 33 L42 36 L45 34 L45 42 M55 42 L58 36 L61 39 L64 37 L64 42"
        stroke={accentColor}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Ermine Base Band */}
      <rect
        x="10"
        y="54"
        width="60"
        height="6"
        rx="1"
        fill="#FFFFFF"
        stroke="#0B0C0C"
        strokeWidth="1"
      />
      {/* Ermine spots */}
      <path
        d="M20 56v2 M32 56v2 M40 56v2 M48 56v2 M60 56v2"
        stroke="#0B0C0C"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
};
