import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { appleTheme, Button as AppleButton } from '../../themes/apple';

export interface ShowdownBannerProps {
  outcome: 'p1' | 'p2' | 'tie';
  isKnockout?: boolean;
  onNextRound: () => void;
  onExit?: () => void;
}

/**
 * High-Impact Showdown Outcome Graphic (Winner & Loser)
 *
 * Renders vector celebrations for Player 1 victory or defeat without
 * instructional chod. Driven by GSAP pop-in and bounce timelines.
 */
export function ShowdownBanner({
  outcome,
  isKnockout = false,
  onNextRound,
  onExit,
}: ShowdownBannerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const graphicRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!containerRef.current || !graphicRef.current) return;

    const ctx = gsap.context(() => {
      // Container entrance
      gsap.fromTo(
        containerRef.current,
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.8)' },
      );

      // Icon pop & rotation
      if (outcome === 'p1') {
        gsap.fromTo(
          graphicRef.current,
          { scale: 0.2, rotation: -20 },
          { scale: 1, rotation: 0, duration: 0.5, ease: 'elastic.out(1, 0.45)' },
        );
      } else if (outcome === 'p2') {
        gsap.fromTo(
          graphicRef.current,
          { scale: 0.4, y: -24 },
          { scale: 1, y: 0, duration: 0.45, ease: 'bounce.out' },
        );
      } else {
        gsap.fromTo(
          graphicRef.current,
          { scale: 0.5, rotation: 15 },
          { scale: 1, rotation: 0, duration: 0.4, ease: 'power2.out' },
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [outcome]);

  const isWin = outcome === 'p1';
  const isLoss = outcome === 'p2';

  const accentColor = isWin ? '#FCFF20' : isLoss ? '#EF4444' : '#94A3B8';
  const bgColor = isWin
    ? 'rgba(252, 255, 32, 0.14)'
    : isLoss
      ? 'rgba(239, 68, 68, 0.16)'
      : 'rgba(148, 163, 184, 0.14)';
  const borderColor = isWin
    ? 'rgba(252, 255, 32, 0.6)'
    : isLoss
      ? 'rgba(239, 68, 68, 0.6)'
      : 'rgba(148, 163, 184, 0.4)';

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-label={isWin ? 'Victory' : isLoss ? 'Computer Wins' : 'Draw'}
      style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px 28px',
        borderRadius: appleTheme.radii.lg,
        background: 'rgba(14, 14, 18, 0.92)',
        border: `2px solid ${borderColor}`,
        boxShadow: `0 0 32px ${bgColor}, 0 20px 40px rgba(0, 0, 0, 0.85)`,
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        gap: '12px',
        minWidth: '220px',
      }}
    >
      {/* Dynamic Celebration / Defeat SVG Graphic */}
      <svg
        ref={graphicRef}
        viewBox="0 0 120 120"
        width="96"
        height="96"
        style={{ overflow: 'visible', filter: `drop-shadow(0 0 14px ${accentColor}88)` }}
      >
        {isWin ? (
          /* Winner Graphic: Radiant Stars & Golden Trophy / Crown */
          <g>
            {/* Sunburst background rays */}
            <circle cx="60" cy="60" r="48" fill="none" stroke="#FCFF20" strokeWidth="1" strokeDasharray="4 6" opacity="0.4" />
            <circle cx="60" cy="60" r="38" fill="rgba(252, 255, 32, 0.15)" />

            {/* Sparkle stars */}
            <path d="M 24 30 L 26 34 L 30 36 L 26 38 L 24 42 L 22 38 L 18 36 L 22 34 Z" fill="#FCFF20" />
            <path d="M 96 26 L 98 30 L 102 32 L 98 34 L 96 38 L 94 34 L 90 32 L 94 30 Z" fill="#22C55E" />
            <path d="M 90 84 L 92 87 L 95 88 L 92 89 L 90 92 L 88 89 L 85 88 L 88 87 Z" fill="#FCFF20" />

            {/* Laurel Wreath */}
            <path
              d="M 30 74 C 26 58 32 42 42 34 M 90 74 C 94 58 88 42 78 34"
              fill="none"
              stroke="#22C55E"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Golden Crown */}
            <path
              d="M 36 78 L 32 46 L 48 58 L 60 40 L 72 58 L 88 46 L 84 78 Z"
              fill="#FCFF20"
              stroke="#2A2A2A"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Crown base band */}
            <rect x="36" y="78" width="48" height="8" rx="3" fill="#EAB308" stroke="#2A2A2A" strokeWidth="2" />
            {/* Jewels */}
            <circle cx="60" cy="82" r="2.5" fill="#EF4444" />
            <circle cx="48" cy="82" r="2" fill="#38BDF8" />
            <circle cx="72" cy="82" r="2" fill="#38BDF8" />
            {/* Crown peak gems */}
            <circle cx="32" cy="46" r="3" fill="#FFFFFF" />
            <circle cx="60" cy="40" r="3.5" fill="#FFFFFF" />
            <circle cx="88" cy="46" r="3" fill="#FFFFFF" />
          </g>
        ) : isLoss ? (
          /* Loser Graphic: Shattered Skull / Broken Crown */
          <g>
            <circle cx="60" cy="60" r="44" fill="rgba(239, 68, 68, 0.12)" stroke="#EF4444" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />

            {/* Skull Face */}
            <path
              d="M 40 46 C 40 32 80 32 80 46 C 80 56 74 64 72 72 L 48 72 C 46 64 40 56 40 46 Z"
              fill="#1F2937"
              stroke="#EF4444"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Jagged crack line */}
            <path
              d="M 60 34 L 56 44 L 64 52 L 58 62"
              fill="none"
              stroke="#EF4444"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Hollow Eyes */}
            <ellipse cx="50" cy="50" rx="4.5" ry="6" fill="#EF4444" />
            <ellipse cx="70" cy="50" rx="4.5" ry="6" fill="#EF4444" />
            {/* Teeth */}
            <rect x="52" y="72" width="4" height="6" fill="#EF4444" />
            <rect x="58" y="72" width="4" height="6" fill="#EF4444" />
            <rect x="64" y="72" width="4" height="6" fill="#EF4444" />

            {/* Crossed Bones Beneath */}
            <path
              d="M 32 84 L 88 84 M 36 80 L 40 88 M 84 80 L 80 88"
              fill="none"
              stroke="#6B7280"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        ) : (
          /* Tie Graphic: Balanced Scales */
          <g>
            <circle cx="60" cy="60" r="42" fill="rgba(148, 163, 184, 0.1)" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1="60" y1="30" x2="60" y2="84" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
            <line x1="36" y1="46" x2="84" y2="46" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
            <polygon points="60,26 56,32 64,32" fill="#94A3B8" />
            {/* Left pan */}
            <path d="M 36 46 L 28 66 L 44 66 Z" fill="rgba(148, 163, 184, 0.3)" stroke="#94A3B8" strokeWidth="1.5" />
            {/* Right pan */}
            <path d="M 84 46 L 76 66 L 92 66 Z" fill="rgba(148, 163, 184, 0.3)" stroke="#94A3B8" strokeWidth="1.5" />
            {/* Base */}
            <rect x="46" y="84" width="28" height="6" rx="2" fill="#94A3B8" />
          </g>
        )}
      </svg>

      {/* Outcome Title (Single Word or K.O.) */}
      <div
        style={{
          fontSize: isKnockout ? '26px' : '22px',
          fontWeight: 900,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: accentColor,
          fontFamily: appleTheme.typography.monoFontFamily,
          textShadow: `0 0 16px ${accentColor}88`,
        }}
      >
        {isKnockout
          ? isWin
            ? 'K.O. VICTORY'
            : 'K.O. DEFEAT'
          : isWin
            ? 'ROUND WON'
            : isLoss
              ? 'COMPUTER WINS'
              : 'DRAW'}
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '8px', marginTop: '6px', alignItems: 'center' }}>
        {onExit && (
          <AppleButton
            variant="outline"
            size="md"
            label="Exit"
            onClick={onExit}
            style={{
              background: 'transparent',
              border: '1.5px solid rgba(255, 255, 255, 0.35)',
              color: '#FFFFFF',
              boxShadow: 'none',
              minWidth: '90px',
              fontWeight: 700,
            }}
          />
        )}
        <AppleButton
          variant="primary"
          size="md"
          label={isKnockout ? 'New Match' : 'Next Round'}
          onClick={onNextRound}
          style={{
            minWidth: '130px',
            background: isWin ? '#FCFF20' : '#15868F',
            color: isWin ? '#18181B' : '#FFFFFF',
            fontWeight: 800,
          }}
        />
      </div>
    </div>
  );
}

export default ShowdownBanner;
