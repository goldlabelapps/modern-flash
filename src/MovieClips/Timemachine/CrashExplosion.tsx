import type { RefObject } from 'react';

export interface CrashExplosionProps {
  explosionRef: RefObject<HTMLDivElement | null>;
  flashRef: RefObject<SVGCircleElement | null>;
  shockwaveRef: RefObject<SVGCircleElement | null>;
  fireballOuterRef: RefObject<SVGPathElement | null>;
  fireballInnerRef: RefObject<SVGPathElement | null>;
  sparksRef: RefObject<SVGGElement | null>;
}

const SPARK_VECTORS = [
  { cx: 140, cy: 110, r: 5, color: '#22C55E', dx: -95, dy: -85 },
  { cx: 140, cy: 110, r: 4, color: '#15803D', dx: -115, dy: -35 },
  { cx: 140, cy: 110, r: 4.5, color: '#A7F3D0', dx: -60, dy: -110 },
  { cx: 140, cy: 110, r: 3.5, color: '#14532D', dx: -15, dy: -120 },
  { cx: 140, cy: 110, r: 5, color: '#22C55E', dx: 55, dy: -112 },
  { cx: 140, cy: 110, r: 4, color: '#15803D', dx: 105, dy: -75 },
  { cx: 140, cy: 110, r: 4.5, color: '#A7F3D0', dx: 118, dy: -25 },
  { cx: 140, cy: 110, r: 3.5, color: '#14532D', dx: -80, dy: 15 },
  { cx: 140, cy: 110, r: 3.5, color: '#15803D', dx: 82, dy: 18 },
];

export const CRASH_SPARK_VECTORS = SPARK_VECTORS;

export function CrashExplosion({
  explosionRef,
  flashRef,
  shockwaveRef,
  fireballOuterRef,
  fireballInnerRef,
  sparksRef,
}: CrashExplosionProps) {
  return (
    <div
      ref={explosionRef}
      data-testid="crash-explosion"
      style={{
        position: 'absolute',
        bottom: '0%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '125%',
        height: '125%',
        pointerEvents: 'none',
        opacity: 0,
        zIndex: 25,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg
        viewBox="0 0 280 200"
        style={{ width: '100%', height: '100%', overflow: 'visible' }}
        aria-hidden="true"
      >
        {/* Expanding shockwave ring */}
        <circle
          ref={shockwaveRef}
          cx="140"
          cy="115"
          r="24"
          fill="none"
          stroke="#A7F3D0"
          strokeWidth="4"
          opacity="0"
        />

        {/* Outer emerald starburst */}
        <path
          ref={fireballOuterRef}
          d="M140 24 L158 68 L204 42 L182 88 L234 94 L190 120 L226 156 L176 144 L178 184 L140 154 L102 184 L104 144 L54 156 L90 120 L46 94 L98 88 L76 42 L122 68 Z"
          fill="#15803D"
          stroke="#14532D"
          strokeWidth="2.5"
          strokeLinejoin="round"
          style={{ transformOrigin: '140px 115px' }}
        />

        {/* Inner vibrant emerald core */}
        <path
          ref={fireballInnerRef}
          d="M140 50 L152 82 L184 68 L168 98 L202 106 L170 122 L192 146 L158 136 L156 164 L140 140 L124 164 L122 136 L88 146 L110 122 L78 106 L112 98 L96 68 L128 82 Z"
          fill="#22C55E"
          style={{ transformOrigin: '140px 115px' }}
        />

        {/* Initial mint-emerald flash */}
        <circle
          ref={flashRef}
          cx="140"
          cy="115"
          r="34"
          fill="#A7F3D0"
          style={{ transformOrigin: '140px 115px' }}
        />

        {/* Flying sparks & debris */}
        <g ref={sparksRef}>
          {SPARK_VECTORS.map((spark, index) => (
            <circle
              key={index}
              cx={spark.cx}
              cy={spark.cy}
              r={spark.r}
              fill={spark.color}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
