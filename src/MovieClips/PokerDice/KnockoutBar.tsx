import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export interface KnockoutBarProps {
  /** Momentum value from -2 (Computer KO) to +2 (Player 1 KO). Neutral is 0. */
  momentum: number;
  /** Whether the match ended in a knockout. */
  isKnockout: boolean;
  /** Winner of the knockout match. */
  winner: 'p1' | 'p2' | null;
  /** Cumulative rounds won by Player 1. */
  p1Wins?: number;
  /** Cumulative rounds won by Computer. */
  p2Wins?: number;
  /** Current round number. */
  roundNumber?: number;
}

/**
 * Street Fighter Style Tug-of-War Knockout Bar
 *
 * Displays a dynamic duel health/momentum gauge where each round win pushes
 * the line into opponent territory. Winning 2 in a row triggers a K.O.
 */
export function KnockoutBar({
  momentum,
  isKnockout,
  winner,
  p1Wins,
  p2Wins,
  roundNumber,
}: KnockoutBarProps) {
  const barContainerRef = useRef<HTMLDivElement | null>(null);
  const koBadgeRef = useRef<HTMLDivElement | null>(null);

  // Clamp momentum between -2 and +2
  const clamped = Math.max(-2, Math.min(2, momentum));
  // Convert -2..+2 to percentage (0% to 100%, neutral is 50%)
  const p1Percentage = Math.round(((clamped + 2) / 4) * 100);

  // Screen shake & hit flash animation on momentum change
  useEffect(() => {
    if (!barContainerRef.current) return;

    gsap.fromTo(
      barContainerRef.current,
      { x: momentum > 0 ? 6 : momentum < 0 ? -6 : 0, scale: 1.02 },
      { x: 0, scale: 1, duration: 0.35, ease: 'elastic.out(1, 0.4)' },
    );

    if (isKnockout && koBadgeRef.current) {
      gsap.fromTo(
        koBadgeRef.current,
        { scale: 2.4, opacity: 0, rotation: -12 },
        { scale: 1, opacity: 1, rotation: 0, duration: 0.45, ease: 'back.out(2.2)' },
      );
    }
  }, [momentum, isKnockout]);

  return (
    <div
      ref={barContainerRef}
      role="meter"
      aria-valuenow={clamped}
      aria-valuemin={-2}
      aria-valuemax={2}
      aria-label="Knockout Tug of War Momentum"
      style={{
        width: '100%',
        maxWidth: '740px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '4px',
        userSelect: 'none',
      }}
    >
      {/* Top Labels: You vs Computer */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0 4px',
          fontSize: '11px',
          fontWeight: 900,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        <span
          style={{
            color: '#FCFF20',
            textShadow: clamped > 0 ? '0 0 10px rgba(252, 255, 32, 0.8)' : 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <span>You {typeof p1Wins === 'number' ? `(${p1Wins})` : ''}</span>
          <span style={{ fontSize: '9px', opacity: 0.7 }}>
            {clamped > 0 ? `+${clamped}` : ''}
          </span>
        </span>

        {/* Central K.O. Emblem */}
        <div
          ref={koBadgeRef}
          style={{
            padding: '2px 10px',
            borderRadius: '4px',
            background: isKnockout ? '#EF4444' : '#18181B',
            border: `1.5px solid ${isKnockout ? '#F87171' : 'rgba(255, 255, 255, 0.2)'}`,
            color: isKnockout ? '#FFFFFF' : 'rgba(255, 255, 255, 0.65)',
            fontSize: '12px',
            fontWeight: 900,
            letterSpacing: '0.12em',
            boxShadow: isKnockout ? '0 0 20px #EF4444' : 'none',
            transition: 'background 0.25s ease',
          }}
        >
          {isKnockout ? 'K.O.' : roundNumber ? `RD ${roundNumber}` : 'VS'}
        </div>

        <span
          style={{
            color: '#38BDF8',
            textShadow: clamped < 0 ? '0 0 10px rgba(56, 189, 248, 0.8)' : 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <span style={{ fontSize: '9px', opacity: 0.7 }}>
            {clamped < 0 ? `+${Math.abs(clamped)}` : ''}
          </span>
          <span>{typeof p2Wins === 'number' ? `(${p2Wins}) ` : ''}Computer</span>
        </span>
      </div>

      {/* Street Fighter Styled Dual Bar Container */}
      <div
        style={{
          width: '100%',
          height: '16px',
          background: '#0F1117',
          border: '2px solid #27272A',
          borderRadius: '4px',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.8), 0 2px 8px rgba(0,0,0,0.5)',
        }}
      >
        {/* Player 1 Territory (Left to Right) */}
        <div
          style={{
            width: `${p1Percentage}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #CA8A04 0%, #FCFF20 100%)',
            boxShadow: clamped > 0 ? '0 0 12px rgba(252, 255, 32, 0.6)' : 'none',
            transition: 'width 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
            position: 'relative',
          }}
        />

        {/* Player 2 (Computer) Territory (Right to Left) */}
        <div
          style={{
            flex: 1,
            height: '100%',
            background: 'linear-gradient(90deg, #0284C7 0%, #38BDF8 100%)',
            boxShadow: clamped < 0 ? '0 0 12px rgba(56, 189, 248, 0.6)' : 'none',
            position: 'relative',
          }}
        />

        {/* 4 Segment Dividing Grid Lines (-2, -1, 0, +1, +2) */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            pointerEvents: 'none',
          }}
        >
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              style={{
                borderRight: i === 1 ? '2px solid #FFFFFF' : '1px solid rgba(0, 0, 0, 0.5)',
                height: '100%',
                opacity: i === 1 ? 0.9 : 0.45,
              }}
            />
          ))}
        </div>

        {/* Dynamic Center Pushing Blade Indicator */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: `${p1Percentage}%`,
            width: '4px',
            height: '100%',
            background: '#FFFFFF',
            boxShadow: '0 0 8px #FFFFFF',
            transform: 'translateX(-50%)',
            transition: 'left 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Target Notch Indicators: 2 to the left, 2 to the right */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0 2px',
        }}
      >
        <div style={{ display: 'flex', gap: '4px' }}>
          {[2, 1].map((step) => {
            const active = clamped >= step;
            return (
              <span
                key={step}
                style={{
                  width: '6px',
                  height: '4px',
                  borderRadius: '1px',
                  background: active ? '#FCFF20' : 'rgba(255, 255, 255, 0.15)',
                  boxShadow: active ? '0 0 6px #FCFF20' : 'none',
                  transition: 'background 0.25s ease',
                }}
              />
            );
          })}
        </div>

        <span
          style={{
            fontSize: '9px',
            color: 'rgba(255, 255, 255, 0.35)',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}
        >
          {isKnockout
            ? winner === 'p1'
              ? 'YOU KNOCKOUT'
              : 'COMPUTER KNOCKOUT'
            : '2 IN A ROW FOR K.O.'}
        </span>

        <div style={{ display: 'flex', gap: '4px' }}>
          {[1, 2].map((step) => {
            const active = clamped <= -step;
            return (
              <span
                key={step}
                style={{
                  width: '6px',
                  height: '4px',
                  borderRadius: '1px',
                  background: active ? '#38BDF8' : 'rgba(255, 255, 255, 0.15)',
                  boxShadow: active ? '0 0 6px #38BDF8' : 'none',
                  transition: 'background 0.25s ease',
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default KnockoutBar;
