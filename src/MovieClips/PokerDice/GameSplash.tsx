import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { appleTheme, Button as AppleButton } from '../../themes/apple';
import { PokerDiceLogo } from './PokerDiceLogo';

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
  const playButtonRef = useRef<HTMLButtonElement | null>(null);
  const exitLinkRef = useRef<HTMLAnchorElement | null>(null);
  const isExitingRef = useRef(false);
  const [focusTarget, setFocusTarget] = useState<'start' | 'exit'>('start');

  // Lightweight entrance on mount
  useEffect(() => {
    const card = cardRef.current;
    if (!card) {
      return;
    }

    const tl = gsap.timeline();
    tl.fromTo(
      card,
      {
        scale: 0.97,
        opacity: 0,
      },
      {
        scale: 1,
        opacity: 1,
        duration: 0.24,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      },
    );

    if (contentRef.current) {
      tl.fromTo(
        contentRef.current.children,
        { opacity: 0, y: 6 },
        {
          opacity: 1,
          y: 0,
          duration: 0.18,
          stagger: 0.025,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
        '-=0.12',
      );
    }

    return () => {
      tl.kill();
    };
  }, []);

  // Sync top HomeBtn focus highlight and DOM focus between Play and Exit
  useEffect(() => {
    onHomeFocusChange?.(false);
    if (focusTarget === 'exit') {
      exitLinkRef.current?.focus({ preventScroll: true });
    } else {
      playButtonRef.current?.focus({ preventScroll: true });
    }
  }, [focusTarget, onHomeFocusChange]);

  const handleFlipOut = (callback: () => void, _direction: 'back' | 'forward' = 'back') => {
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
      opacity: 0,
      scale: 0.98,
      duration: 0.18,
      ease: 'power2.out',
      onComplete: callback,
    });
  };

  const triggerExitToRoot = () => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      window.location.assign('/');
      return;
    }
    handleFlipOut(() => {
      window.location.assign('/');
    }, 'back');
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
          setFocusTarget((prev) => (prev === 'start' ? 'exit' : 'start'));
          break;
        }
        case 'Enter':
        case ' ': {
          event.preventDefault();
          if (focusTarget === 'start') {
            handleFlipOut(() => onStart?.(), 'forward');
          } else if (focusTarget === 'exit') {
            triggerExitToRoot();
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
        padding: '16px',
        boxSizing: 'border-box',
      }}
    >
      <section
        ref={cardRef}
        aria-label="Poker Dice Rules"
        style={{
          width: 'min(600px, 100%)',
          maxHeight: '100%',
          overflowY: 'auto',
          padding: 'clamp(16px, 3vw, 28px)',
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
          {/* Centred Poker Dice Casino Logo */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              marginTop: '12px',
              marginBottom: '10px',
            }}
          >
            <div
              style={{
                width: 'clamp(220px, 52vw, 310px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <PokerDiceLogo width="100%" height="auto" />
            </div>
          </div>

          {/* How to Play & Core Rules */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <p
              style={{
                margin: 0,
                fontSize: '12px',
                color: 'rgba(255, 255, 255, 0.62)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              How to Play
            </p>
          <ol
            style={{
              margin: 0,
              padding: '0 0 0 18px',
              display: 'block',
              fontSize: 'clamp(13px, 1.8vw, 14px)',
              lineHeight: 1.45,
              color: 'rgba(255, 255, 255, 0.88)',
            }}
          >
            <li style={{ marginBottom: '8px' }}>
              <strong style={{ color: '#FFFFFF' }}>Roll five dice:</strong> Each die carries six
              poker ranks from Ace down to 9.
            </li>
            <li style={{ marginBottom: '8px' }}>
              <strong style={{ color: '#FFFFFF' }}>Hold and re-roll:</strong> You get up to three
              rolls per round. Lock any dice you want to keep, then roll the rest.
            </li>
            <li style={{ marginBottom: 0 }}>
              <strong style={{ color: '#FFFFFF' }}>Build the best hand:</strong> Aim for the
              highest-ranking poker hand before your third roll ends.
            </li>
          </ol>
          </div>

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

          {/* Action Row: Back & Play Buttons */}
          <div
            style={{
              flexShrink: 0,
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              paddingTop: '6px',
            }}
          >
            <a
              ref={exitLinkRef}
              href="/"
              target="_self"
              onClick={(e) => {
                e.preventDefault();
                triggerExitToRoot();
              }}
              onMouseEnter={() => setFocusTarget('exit')}
              onFocus={() => setFocusTarget('exit')}
              style={{
                flex: 1,
                minWidth: 0,
                maxWidth: '128px',
                minHeight: '44px',
                padding: '8px 20px',
                borderRadius: '9999px',
                border: '1.5px solid rgba(255, 255, 255, 0.22)',
                backgroundColor: '#1E293B',
                color: '#FFFFFF',
                fontWeight: 800,
                fontSize: '14px',
                letterSpacing: '0.02em',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxSizing: 'border-box',
                cursor: 'pointer',
                outline: focusTarget === 'exit' ? '2px solid #FFFFFF' : 'none',
                outlineOffset: '3px',
                boxShadow:
                  focusTarget === 'exit'
                    ? '0 0 0 3px rgba(255, 255, 255, 0.25), 0 4px 16px rgba(0, 0, 0, 0.45)'
                    : '0 3px 12px rgba(0, 0, 0, 0.35)',
              }}
            >
              Back
            </a>
            <AppleButton
              ref={playButtonRef}
              variant="primary"
              size="md"
              selected={focusTarget === 'start'}
              label={isResume ? 'Resume' : 'Play'}
              onMouseEnter={() => setFocusTarget('start')}
              onClick={() => handleFlipOut(() => onStart?.(), 'forward')}
              style={{
                flex: 1,
                minWidth: 0,
                maxWidth: '128px',
                minHeight: '44px',
                padding: '8px 20px',
                fontWeight: 800,
                fontSize: '14px',
                letterSpacing: '0.02em',
                background: 'linear-gradient(180deg, #fdfd5e 0%, #FCFF20 100%)',
                color: '#000000',
                outline: focusTarget === 'start' ? '2px solid #FFFFFF' : 'none',
                outlineOffset: '3px',
                boxShadow:
                  focusTarget === 'start'
                    ? '0 0 0 3px rgba(255, 255, 255, 0.25), 0 4px 16px rgba(252, 255, 32, 0.45)'
                    : '0 3px 12px rgba(252, 255, 32, 0.35)',
              }}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export default GameSplash;
