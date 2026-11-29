/**
 * Classic Casino Baize Poker Table Felt Background
 *
 * Implements a rich, tightly-fitted casino baize with:
 * - Deep radial spotlight illumination (rich emerald center fading to dark forest edge)
 * - Padded leather/mahogany rail rim with layered inset drop shadows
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
        background: 'radial-gradient(ellipse 95% 90% at 50% 50%, #156239 0%, #0d4426 42%, #072a17 80%, #03140a 100%)',
        boxShadow:
          'inset 0 0 120px rgba(0, 0, 0, 0.85), inset 0 0 40px rgba(0, 0, 0, 0.95), inset 0 0 0 4px #1c130c, inset 0 0 0 6px rgba(0, 0, 0, 0.6)',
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
            values="0 0 0 0 0.1   0 0 0 0 0.5   0 0 0 0 0.2   0 0 0 0.6 0"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#pokerBaizeNoise)" />
      </svg>

      {/* Overhead Casino Chandelier Spotlight Glow */}
      <div
        style={{
          position: 'absolute',
          top: '25%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '80%',
          height: '65%',
          background: 'radial-gradient(ellipse at center, rgba(34, 197, 94, 0.15) 0%, rgba(21, 98, 57, 0.05) 55%, transparent 75%)',
          filter: 'blur(32px)',
        }}
      />
    </div>
  );
}

export default PokerFeltBackground;
