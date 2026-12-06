import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FC,
} from 'react';
import { gsap } from 'gsap';
import {
  playSproingActivate,
  playSproingHover,
  playSproingPress,
  playSproingRest,
  prefersReducedMotion,
} from '../../themes/apple/sproing';
import { THREE_D_DICE_CARDS, type ThreeDDiceCardItem } from './characters';
import { DieStage, type DieStageHandle } from './DieStage';
import type { ThreeDDiceMode, ThreeDDiceProps, ThreeDDiceState } from './types';

function resolveHostMode(): ThreeDDiceMode {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return 'dark';
  }
  const docEl = document.documentElement;
  const dataTheme = docEl.getAttribute('data-theme');
  if (dataTheme === 'light' || dataTheme === 'dark') {
    return dataTheme;
  }
  if (docEl.classList.contains('dark')) {
    return 'dark';
  }
  return window.matchMedia?.('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark';
}

export const ThreeDDice: FC<ThreeDDiceProps> = ({
  width = '100%',
  height = '100%',
  mode,
  theme,
  initialState = 'unrolled',
  speed = 1,
  onStateChange,
  onCardSelect,
  onComplete,
  className = '',
  style,
}) => {
  const [detectedMode, setDetectedMode] = useState<ThreeDDiceMode>(resolveHostMode);
  const resolvedMode: ThreeDDiceMode = mode ?? theme ?? detectedMode;
  const isDark = resolvedMode === 'dark';

  const [stageState, setStageState] = useState<ThreeDDiceState>(initialState);
  const [openCard, setOpenCard] = useState<ThreeDDiceCardItem | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [landedCard, setLandedCard] = useState<ThreeDDiceCardItem | null>(null);
  const [isRollAnimating, setIsRollAnimating] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const openModalRef = useRef<HTMLElement | null>(null);
  const dieContainerRef = useRef<HTMLDivElement | null>(null);
  const dieRef = useRef<DieStageHandle | null>(null);
  const wrapTlRef = useRef<gsap.core.Timeline | null>(null);

  // Sync host theme changes when mode/theme is not explicitly controlled
  useEffect(() => {
    if (mode || theme || typeof window === 'undefined') return;

    const updateMode = () => setDetectedMode(resolveHostMode());
    const observer = new MutationObserver(updateMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });

    const mql = window.matchMedia?.('(prefers-color-scheme: light)');
    mql?.addEventListener?.('change', updateMode);

    return () => {
      observer.disconnect();
      mql?.removeEventListener?.('change', updateMode);
    };
  }, [mode, theme]);

  // Notify parent on state transitions
  useEffect(() => {
    onStateChange?.(stageState);
  }, [stageState, onStateChange]);

  // Clean up GSAP timelines on unmount
  useEffect(() => {
    return () => {
      wrapTlRef.current?.kill();
    };
  }, []);

  // Animate open card entrance
  useEffect(() => {
    if (!openCard || !openModalRef.current) return;
    const el = openModalRef.current;

    if (prefersReducedMotion()) {
      gsap.set(el, { opacity: 1, scale: 1 });
      return;
    }

    gsap.fromTo(
      el,
      { opacity: 0, scale: 0.86, y: 12 },
      { opacity: 1, scale: 1, y: 0, duration: 0.34 / Math.max(0.25, speed), ease: 'back.out(1.4)' },
    );
  }, [openCard, speed]);

  // Animate grid entrance when returning to unrolled
  useEffect(() => {
    if (stageState !== 'unrolled' || openCard) return;
    const els = cardRefs.current.filter((el): el is HTMLButtonElement => el !== null);
    if (els.length === 0) return;

    if (prefersReducedMotion()) {
      gsap.set(els, { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, borderRadius: '14px' });
      return;
    }

    gsap.fromTo(
      els,
      { opacity: 0, scale: 0.88, y: 14 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        x: 0,
        rotation: 0,
        borderRadius: '14px',
        duration: 0.36 / Math.max(0.25, speed),
        ease: 'back.out(1.25)',
        stagger: 0.035,
        clearProps: 'transform',
      },
    );
  }, [stageState, openCard, speed]);

  const handleOpenCard = useCallback(
    (card: ThreeDDiceCardItem, idx: number) => {
      setFocusedIndex(idx);
      setOpenCard(card);
      onCardSelect?.(card.id);
    },
    [onCardSelect],
  );

  const handleCloseCard = useCallback(() => {
    setOpenCard(null);
  }, []);

  // Transition from 'unrolled' -> 'wrapping' -> 'die'
  const startWrapToDie = useCallback(() => {
    if (stageState === 'wrapping' || stageState === 'die' || stageState === 'rolling') {
      return;
    }

    setOpenCard(null);
    setLandedCard(null);
    setIsRollAnimating(false);

    const gridEl = gridRef.current;
    const cardEls = cardRefs.current.filter((el): el is HTMLButtonElement => el !== null);

    if (!gridEl || cardEls.length === 0 || prefersReducedMotion()) {
      setStageState('die');
      onComplete?.();
      return;
    }

    setStageState('wrapping');
    wrapTlRef.current?.kill();

    const gridRect = gridEl.getBoundingClientRect();
    const centerX = gridRect.left + gridRect.width / 2;
    const centerY = gridRect.top + gridRect.height / 2;
    const dur = 0.52 / Math.max(0.25, speed);

    const tl = gsap.timeline({
      onComplete: () => {
        setStageState('die');
        onComplete?.();
      },
    });

    cardEls.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      const elCenterX = rect.left + rect.width / 2;
      const elCenterY = rect.top + rect.height / 2;
      const dx = centerX - elCenterX;
      const dy = centerY - elCenterY;
      const tilt = (idx % 2 === 0 ? -1 : 1) * (10 + idx * 3);

      tl.to(
        el,
        {
          x: dx,
          y: dy,
          scale: 0.62,
          rotation: tilt,
          borderRadius: '20px',
          opacity: idx === 0 ? 1 : 0.72,
          duration: dur,
          ease: 'power3.inOut',
        },
        idx * 0.025,
      );
    });

    // Final compact square fold pulse before revealing the 3D SVG die
    tl.to(
      cardEls,
      {
        scale: 0.48,
        rotation: 0,
        opacity: 0,
        duration: dur * 0.45,
        ease: 'power2.in',
      },
      dur * 0.85,
    );

    wrapTlRef.current = tl;
  }, [stageState, speed, onComplete]);

  // Switch back to unrolled grid
  const switchToUnrolled = useCallback(() => {
    wrapTlRef.current?.kill();
    setIsRollAnimating(false);
    setLandedCard(null);
    setOpenCard(null);
    setStageState('unrolled');
  }, []);

  const handleToggleMode = useCallback(() => {
    if (stageState === 'unrolled') {
      startWrapToDie();
    } else {
      switchToUnrolled();
    }
  }, [stageState, startWrapToDie, switchToUnrolled]);

  const triggerRoll = useCallback(() => {
    if (stageState !== 'die' && stageState !== 'rolling') return;
    setStageState('rolling');
    setIsRollAnimating(true);
    setLandedCard(null);
    dieRef.current?.roll();
  }, [stageState]);

  const handleRollComplete = useCallback(
    (card: ThreeDDiceCardItem) => {
      setIsRollAnimating(false);
      setLandedCard(card);
      onComplete?.();
    },
    [onComplete],
  );

  // Global keyboard shortcuts (Arrows, Enter, Escape)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;

      const cols =
        typeof window !== 'undefined' && window.innerWidth >= 640 ? 3 : 2;
      const total = THREE_D_DICE_CARDS.length;

      if (event.key === 'Escape') {
        if (stageState === 'unrolled' && openCard) {
          event.preventDefault();
          handleCloseCard();
        } else if (stageState === 'rolling') {
          event.preventDefault();
          setIsRollAnimating(false);
          setLandedCard(null);
          setStageState('die');
        } else if (stageState === 'die') {
          event.preventDefault();
          switchToUnrolled();
        }
        // In 'unrolled' with no open card: Escape does nothing
        return;
      }

      if (event.key === 'Enter') {
        // Avoid hijacking Enter when focus is explicitly on the top toggle button or close button
        const activeTag = document.activeElement?.tagName;
        const isActionBtn =
          activeTag === 'BUTTON' &&
          document.activeElement?.getAttribute('data-role') === 'stage-control';
        if (isActionBtn) return;

        if (stageState === 'die' || stageState === 'rolling') {
          event.preventDefault();
          triggerRoll();
          return;
        }

        if (stageState === 'unrolled') {
          event.preventDefault();
          if (openCard) {
            handleCloseCard();
          } else {
            const card = THREE_D_DICE_CARDS[focusedIndex] ?? THREE_D_DICE_CARDS[0];
            handleOpenCard(card, focusedIndex);
          }
        }
        return;
      }

      if (stageState === 'unrolled' && !openCard) {
        let nextIndex: number | null = null;

        if (event.key === 'ArrowRight') {
          nextIndex = (focusedIndex + 1) % total;
        } else if (event.key === 'ArrowLeft') {
          nextIndex = (focusedIndex - 1 + total) % total;
        } else if (event.key === 'ArrowDown') {
          nextIndex = (focusedIndex + cols) % total;
        } else if (event.key === 'ArrowUp') {
          nextIndex = (focusedIndex - cols + total) % total;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          setFocusedIndex(nextIndex);
          cardRefs.current[nextIndex]?.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    focusedIndex,
    handleCloseCard,
    handleOpenCard,
    openCard,
    stageState,
    switchToUnrolled,
    triggerRoll,
  ]);

  const isDieMode = stageState === 'die' || stageState === 'rolling' || stageState === 'wrapping';

  const bgColour = isDark ? '#070B14' : '#F8FAFC';
  const textColour = isDark ? '#F8FAFC' : '#0F172A';
  const mutedColour = isDark ? '#94A3B8' : '#475569';
  const surfaceBorder = isDark ? 'rgba(255, 255, 255, 0.16)' : '#2A2A2A';

  return (
    <div
      ref={stageRef}
      className={`flash-threed-dice ${className}`.trim()}
      role="region"
      aria-label="ThreeD Dice Interactive Stage"
      style={{
        width,
        height,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: bgColour,
        color: textColour,
        overflow: 'hidden',
        padding: 'clamp(12px, 2.5vh, 24px) 16px',
        boxSizing: 'border-box',
        userSelect: 'none',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif',
        ...style,
      }}
    >
      {/* Top Bar: Labelled Mode Toggle */}
      <header
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 20,
          flexShrink: 0,
        }}
      >
        <button
          type="button"
          data-role="stage-control"
          aria-pressed={isDieMode}
          aria-label={
            isDieMode
              ? 'Switch to Unrolled Grid view'
              : 'Switch to 3D Die view'
          }
          onClick={handleToggleMode}
          style={{
            minHeight: '44px',
            padding: '8px 18px',
            borderRadius: '9999px',
            border: `2px solid ${surfaceBorder}`,
            backgroundColor: '#15868F',
            color: '#FFFFFF',
            boxShadow: '3px 3px 0px 0px #2A2A2A',
            fontSize: '13px',
            fontWeight: 700,
            letterSpacing: '0.02em',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            outline: 'none',
          }}
        >
          <span>{isDieMode ? 'Mode: 3D Die' : 'Mode: Unrolled Grid'}</span>
          <span
            aria-hidden="true"
            style={{
              padding: '2px 8px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              fontSize: '11px',
              fontWeight: 600,
            }}
          >
            {isDieMode ? 'Switch to Unrolled' : 'Wrap into Die'}
          </span>
        </button>
      </header>

      {/* Main Stage Area */}
      <main
        style={{
          flex: 1,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          minHeight: 0,
        }}
      >
        {(stageState === 'unrolled' || stageState === 'wrapping') && (
          <nav
            ref={gridRef}
            aria-label="Six Character Icons"
            className="flash-threed-dice-grid"
          >
            <style>{`
              .flash-threed-dice-grid {
                width: 100%;
                max-width: min(460px, 86vw);
                display: grid;
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 12px;
              }
              @media (min-width: 640px) {
                .flash-threed-dice-grid {
                  grid-template-columns: repeat(3, minmax(0, 1fr));
                  max-width: min(600px, 68dvh);
                  gap: 14px;
                }
              }
              .flash-threed-dice-card:focus-visible {
                outline: 3px solid #15868F;
                outline-offset: 3px;
              }
            `}</style>

            {THREE_D_DICE_CARDS.map((card, idx) => {
              const isFocused = focusedIndex === idx;
              const cardBg = card.bgHex;

              return (
                <button
                  key={card.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  type="button"
                  className="flash-threed-dice-card"
                  aria-label={`${card.title}: ${card.subheader}`}
                  onMouseEnter={(e) => {
                    setFocusedIndex(idx);
                    playSproingHover(e.currentTarget);
                  }}
                  onMouseLeave={(e) => playSproingRest(e.currentTarget)}
                  onPointerDown={(e) => playSproingPress(e.currentTarget)}
                  onFocus={() => setFocusedIndex(idx)}
                  onClick={(e) => {
                    playSproingActivate(e.currentTarget);
                    handleOpenCard(card, idx);
                  }}
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '1 / 1',
                    minHeight: '44px',
                    padding: '14%',
                    borderRadius: '14px',
                    border: isFocused
                      ? '2px solid #15868F'
                      : `2px solid ${isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.16)'}`,
                    backgroundColor: cardBg,
                    boxShadow: isFocused
                      ? '0 0 0 2px rgba(21, 134, 143, 0.35)'
                      : '0 8px 20px rgba(0, 0, 0, 0.22)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxSizing: 'border-box',
                    willChange: 'transform',
                  }}
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    draggable={false}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      pointerEvents: 'none',
                    }}
                  />
                </button>
              );
            })}
          </nav>
        )}

        {/* Open Card Overlay when an icon is clicked in Unrolled state */}
        {stageState === 'unrolled' && openCard && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={openCard.title}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: isDark
                ? 'rgba(7, 11, 20, 0.78)'
                : 'rgba(248, 250, 252, 0.82)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              zIndex: 15,
              padding: '16px',
            }}
          >
            <article
              ref={openModalRef}
              style={{
                width: 'min(420px, 100%)',
                borderRadius: '18px',
                backgroundColor: openCard.bgHex,
                color: '#FFFFFF',
                border: '2px solid #15868F',
                boxShadow: '0 22px 48px rgba(0, 0, 0, 0.45)',
                padding: '28px 24px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '16px',
                boxSizing: 'border-box',
              }}
            >
              <img
                src={openCard.image}
                alt={openCard.title}
                draggable={false}
                style={{
                  width: '112px',
                  height: '112px',
                  objectFit: 'contain',
                }}
              />
              <div>
                <h2
                  style={{
                    margin: 0,
                    fontSize: '22px',
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                  }}
                >
                  {openCard.title}
                </h2>
                <p
                  style={{
                    margin: '6px 0 0',
                    fontSize: '14px',
                    color: '#CBD5E1',
                  }}
                >
                  {openCard.subheader}
                </p>
              </div>
              <button
                type="button"
                data-role="stage-control"
                onClick={handleCloseCard}
                style={{
                  minHeight: '44px',
                  padding: '10px 22px',
                  borderRadius: '8px',
                  border: '2px solid #2A2A2A',
                  backgroundColor: '#15868F',
                  color: '#FFFFFF',
                  boxShadow: '3px 3px 0px 0px #2A2A2A',
                  fontSize: '14px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Close Card
              </button>
            </article>
          </div>
        )}

        {/* 3D Die Stage */}
        {(stageState === 'die' || stageState === 'rolling') && (
          <div
            ref={dieContainerRef}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              width: '100%',
            }}
          >
            <DieStage
              ref={dieRef}
              mode={resolvedMode}
              autoSpin={stageState === 'die'}
              isRolling={isRollAnimating}
              speed={speed}
              onDieClick={triggerRoll}
              onRollComplete={handleRollComplete}
            />

            {stageState === 'rolling' && landedCard && !isRollAnimating && (
              <div
                style={{
                  padding: '8px 16px',
                  borderRadius: '12px',
                  border: `1px solid ${isDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.16)'}`,
                  backgroundColor: isDark
                    ? 'rgba(15, 23, 42, 0.85)'
                    : 'rgba(255, 255, 255, 0.9)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '15px', fontWeight: 700 }}>
                  {landedCard.title}
                </div>
                <div style={{ fontSize: '12px', color: mutedColour }}>
                  {landedCard.subheader}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Keyboard & Interaction Hint */}
      <footer
        style={{
          fontSize: '12px',
          color: mutedColour,
          textAlign: 'center',
          flexShrink: 0,
          lineHeight: 1.4,
        }}
      >
        {stageState === 'unrolled' && !openCard && (
          <span>Use Arrow keys to select, Enter or click to open a card</span>
        )}
        {stageState === 'unrolled' && openCard && (
          <span>Press Escape or Close Card to return to the grid</span>
        )}
        {stageState === 'wrapping' && <span>Wrapping icons into 3D Die...</span>}
        {stageState === 'die' && (
          <span>Click the die or press Enter to roll · Escape returns to grid</span>
        )}
        {stageState === 'rolling' && (
          <span>
            {isRollAnimating
              ? 'Rolling...'
              : 'Click the die or press Enter to roll again · Escape resumes spin'}
          </span>
        )}
      </footer>
    </div>
  );
};

export default ThreeDDice;
