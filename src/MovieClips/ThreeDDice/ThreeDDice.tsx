import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FC,
} from 'react';
import { gsap } from 'gsap';
import { Button as AppleButton } from '../../themes/apple/Button';
import { ShareBtn } from '../../components/ShareBtn';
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

const DiceIcon: FC = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="3" width="18" height="18" rx="4" />
    <circle cx="8.5" cy="8.5" r="1.25" fill="currentColor" stroke="none" />
    <circle cx="15.5" cy="8.5" r="1.25" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.25" fill="currentColor" stroke="none" />
    <circle cx="8.5" cy="15.5" r="1.25" fill="currentColor" stroke="none" />
    <circle cx="15.5" cy="15.5" r="1.25" fill="currentColor" stroke="none" />
  </svg>
);

const RightArrowIcon: FC = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14" />
    <path d="m13 5 7 7-7 7" />
  </svg>
);

const LeftArrowIcon: FC = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M19 12H5" />
    <path d="m12 19-7-7 7-7" />
  </svg>
);

export const ThreeDDice: FC<ThreeDDiceProps> = ({
  width = '100%',
  height = '100%',
  mode,
  theme,
  initialState = 'die',
  speed = 1,
  onStateChange,
  onCardSelect,
  onComplete,
  shareRightOffset,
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
  const [idleSecondsLeft, setIdleSecondsLeft] = useState<number>(5);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const actionBtnRef = useRef<HTMLButtonElement | null>(null);
  const resultBtnRef = useRef<HTMLButtonElement | null>(null);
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

  // Animate grid entrance when returning to unrolled (never animate button opacity directly so hover sproing cannot kill a card at opacity 0)
  useEffect(() => {
    if (stageState !== 'unrolled') return;
    const gridEl = gridRef.current;
    const els = cardRefs.current.filter((el): el is HTMLButtonElement => el !== null);
    if (els.length === 0) return;

    gsap.killTweensOf(els);
    gsap.set(els, {
      opacity: 1,
      x: 0,
      y: 0,
      z: 0,
      scale: 1,
      rotation: 0,
      rotationX: 0,
      rotationY: 0,
      rotationZ: 0,
      borderRadius: '14px',
    });

    if (prefersReducedMotion()) {
      if (gridEl) gsap.set(gridEl, { opacity: 1 });
      return;
    }

    if (gridEl) {
      gsap.fromTo(
        gridEl,
        { opacity: 0 },
        { opacity: 1, duration: 0.25 / Math.max(0.25, speed), ease: 'power2.out' },
      );
    }

    gsap.fromTo(
      els,
      { scale: 0.88, y: 14 },
      {
        scale: 1,
        y: 0,
        duration: 0.36 / Math.max(0.25, speed),
        ease: 'back.out(1.25)',
        stagger: 0.035,
        clearProps: 'transform',
      },
    );
  }, [stageState, speed]);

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

    const mainEl = gridEl.parentElement ?? gridEl;
    const mainRect = mainEl.getBoundingClientRect();
    const dur = 0.62 / Math.max(0.25, speed);

    // Match the projected 3D die face footprint (~62% of the die SVG viewport)
    // and its exact centre inside <main> (offset above the 58px + 12px result slot and -10px SVG cy)
    const dieViewportSize =
      typeof window !== 'undefined'
        ? Math.min(340, window.innerWidth * 0.72, window.innerHeight * 0.56)
        : 280;
    const targetCubeFaceSize = dieViewportSize * 0.62;
    const centerX = mainRect.left + mainRect.width / 2;
    const centerY =
      mainRect.top + mainRect.height / 2 - 35 - (10 / 320) * dieViewportSize;

    // 6 dampened 3D cube-face fold targets (front, right, back, left, top, bottom)
    // with 2D screen offsets matching the isometric cube faces
    const halfCube = targetCubeFaceSize * 0.48;
    const faceFolds: ReadonlyArray<{
      ox: number;
      oy: number;
      rx: number;
      ry: number;
      rz: number;
      z: number;
      opacity: number;
    }> = [
      { ox: -halfCube * 0.42, oy: halfCube * 0.22, rx: -18, ry: 28, rz: 0, z: halfCube, opacity: 1 },
      { ox: halfCube * 0.82, oy: halfCube * 0.14, rx: -18, ry: 72, rz: 0, z: halfCube * 0.25, opacity: 0.88 },
      { ox: halfCube * 0.42, oy: -halfCube * 0.22, rx: 18, ry: -48, rz: 0, z: -halfCube * 0.6, opacity: 0.42 },
      { ox: -halfCube * 0.82, oy: -halfCube * 0.14, rx: -18, ry: -58, rz: 0, z: halfCube * 0.25, opacity: 0.88 },
      { ox: 0, oy: -halfCube * 0.85, rx: 58, ry: 0, rz: 24, z: halfCube * 0.3, opacity: 0.9 },
      { ox: 0, oy: halfCube * 0.85, rx: -58, ry: 0, rz: -24, z: -halfCube * 0.3, opacity: 0.55 },
    ];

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
      const fold = faceFolds[idx % faceFolds.length];
      const dx = centerX + fold.ox - elCenterX;
      const dy = centerY + fold.oy - elCenterY;
      const targetScale =
        rect.width > 0
          ? Math.max(0.95, Math.min(1.35, targetCubeFaceSize / rect.width))
          : 1.05;

      // Single calm, dampened 3D fold directly into cube orientation
      tl.to(
        el,
        {
          transformPerspective: 900,
          x: dx,
          y: dy,
          z: fold.z,
          scale: targetScale,
          rotationX: fold.rx,
          rotationY: fold.ry,
          rotationZ: fold.rz,
          borderRadius: '18px',
          opacity: fold.opacity,
          duration: dur,
          ease: 'power3.in',
        },
        idx * 0.025,
      );
    });

    // Ease-in handoff at full cube scale into the 3D SVG die
    tl.to(
      cardEls,
      {
        opacity: 0,
        duration: dur * 0.32,
        ease: 'power2.in',
      },
      dur * 0.88,
    );

    wrapTlRef.current = tl;
  }, [stageState, speed, onComplete]);

  // 5-second idle countdown in 'unrolled' state: wraps back to 'die' mode unless user interacts
  useEffect(() => {
    if (stageState !== 'unrolled' || openCard !== null || typeof window === 'undefined') return;

    let intervalId: number | null = null;
    let remaining = 5;

    const clearCountdown = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    const scheduleTimer = () => {
      clearCountdown();
      remaining = 5;
      setIdleSecondsLeft(5);

      intervalId = window.setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          clearCountdown();
          setIdleSecondsLeft(0);
          startWrapToDie();
        } else {
          setIdleSecondsLeft(remaining);
        }
      }, 1000);
    };

    const interactionEvents = [
      'pointerdown',
      'pointermove',
      'keydown',
      'touchstart',
      'wheel',
      'focusin',
    ] as const;

    scheduleTimer();
    interactionEvents.forEach((evt) => {
      window.addEventListener(evt, scheduleTimer, { passive: true });
    });

    return () => {
      clearCountdown();
      interactionEvents.forEach((evt) => {
        window.removeEventListener(evt, scheduleTimer);
      });
    };
  }, [stageState, openCard, startWrapToDie]);

  // Select the current die face and return to unrolled with that card open
  const handleSelectFromDie = useCallback(() => {
    const selectedCard =
      landedCard ?? dieRef.current?.getFrontCard() ?? THREE_D_DICE_CARDS[0];
    const idx = THREE_D_DICE_CARDS.findIndex((c) => c.id === selectedCard.id);
    const resolvedIdx = idx >= 0 ? idx : 0;

    wrapTlRef.current?.kill();
    setIsRollAnimating(false);
    setLandedCard(null);
    setFocusedIndex(resolvedIdx);
    setStageState('unrolled');
    setOpenCard(selectedCard);
    onCardSelect?.(selectedCard.id);
  }, [landedCard, onCardSelect]);

  // Switch back to unrolled grid
  const switchToUnrolled = useCallback(() => {
    wrapTlRef.current?.kill();
    setIsRollAnimating(false);
    setLandedCard(null);
    setOpenCard(null);
    setFocusedIndex(0);
    setStageState('unrolled');
  }, []);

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
      const totalCards = THREE_D_DICE_CARDS.length;
      const totalItems = totalCards + 1; // 0..5 = cards, 6 = Roll/Select AppleButton

      const focusItem = (idx: number) => {
        setFocusedIndex(idx);
        if (idx < totalCards) {
          cardRefs.current[idx]?.focus();
        } else {
          actionBtnRef.current?.focus();
        }
      };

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
        // Avoid hijacking Enter when focus is explicitly on a stage control button (e.g. AppleButton)
        const isActionBtn =
          document.activeElement?.closest('[data-role="stage-controls"]') !== null;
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
            const cardIdx = focusedIndex < totalCards ? focusedIndex : 0;
            const card = THREE_D_DICE_CARDS[cardIdx] ?? THREE_D_DICE_CARDS[0];
            handleOpenCard(card, cardIdx);
          }
        }
        return;
      }

      if (stageState === 'unrolled' && !openCard) {
        let nextIndex: number | null = null;

        if (event.key === 'ArrowRight') {
          nextIndex = (focusedIndex + 1) % totalItems;
        } else if (event.key === 'ArrowLeft') {
          nextIndex = (focusedIndex - 1 + totalItems) % totalItems;
        } else if (event.key === 'ArrowDown') {
          if (focusedIndex < totalCards) {
            nextIndex =
              focusedIndex + cols < totalCards
                ? focusedIndex + cols
                : totalCards;
          } else {
            nextIndex = 0;
          }
        } else if (event.key === 'ArrowUp') {
          if (focusedIndex >= totalCards) {
            nextIndex = totalCards - 1;
          } else if (focusedIndex - cols >= 0) {
            nextIndex = focusedIndex - cols;
          } else {
            nextIndex = totalCards;
          }
        }

        if (nextIndex !== null) {
          event.preventDefault();
          focusItem(nextIndex);
        }
      } else if (stageState === 'rolling' && landedCard && !isRollAnimating) {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          event.preventDefault();
          resultBtnRef.current?.focus();
        } else if (event.key === 'ArrowUp') {
          if (resultBtnRef.current && document.activeElement === resultBtnRef.current) {
            event.preventDefault();
            resultBtnRef.current.blur();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    focusedIndex,
    handleCloseCard,
    handleOpenCard,
    isRollAnimating,
    landedCard,
    openCard,
    stageState,
    switchToUnrolled,
    triggerRoll,
  ]);

  const isDieMode = stageState === 'die' || stageState === 'rolling' || stageState === 'wrapping';

  const bgColour = isDark ? '#070B14' : '#F8FAFC';
  const textColour = isDark ? '#F8FAFC' : '#0F172A';
  const mutedColour = isDark ? '#94A3B8' : '#475569';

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
        justifyContent: 'center',
        gap: 'clamp(14px, 2.5vh, 24px)',
        backgroundColor: bgColour,
        color: textColour,
        overflow: 'hidden',
        padding: 'clamp(12px, 2.5vh, 24px) 16px',
        boxSizing: 'border-box',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        WebkitTapHighlightColor: 'transparent',
        WebkitTouchCallout: 'none',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif',
        ...style,
      }}
    >
      <style>{`
        .flash-threed-dice,
        .flash-threed-dice * {
          -webkit-tap-highlight-color: transparent;
          -webkit-touch-callout: none;
        }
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
      {/* Share Button: Bottom-right */}
      <div
        style={{
          position: 'absolute',
          bottom: 'clamp(12px, 2vh, 20px)',
          right: shareRightOffset ?? 'clamp(12px, 2vw, 24px)',
          zIndex: 36,
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <ShareBtn
          size="fat"
          tone={isDark ? 'light' : 'dark'}
          title="Three Dee"
          description="3D character die and unrolled card grid on Modern Flash."
          image="/three-d-dice-og.png"
        />
      </div>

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

            {THREE_D_DICE_CARDS.map((card, idx) => {
              const isFocused = focusedIndex === idx;
              const cardBg = '#FFFFFF';

              return (
                <button
                  key={card.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  type="button"
                  className="flash-threed-dice-card"
                  aria-label={`${card.question} (${card.title}): ${card.subheader}`}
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
                    border:
                      stageState === 'wrapping'
                        ? '2px solid #FFFFFF'
                        : isFocused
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
                width: 'min(440px, 100%)',
                borderRadius: '18px',
                backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                color: isDark ? '#FFFFFF' : '#0F172A',
                border: '2px solid #15868F',
                boxShadow: '0 22px 48px rgba(0, 0, 0, 0.45)',
                padding: '26px 24px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '14px',
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  backgroundColor: isDark
                    ? 'rgba(21, 134, 143, 0.2)'
                    : 'rgba(21, 134, 143, 0.12)',
                  color: isDark ? '#5EEAD4' : '#0F766E',
                }}
              >
                <span>{openCard.wLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{openCard.product}</span>
              </div>
              <img
                src={openCard.image}
                alt={`${openCard.title} (${openCard.wLabel})`}
                draggable={false}
                style={{
                  width: '96px',
                  height: '96px',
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
                  {openCard.question}
                </h2>
                <p
                  style={{
                    margin: '8px 0 0',
                    fontSize: '14px',
                    fontWeight: 600,
                    lineHeight: 1.4,
                    color: isDark ? '#E2E8F0' : '#1E293B',
                  }}
                >
                  {openCard.subheader}
                </p>
                <p
                  style={{
                    margin: '10px 0 0',
                    fontSize: '13.5px',
                    lineHeight: 1.55,
                    color: isDark ? '#CBD5E1' : '#475569',
                  }}
                >
                  {openCard.body}
                </p>
              </div>
              <div data-role="stage-controls" style={{ marginTop: '4px' }}>
                <AppleButton
                  variant="primary"
                  size="md"
                  label="Close Card"
                  onClick={handleCloseCard}
                />
              </div>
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

            {/* Fixed-height clickable result slot so the die never shifts vertically when rolling finishes */}
            <div
              data-role="stage-controls"
              style={{
                height: '58px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {stageState === 'rolling' && landedCard && !isRollAnimating && (
                <button
                  ref={resultBtnRef}
                  type="button"
                  className="flash-threed-dice-card"
                  aria-label={`Select ${landedCard.question}: ${landedCard.subheader}`}
                  onMouseEnter={(e) => playSproingHover(e.currentTarget)}
                  onMouseLeave={(e) => playSproingRest(e.currentTarget)}
                  onPointerDown={(e) => playSproingPress(e.currentTarget)}
                  onClick={(e) => {
                    playSproingActivate(e.currentTarget);
                    handleSelectFromDie();
                  }}
                  style={{
                    minHeight: '44px',
                    padding: '8px 18px',
                    borderRadius: '14px',
                    border: `2px solid ${isDark ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.2)'}`,
                    backgroundColor: isDark
                      ? 'rgba(15, 23, 42, 0.9)'
                      : 'rgba(255, 255, 255, 0.94)',
                    color: textColour,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '12px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    willChange: 'transform',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: 700 }}>
                      {landedCard.question}
                    </div>
                    <div style={{ fontSize: '12px', color: mutedColour }}>
                      {landedCard.subheader}
                    </div>
                  </div>
                  <RightArrowIcon />
                </button>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Bottom State Toggle (Apple Buttons) & Interaction Hint */}
      <footer
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '10px',
          flexShrink: 0,
          zIndex: 20,
        }}
      >
        <div
          data-role="stage-controls"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '44px',
          }}
        >
          {!isDieMode ? (
            <AppleButton
              ref={actionBtnRef}
              variant="secondary"
              size="md"
              label={`${idleSecondsLeft}`}
              ariaLabel="Wrap into 3D Die and roll"
              leadingIcon={<DiceIcon />}
              onClick={startWrapToDie}
              style={{
                border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.14)'}`,
                background: isDark
                  ? 'rgba(15, 23, 42, 0.55)'
                  : 'rgba(255, 255, 255, 0.7)',
                color: mutedColour,
                boxShadow: 'none',
              }}
            />
          ) : (
            (stageState === 'die' || stageState === 'rolling') && (
              <button
                type="button"
                className="flash-threed-dice-card"
                aria-label="Return to unrolled grid"
                onMouseEnter={(e) => playSproingHover(e.currentTarget)}
                onMouseLeave={(e) => playSproingRest(e.currentTarget)}
                onPointerDown={(e) => playSproingPress(e.currentTarget)}
                onClick={(e) => {
                  playSproingActivate(e.currentTarget);
                  switchToUnrolled();
                }}
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '9999px',
                  border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.14)'}`,
                  backgroundColor: isDark
                    ? 'rgba(15, 23, 42, 0.55)'
                    : 'rgba(255, 255, 255, 0.7)',
                  color: mutedColour,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  willChange: 'transform',
                }}
              >
                <LeftArrowIcon />
              </button>
            )
          )}
        </div>
      </footer>
    </div>
  );
};

export default ThreeDDice;
