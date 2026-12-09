import { WORDPRESS_PRESET_COLORS } from '../../themes/wordpress';

/**
 * Blueberry Baize Poker Table Felt Background
 *
 * Implements a rich, tightly-fitted baize using the Modern WordPress Blueberry palette:
 * - Radial spotlight illumination (Primary Blueberry fading to Deep & Dark Blueberry)
 * - Inset rail rim with layered Dark Blueberry shadows
 * - Micro-turbulent baize wool weave texture via SVG filter
 * - Zero markings as requested
 */
export function PokerFeltBackground() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
        background: `radial-gradient(ellipse 95% 90% at 50% 50%, ${WORDPRESS_PRESET_COLORS.blueberry1} 0%, ${WORDPRESS_PRESET_COLORS.deepBlueberry} 48%, ${WORDPRESS_PRESET_COLORS.darkBlueberry} 100%)`,
        boxShadow:
          'inset 0 0 120px rgba(8, 40, 187, 0.72), inset 0 0 40px rgba(8, 40, 187, 0.85), inset 0 0 0 4px rgba(8, 40, 187, 0.9), inset 0 0 0 6px rgba(199, 209, 255, 0.16)',
      }}
    >
      {/* Subtle Wool / Baize Weave SVG Texture */}
      <svg
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0.14,
          mixBlendMode: 'overlay',
        }}
      >
        <filter id="pokerBaizeNoise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.75"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.22   0 0 0 0 0.35   0 0 0 0 0.91   0 0 0 0.6 0"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#pokerBaizeNoise)" />
      </svg>

      {/* Overhead Chandelier Spotlight Glow */}
      <div
        style={{
          position: 'absolute',
          top: '25%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '80%',
          height: '65%',
          background:
            'radial-gradient(ellipse at center, rgba(199, 209, 255, 0.22) 0%, rgba(56, 88, 233, 0.12) 55%, transparent 75%)',
          filter: 'blur(32px)',
        }}
      />
    </div>
  );
}

export default PokerFeltBackground;
