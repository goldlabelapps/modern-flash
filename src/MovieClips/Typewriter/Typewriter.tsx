import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FC,
} from 'react';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../../themes/apple/sproing';
import { parseTypewriterMarkup } from './parseMarkup';
import {
  playCarriageBell,
  playKeyStrike,
  unlockTypewriterAudio,
} from './typewriterAudio';
import type { TypewriterMode, TypewriterProps } from './types';

// =============================================================================
// Stage & Mechanical Geometry Constants (1200 x 630 Reference Stage)
// =============================================================================
const STAGE_W = 1200;
const STAGE_H = 630;
const STRIKE_X = 600;
const STRIKE_Y = 305;

/**
 * Computes an element's centre coordinates relative to a positioned ancestor,
 * independent of any CSS transform scaling on parent containers.
 */
function getCenterRelativeTo(
  el: HTMLElement,
  ancestor: HTMLElement,
): { x: number; y: number } {
  let x = el.offsetWidth / 2;
  let y = el.offsetHeight / 2;
  let curr: HTMLElement | null = el;

  while (curr && curr !== ancestor) {
    x += curr.offsetLeft;
    y += curr.offsetTop;
    curr = curr.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

/**
 * Typewriter Flash MovieClip (1200 x 630)
 *
 * Mechanical manual typewriter animation where radial steel typebars swing up
 * from the typebasket to strike the ink ribbon against cotton rag paper,
 * stamping old-school typewriter script character-by-character from plain text
 * or HTML markup.
 */
export const Typewriter: FC<TypewriterProps> = ({
  text = 'Modern Publishing',
  width = '100%',
  height = '100%',
  mode: propMode,
  theme: propTheme,
  autoPlay = true,
  loop = false,
  speed = 1,
  holdDuration = 3,
  charInterval = 0.085,
  sound = true,
  paperColor,
  inkColor,
  fontSize = 92,
  onComplete,
  onClick,
  href = '/',
  target,
  className,
  style,
}) => {
  const initialMode = (): TypewriterMode => {
    if (propMode) return propMode;
    if (propTheme) return propTheme;
    if (typeof document !== 'undefined') {
      if (document.documentElement.classList.contains('dark')) return 'dark';
      if (document.documentElement.getAttribute('data-theme') === 'dark') return 'dark';
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
    return 'dark';
  };

  const [_currentMode, setCurrentMode] = useState<TypewriterMode>(initialMode);
  const [stageScale, setStageScale] = useState(1);
  const [isMeasured, setIsMeasured] = useState(false);

  const outerRef = useRef<HTMLDivElement>(null);
  const carriageRef = useRef<HTMLDivElement>(null);
  const cardInteractiveRef = useRef<HTMLDivElement>(null);
  const paperRecoilRef = useRef<HTMLDivElement>(null);
  const textBlockRef = useRef<HTMLDivElement>(null);
  const ribbonVibratorRef = useRef<SVGGElement>(null);
  const mechanismRef = useRef<SVGGElement>(null);
  const charSpanRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const [isCardFocused, setIsCardFocused] = useState(false);

  // Sync explicit mode prop
  useEffect(() => {
    if (propMode) setCurrentMode(propMode);
    else if (propTheme) setCurrentMode(propTheme);
  }, [propMode, propTheme]);

  // Listen to host mode events and html class/data-theme mutations
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleModeEvent = (e: Event) => {
      const customEvent = e as CustomEvent<
        { mode?: TypewriterMode; theme?: TypewriterMode } | string
      >;
      const detail = customEvent.detail;
      if (typeof detail === 'string' && (detail === 'dark' || detail === 'light')) {
        setCurrentMode(detail);
      } else if (detail && typeof detail === 'object') {
        const target = detail.mode || detail.theme;
        if (target === 'dark' || target === 'light') {
          setCurrentMode(target);
        }
      }
    };

    window.addEventListener('flash:mode', handleModeEvent);
    window.addEventListener('typewriter:mode', handleModeEvent);
    window.addEventListener('theme-change', handleModeEvent);

    const observer = new MutationObserver(() => {
      if (propMode || propTheme) return;
      const isDark =
        document.documentElement.classList.contains('dark') ||
        document.documentElement.getAttribute('data-theme') === 'dark';
      setCurrentMode(isDark ? 'dark' : 'light');
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });

    return () => {
      window.removeEventListener('flash:mode', handleModeEvent);
      window.removeEventListener('typewriter:mode', handleModeEvent);
      window.removeEventListener('theme-change', handleModeEvent);
      observer.disconnect();
    };
  }, [propMode, propTheme]);

  // Unlock Web Audio on first user interaction
  useEffect(() => {
    if (!sound || typeof window === 'undefined') return;
    const unlock = () => unlockTypewriterAudio();
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [sound]);

  // Responsive ResizeObserver for crisp 1200x630 stage scaling
  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;

    const updateScale = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const s = Math.min(rect.width / STAGE_W, rect.height / STAGE_H);
        setStageScale(s);
      }
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Parse markup into lines & character tokens
  const lines = useMemo(() => parseTypewriterMarkup(text), [text]);
  const totalChars = useMemo(
    () => lines.reduce((sum, line) => sum + line.tokens.length, 0),
    [lines],
  );

  // Trigger measurement once DOM nodes for current text are rendered
  useLayoutEffect(() => {
    setIsMeasured(true);
  }, [lines]);

  // Build and control the GSAP mechanical typewriter timeline
  useEffect(() => {
    if (!isMeasured) return;
    const carriage = carriageRef.current;
    const paperRecoil = paperRecoilRef.current;
    const textBlock = textBlockRef.current;
    const vibrator = ribbonVibratorRef.current;
    const mechanism = mechanismRef.current;
    if (!carriage || !paperRecoil || !textBlock) return;

    // Reset previous timeline
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }

    const spans = charSpanRefs.current.slice(0, totalChars);

    // Measure text block centre for final hero settle
    const blockCenter = getCenterRelativeTo(textBlock, carriage);
    const settleCarriageX = STRIKE_X - blockCenter.x;
    const settleCarriageY = STAGE_H / 2 - blockCenter.y;

    // Reduced motion: display clean stamped text immediately without rapid swinging
    if (prefersReducedMotion()) {
      spans.forEach((span, idx) => {
        if (!span) return;
        const line = lines.find((l) => l.tokens.some((t) => t.index === idx));
        const token = line?.tokens.find((t) => t.index === idx);
        gsap.set(span, {
          opacity: token?.inkOpacity ?? 0.94,
          y: token?.jitterY ?? 0,
          rotation: token?.jitterDeg ?? 0,
          scale: 1,
        });
      });
      gsap.set(carriage, { x: settleCarriageX, y: settleCarriageY });
      if (vibrator) gsap.set(vibrator, { y: 255 });
      if (mechanism) gsap.set(mechanism, { y: 255 });
      const tl = gsap.timeline({
        paused: !autoPlay,
        repeat: loop ? -1 : 0,
        onComplete: () => onCompleteRef.current?.(),
      });
      tl.to({}, { duration: holdDuration });
      timelineRef.current = tl;
      return () => {
        tl.kill();
      };
    }

    if (vibrator) {
      gsap.set(vibrator, { y: 18 });
    }
    if (mechanism) {
      gsap.set(mechanism, { y: 0 });
    }

    // Reset all character spans to hidden
    spans.forEach((span) => {
      if (span) {
        gsap.set(span, { opacity: 0, scale: 1.14, y: -1 });
      }
    });

    // Measure each character position relative to carriageRef
    const charPositions: { x: number; y: number; lineIdx: number }[] = [];
    lines.forEach((line) => {
      line.tokens.forEach((token) => {
        const span = spans[token.index];
        if (span) {
          const center = getCenterRelativeTo(span, carriage);
          charPositions[token.index] = {
            x: center.x,
            y: center.y,
            lineIdx: line.lineIndex,
          };
        }
      });
    });

    const firstPos = charPositions[0] ?? { x: blockCenter.x, y: blockCenter.y, lineIdx: 0 };
    gsap.set(carriage, {
      x: STRIKE_X - firstPos.x,
      y: STRIKE_Y - firstPos.y,
    });
    gsap.set(paperRecoil, { y: 0 });

    const tl = gsap.timeline({
      paused: !autoPlay,
      repeat: loop ? -1 : 0,
      repeatDelay: 0.4,
      onComplete: () => {
        onCompleteRef.current?.();
      },
      onRepeat: () => {
        spans.forEach((span) => {
          if (span) gsap.set(span, { opacity: 0, scale: 1.14, y: -1 });
        });
        gsap.set(carriage, {
          x: STRIKE_X - firstPos.x,
          y: STRIKE_Y - firstPos.y,
        });
        if (vibrator) gsap.set(vibrator, { y: 18 });
        if (mechanism) gsap.set(mechanism, { y: 0 });
      },
    });

    tl.timeScale(Math.max(0.1, speed));

    // Initial beat before first keystroke
    let cursor = 0.25;
    let prevLineIdx = 0;

    lines.forEach((line) => {
      line.tokens.forEach((token) => {
        const span = spans[token.index];
        const pos = charPositions[token.index];
        if (!span || !pos) return;

        const targetX = STRIKE_X - pos.x;
        const targetY = STRIKE_Y - pos.y;

        // Carriage return on new line
        if (line.lineIndex > prevLineIdx) {
          tl.call(
            () => {
              if (sound) playCarriageBell();
            },
            undefined,
            cursor,
          );
          tl.to(
            carriage,
            {
              x: targetX,
              y: targetY,
              duration: 0.28,
              ease: 'power2.inOut',
            },
            cursor,
          );
          cursor += 0.32;
          prevLineIdx = line.lineIndex;
        } else if (token.index > 0) {
          // Step carriage to next character
          tl.to(
            carriage,
            {
              x: targetX,
              y: targetY,
              duration: 0.04,
              ease: 'power1.out',
            },
            cursor,
          );
        }

        if (token.isSpace) {
          // Spacebar advances carriage with a soft thud, no typebar strike
          tl.call(
            () => {
              if (sound) playKeyStrike(true, token.jitterDeg);
            },
            undefined,
            cursor + 0.01,
          );
          tl.to(
            paperRecoil,
            { y: 1.2, duration: 0.025, yoyo: true, repeat: 1, ease: 'power1.inOut' },
            cursor + 0.01,
          );
          tl.set(span, { opacity: 1, scale: 1, y: 0 }, cursor + 0.02);
          cursor += charInterval * 0.85;
          return;
        }

        const strikeTime = cursor + 0.055;

        // 1. Ribbon vibrator flicks upward into the strike zone
        if (vibrator) {
          tl.to(
            vibrator,
            {
              y: -2,
              duration: 0.05,
              ease: 'power2.out',
            },
            cursor,
          );
        }

        // 2. Impact: letter stamps onto paper + mechanical clack + platen recoil
        tl.call(
          () => {
            if (sound) playKeyStrike(false, token.jitterDeg);
          },
          undefined,
          strikeTime,
        );

        tl.to(
          span,
          {
            opacity: token.inkOpacity,
            scale: 1,
            y: token.jitterY,
            rotation: token.jitterDeg,
            duration: 0.025,
            ease: 'power3.out',
          },
          strikeTime,
        );

        tl.to(
          paperRecoil,
          {
            y: 2,
            duration: 0.025,
            yoyo: true,
            repeat: 1,
            ease: 'power1.inOut',
          },
          strikeTime,
        );

        // 3. Ribbon vibrator snaps back to rest
        if (vibrator) {
          tl.to(
            vibrator,
            {
              y: 18,
              duration: 0.065,
              ease: 'power2.inOut',
            },
            strikeTime + 0.02,
          );
        }

        // Slight natural cadence variation
        const cadence = charInterval + (Math.abs(token.jitterDeg) * 0.03);
        cursor += cadence;
      });
    });

    // Smooth hero settle so the completed text is centred on stage
    const settleStart = cursor + 0.22;
    tl.to(
      carriage,
      {
        x: settleCarriageX,
        y: settleCarriageY,
        duration: 0.65,
        ease: 'power3.inOut',
      },
      settleStart,
    );
    if (vibrator) {
      tl.to(
        vibrator,
        {
          y: 255,
          duration: 0.65,
          ease: 'power3.inOut',
        },
        settleStart,
      );
    }
    if (mechanism) {
      tl.to(
        mechanism,
        {
          y: 255,
          duration: 0.65,
          ease: 'power3.inOut',
        },
        settleStart,
      );
    }

    // Hold completed page
    tl.to({}, { duration: Math.max(0.2, holdDuration) }, settleStart + 0.65);

    timelineRef.current = tl;

    return () => {
      tl.kill();
      timelineRef.current = null;
    };
  }, [isMeasured, lines, totalChars, autoPlay, loop, speed, holdDuration, charInterval, sound]);

  // Respond to live autoPlay / speed updates
  useEffect(() => {
    const tl = timelineRef.current;
    if (!tl) return;
    tl.timeScale(Math.max(0.1, speed));
    if (autoPlay) {
      tl.play();
    } else {
      tl.pause();
    }
  }, [autoPlay, speed]);

  // Clean up card hover GSAP tweens on unmount
  useEffect(() => {
    const cardEl = cardInteractiveRef.current;
    return () => {
      if (cardEl) gsap.killTweensOf(cardEl);
    };
  }, []);

  const CARD_REST_SHADOW =
    '0 18px 44px rgba(0, 0, 0, 0.48), 0 4px 12px rgba(0, 0, 0, 0.32), inset 0 0 0 1px rgba(180, 165, 140, 0.35)';
  const CARD_HOVER_SHADOW =
    '0 28px 64px rgba(0, 0, 0, 0.65), 0 8px 20px rgba(0, 0, 0, 0.42), inset 0 0 0 1px rgba(210, 195, 170, 0.55)';

  const animateCardHover = () => {
    const cardEl = cardInteractiveRef.current;
    if (!cardEl) return;
    gsap.killTweensOf(cardEl);
    if (prefersReducedMotion()) {
      gsap.set(cardEl, { boxShadow: CARD_HOVER_SHADOW });
      return;
    }
    gsap.to(cardEl, {
      scale: 1.022,
      y: -6,
      rotation: -0.45,
      boxShadow: CARD_HOVER_SHADOW,
      duration: 0.28,
      ease: 'back.out(1.7)',
    });
  };

  const animateCardRest = () => {
    const cardEl = cardInteractiveRef.current;
    if (!cardEl) return;
    gsap.killTweensOf(cardEl);
    if (prefersReducedMotion()) {
      gsap.set(cardEl, { scale: 1, y: 0, rotation: 0, boxShadow: CARD_REST_SHADOW });
      return;
    }
    gsap.to(cardEl, {
      scale: 1,
      y: 0,
      rotation: 0,
      boxShadow: CARD_REST_SHADOW,
      duration: 0.26,
      ease: 'power2.out',
    });
  };

  const animateCardPress = () => {
    const cardEl = cardInteractiveRef.current;
    if (!cardEl) return;
    gsap.killTweensOf(cardEl);
    if (prefersReducedMotion()) return;
    gsap.to(cardEl, {
      scale: 0.992,
      y: 2,
      rotation: 0,
      duration: 0.08,
      ease: 'power2.out',
    });
  };

  const handleCardClick = () => {
    if (sound) {
      unlockTypewriterAudio();
    }

    const cardEl = cardInteractiveRef.current;
    if (cardEl && !prefersReducedMotion()) {
      gsap.killTweensOf(cardEl);
      gsap
        .timeline()
        .to(cardEl, { scale: 0.985, y: 3, duration: 0.07, ease: 'power2.out' })
        .to(cardEl, {
          scale: 1.022,
          y: -6,
          rotation: -0.45,
          boxShadow: CARD_HOVER_SHADOW,
          duration: 0.3,
          ease: 'back.out(1.7)',
        });
    }

    if (onClick) {
      onClick();
    }

    if (href && typeof window !== 'undefined') {
      if (target === '_blank') {
        window.open(href, '_blank', 'noopener,noreferrer');
      } else {
        window.location.assign(href);
      }
      return;
    }

    if (!onClick && timelineRef.current) {
      if (sound) playCarriageBell();
      timelineRef.current.restart();
    }
  };

  const resolvedPaperBg = paperColor || '#ffffff';
  const resolvedInkColor = inkColor || '#1c1917';

  return (
    <div
      ref={outerRef}
      className={className}
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffffff',
        transition: 'background-color 0.35s ease',
        userSelect: 'none',
        ...style,
      }}
    >
      {/* Scaled 1200x630 Mechanical Stage */}
      <div
        style={{
          position: 'relative',
          width: STAGE_W,
          height: STAGE_H,
          flexShrink: 0,
          transform: `scale(${stageScale})`,
          transformOrigin: 'center center',
          overflow: 'hidden',
          backgroundColor: '#ffffff',
        }}
      >
        {/* Platen Roller Backdrop (behind paper) */}
        <div
          style={{
            position: 'absolute',
            left: 110,
            right: 110,
            top: 294,
            height: 44,
            borderRadius: 10,
            background:
              'linear-gradient(180deg, #111418 0%, #2b3038 35%, #171a20 75%, #090b0e 100%)',
            boxShadow: '0 10px 26px rgba(0, 0, 0, 0.45)',
          }}
        />

        {/* Moving Paper Carriage */}
        <div
          ref={carriageRef}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            willChange: 'transform',
          }}
        >
          <div
            ref={cardInteractiveRef}
            role="button"
            tabIndex={0}
            aria-label={href === '/' ? 'Return to homepage' : href ? 'Open card link' : 'Replay typewriter animation'}
            onPointerEnter={animateCardHover}
            onPointerLeave={() => {
              if (!isCardFocused) animateCardRest();
            }}
            onPointerDown={animateCardPress}
            onClick={handleCardClick}
            onFocus={(e) => {
              if (e.currentTarget.matches(':focus-visible')) {
                setIsCardFocused(true);
                animateCardHover();
              }
            }}
            onBlur={() => {
              setIsCardFocused(false);
              animateCardRest();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleCardClick();
              }
            }}
            style={{
              borderRadius: 3,
              boxShadow: CARD_REST_SHADOW,
              cursor: 'pointer',
              outline: isCardFocused ? '3px solid #38bdf8' : 'none',
              outlineOffset: isCardFocused ? 4 : 0,
              willChange: 'transform, box-shadow',
            }}
          >
            <div
              ref={paperRecoilRef}
              style={{
                position: 'relative',
                width: 1120,
                minHeight: 500,
                padding: '52px 48px',
                backgroundColor: resolvedPaperBg,
                backgroundImage:
                  'radial-gradient(rgba(120, 100, 70, 0.055) 1px, transparent 0), linear-gradient(180deg, rgba(255,255,255,0.35) 0%, rgba(0,0,0,0.03) 100%)',
                backgroundSize: '18px 18px, 100% 100%',
                borderRadius: 3,
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
            {/* Subtle vintage margin rule */}
            <div
              style={{
                position: 'absolute',
                left: 34,
                top: 0,
                bottom: 0,
                width: 1,
                backgroundColor: 'rgba(196, 78, 78, 0.16)',
                pointerEvents: 'none',
              }}
            />

            {/* Typewritten Markup Content */}
            <div
              ref={textBlockRef}
              style={{
                fontFamily:
                  "'Courier Prime', 'American Typewriter', 'Courier New', 'Nimbus Mono PS', Courier, monospace",
                fontSize,
                lineHeight: 1.24,
                letterSpacing: '0.025em',
                color: resolvedInkColor,
                textAlign: 'center',
                whiteSpace: 'pre',
                wordBreak: 'keep-all',
                textShadow: '0 0.5px 0.8px rgba(28, 25, 23, 0.22)',
              }}
            >
              {lines.map((line) => (
                <div
                  key={line.lineIndex}
                  style={{
                    minHeight: '1.24em',
                  }}
                >
                  {line.tokens.map((token) => (
                    <span
                      key={token.index}
                      ref={(el) => {
                        charSpanRefs.current[token.index] = el;
                      }}
                      className={token.className}
                      style={{
                        display: 'inline-block',
                        whiteSpace: 'pre',
                        opacity: 0,
                        willChange: 'transform, opacity',
                        ...token.style,
                      }}
                    >
                      {token.char}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            </div>
          </div>
        </div>

        {/* Mechanical Typewriter Foreground Assembly (Paper Bail, Ribbon Vibrator, Typebasket & Typebars) */}
        <svg
          width={STAGE_W}
          height={STAGE_H}
          viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            overflow: 'visible',
          }}
        >
          <defs>
            <linearGradient id="tw-chrome-rail" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="45%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>

          {/* Chrome Paper Bail Bar & Rubber Rollers + Fixed Central V-Slot Type Guide Anvil */}
          <g ref={mechanismRef}>
            <g opacity="0.88">
              <rect
                x="160"
                y="330"
                width="880"
                height="5"
                rx="2.5"
                fill="url(#tw-chrome-rail)"
              />
              <rect x="290" y="324" width="26" height="17" rx="4" fill="#18181b" stroke="#52525b" strokeWidth="1" />
              <rect x="884" y="324" width="26" height="17" rx="4" fill="#18181b" stroke="#52525b" strokeWidth="1" />
            </g>

            {/* Fixed Central V-Slot Type Guide Anvil */}
            <path
              d="M582 324 L594 314 L594 338 L582 338 Z M618 324 L606 314 L606 338 L618 338 Z"
              fill="url(#tw-chrome-rail)"
              stroke="#0f172a"
              strokeWidth="1"
            />
          </g>

          {/* Two-Tone Ink Ribbon & Vibrator Fork */}
          <g ref={ribbonVibratorRef} transform="translate(0, 18)">
            {/* Edge-to-Edge Taut Black Ink Ribbon */}
            <path
              d="M -40 415 Q 270 365 572 304 L 628 304 Q 930 365 1240 415"
              fill="none"
              stroke="#1c1917"
              strokeWidth="8"
              strokeLinejoin="round"
            />

            {/* Steel Vibrator Fork */}
            <path
              d="M570 342 L570 300 L578 300 L578 326 L622 326 L622 300 L630 300 L630 342 Z"
              fill="url(#tw-chrome-rail)"
              stroke="#1e293b"
              strokeWidth="1"
            />
          </g>
        </svg>
      </div>
    </div>
  );
};
