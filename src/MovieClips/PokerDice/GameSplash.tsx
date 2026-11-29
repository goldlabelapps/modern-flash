import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { appleTheme, Button as AppleButton } from '../../themes/apple';
import { PokerDice } from './PokerDice';

export interface GameSplashProps {
  /** Called when the player chooses to go back or exit. */
  onBack?: () => void;
  /** Called when the player starts or resumes the Poker Dice game from the splash screen. */
  onStart?: () => void;
  /** Notifies parent when the top HomeBtn should appear keyboard-focused. */
  onHomeFocusChange?: (focused: boolean) => void;
  /** Called when the user activates Home / exits the movie. */
  onExit?: () => void;
  /** Whether a game is already in progress and the user opened rules. */
  isResume?: boolean;
}

const HAND_RANKINGS: ReadonlyArray<{ rank: string; example: string }> = [
  { rank: 'Five of a Kind', example: 'A A A A A' },
  { rank: 'Four of a Kind', example: 'K K K K 9' },
  { rank: 'Full House', example: 'Q Q Q J J' },
  { rank: 'Straight', example: 'A K Q J 10' },
  { rank: 'Three of a Kind', example: 'J J J 10 9' },
  { rank: 'Two Pair', example: 'K K Q Q 10' },
  { rank: 'One Pair', example: 'A A K Q 9' },
  { rank: 'High Card', example: 'A K Q 10 9' },
];

/**
 * Poker Dice Game Splash Screen
 *
 * Enters with a GSAP 3D flip-in transition and presents the rules and hand
 * rankings within the bounded zero-scroll Flash stage.
 */
export function GameSplash({
  onBack,
  onStart,
  onHomeFocusChange,
  onExit,
  isResume = false,
}: GameSplashProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const isExitingRef = useRef(false);
  const [focusTarget, setFocusTarget] = useState<'start' | 'home'>('start');

  // GSAP 3D flip-in entrance on mount
  useEffect(() => {
    const card = cardRef.current;
    if (!card) {
      return;
    }

    const tl = gsap.timeline();
    tl.fromTo(
      card,
      {
        rotateY: -92,
        scale: 0.86,
        opacity: 0,
        transformPerspective: 1200,
      },
      {
        rotateY: 0,
        scale: 1,
        opacity: 1,
        duration: 0.65,
        ease: 'back.out(1.35)',
        clearProps: 'transform',
      },
    );

    if (contentRef.current) {
      tl.fromTo(
        contentRef.current.children,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.32,
          stagger: 0.055,
          ease: 'power2.out',
          clearProps: 'transform',
        },
        '-=0.35',
      );
    }

    return () => {
      tl.kill();
    };
  }, []);

  // Sync top HomeBtn focus highlight
  useEffect(() => {
    onHomeFocusChange?.(focusTarget === 'home');
  }, [focusTarget, onHomeFocusChange]);

  const handleFlipOut = (callback: () => void, direction: 'back' | 'forward' = 'back') => {
    if (isExitingRef.current) {
      return;
    }
    isExitingRef.current = true;

    const card = cardRef.current;
    if (!card) {
      callback();
      return;
    }

    gsap.to(card, {
      rotateY: direction === 'back' ? -92 : 90,
      scale: 0.86,
      opacity: 0,
      transformPerspective: 1200,
      duration: 0.45,
      ease: 'power3.in',
      onComplete: callback,
    });
  };

  // Keyboard navigation while splash screen is active
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'ArrowRight':
        case 'ArrowDown': {
          event.preventDefault();
          setFocusTarget((prev) => (prev === 'start' ? 'home' : 'start'));
          break;
        }
        case 'Enter':
        case ' ': {
          event.preventDefault();
          if (focusTarget === 'start') {
            handleFlipOut(() => onStart?.(), 'forward');
          } else if (focusTarget === 'home') {
            onExit?.();
          }
          break;
        }
        case 'Escape':
        case 'Backspace': {
          event.preventDefault();
          if (onBack) {
            handleFlipOut(onBack, 'back');
          } else if (onExit) {
            onExit();
          }
          break;
        }
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusTarget, onBack, onExit, onStart]);

  return (
    <div
      style={{
        flex: 1,
        width: '100%',
        minHeight: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px 20px 32px',
        boxSizing: 'border-box',
        perspective: '1200px',
      }}
    >
      <section
        ref={cardRef}
        aria-label="Poker Dice Rules"
        style={{
          width: 'min(480px, 100%)',
          maxHeight: '100%',
          padding: 'clamp(18px, 3vw, 28px)',
          borderRadius: appleTheme.radii.lg,
          border: '1.5px solid rgba(255, 255, 255, 0.2)',
          background: 'rgba(24, 24, 28, 0.88)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          boxShadow: appleTheme.shadows.elevated,
          color: '#FFFFFF',
          fontFamily: appleTheme.typography.fontFamily,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          transformStyle: 'preserve-3d',
          backfaceVisibility: 'hidden',
        }}
      >
        <div
          ref={contentRef}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              paddingBottom: '12px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.14)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '55px',
                  height: '55px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  pointerEvents: 'none',
                }}
              >
                <PokerDice
                  size={55}
                  width="100%"
                  height="100%"
                  autoSpin={true}
                  interactive={false}
                  showControls={false}
                />
              </div>
              <div>
                <h2
                  style={{
                    margin: 0,
                    fontSize: 'clamp(18px, 2.6vw, 22px)',
                    fontWeight: appleTheme.typography.weights.bold,
                    letterSpacing: '-0.02em',
                    lineHeight: 1.15,
                  }}
                >
                  Poker Dice
                </h2>
                <p
                  style={{
                    margin: '2px 0 0',
                    fontSize: '12px',
                    color: 'rgba(255, 255, 255, 0.62)',
                    letterSpacing: '0.02em',
                    textTransform: 'uppercase',
                  }}
                >
                  How to Play
                </p>
              </div>
            </div>
          </div>

          {/* Core Rules */}
          <ol
            style={{
              margin: 0,
              padding: '0 0 0 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              fontSize: 'clamp(13px, 1.8vw, 14px)',
              lineHeight: 1.45,
              color: 'rgba(255, 255, 255, 0.88)',
            }}
          >
            <li>
              <strong style={{ color: '#FFFFFF' }}>Roll five dice:</strong> Each die carries six
              poker ranks from Ace down to 9.
            </li>
            <li>
              <strong style={{ color: '#FFFFFF' }}>Hold and re-roll:</strong> You get up to three
              rolls per round. Lock any dice you want to keep, then roll the rest.
            </li>
            <li>
              <strong style={{ color: '#FFFFFF' }}>Build the best hand:</strong> Aim for the
              highest-ranking poker hand before your third roll ends.
            </li>
          </ol>

          {/* Hand Rankings Grid */}
          <div
            style={{
              padding: '10px 12px',
              borderRadius: appleTheme.radii.md,
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <span
              style={{
                fontSize: '11px',
                fontWeight: appleTheme.typography.weights.bold,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: appleTheme.palette.primary,
              }}
            >
              Hand Rankings (Highest to Lowest)
            </span>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: '6px 12px',
              }}
            >
              {HAND_RANKINGS.map(({ rank, example }, index) => (
                <div
                  key={rank}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '6px',
                    fontSize: '12px',
                  }}
                >
                  <span style={{ color: 'rgba(255, 255, 255, 0.9)', whiteSpace: 'nowrap' }}>
                    {index + 1}. {rank}
                  </span>
                  <span
                    style={{
                      fontFamily: appleTheme.typography.monoFontFamily,
                      fontSize: '11px',
                      color: 'rgba(255, 255, 255, 0.55)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {example}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Row: Full-width Start Button */}
          <div
            style={{
              flexShrink: 0,
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              paddingTop: '6px',
            }}
          >
            <AppleButton
              variant="primary"
              size="fat"
              label={isResume ? 'Resume Game' : 'Start Game'}
              selected={focusTarget === 'start'}
              onMouseEnter={() => setFocusTarget('start')}
              onClick={() => handleFlipOut(() => onStart?.(), 'forward')}
              style={{
                width: '100%',
                fontWeight: 800,
                fontSize: '15px',
                letterSpacing: '0.02em',
              }}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export default GameSplash;
