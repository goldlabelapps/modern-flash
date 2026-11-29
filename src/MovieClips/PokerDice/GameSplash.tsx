import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { appleTheme, Button as AppleButton } from '../../themes/apple';

export interface GameSplashProps {
  /** Called when the player chooses to go back or exit. */
  onBack: () => void;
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
  const [focusTarget, setFocusTarget] = useState<'start' | 'back' | 'home'>('start');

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
        case 'ArrowUp': {
          event.preventDefault();
          setFocusTarget((prev) =>
            prev === 'start' ? 'back' : prev === 'back' ? 'home' : 'start',
          );
          break;
        }
        case 'ArrowRight':
        case 'ArrowDown': {
          event.preventDefault();
          setFocusTarget((prev) =>
            prev === 'home' ? 'back' : prev === 'back' ? 'start' : 'home',
          );
          break;
        }
        case 'Enter':
        case ' ': {
          event.preventDefault();
          if (focusTarget === 'start') {
            handleFlipOut(() => onStart?.(), 'forward');
          } else if (focusTarget === 'back') {
            handleFlipOut(onBack, 'back');
          } else if (focusTarget === 'home') {
            onExit?.();
          }
          break;
        }
        case 'Escape':
        case 'Backspace': {
          event.preventDefault();
          handleFlipOut(onBack, 'back');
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: appleTheme.palette.primary,
                  color: appleTheme.palette.textPrimary,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M6.5 7H17.5C19.6 7 21.1 8.8 21.5 11.4L22 15.1C22.3 17 20.9 18.5 19.2 18.5C18.2 18.5 17.3 18 16.7 17.2L15.3 15.4C14.9 14.9 14.3 14.6 13.7 14.6H10.3C9.7 14.6 9.1 14.9 8.7 15.4L7.3 17.2C6.7 18 5.8 18.5 4.8 18.5C3.1 18.5 1.7 17 2 15.1L2.5 11.4C2.9 8.8 4.4 7 6.5 7Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M8 9.8V13.2M6.3 11.5H9.7"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="15.4" cy="10.6" r="1.15" fill="currentColor" />
                  <circle cx="17.6" cy="12.4" r="1.15" fill="currentColor" />
                </svg>
              </span>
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
            <span
              style={{
                padding: '4px 10px',
                borderRadius: appleTheme.radii.pill,
                border: '1px solid rgba(252, 255, 32, 0.4)',
                background: 'rgba(252, 255, 32, 0.1)',
                color: appleTheme.palette.primary,
                fontSize: '12px',
                fontWeight: appleTheme.typography.weights.semibold,
                fontFamily: appleTheme.typography.monoFontFamily,
              }}
            >
              A K Q J 10 9
            </span>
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

          {/* Action Buttons */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '10px',
              paddingTop: '4px',
            }}
          >
            <AppleButton
              variant="outline"
              size="md"
              label="Back"
              selected={focusTarget === 'back'}
              style={{
                background:
                  focusTarget === 'back' ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                border:
                  focusTarget === 'back'
                    ? '1.5px solid rgba(255, 255, 255, 0.7)'
                    : '1.5px solid rgba(255, 255, 255, 0.28)',
                color:
                  focusTarget === 'back'
                    ? 'rgba(255, 255, 255, 0.92)'
                    : 'rgba(255, 255, 255, 0.72)',
                boxShadow: 'none',
              }}
              onMouseEnter={() => setFocusTarget('back')}
              onClick={() => handleFlipOut(onBack, 'back')}
            />
            <AppleButton
              variant="primary"
              size="md"
              label={isResume ? 'Resume Game' : 'Start Game'}
              selected={focusTarget === 'start'}
              onMouseEnter={() => setFocusTarget('start')}
              onClick={() => handleFlipOut(() => onStart?.(), 'forward')}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export default GameSplash;
