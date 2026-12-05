import { useEffect, useRef, useState, type FC, type KeyboardEvent } from 'react';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../../themes/apple/sproing';
import type { GoldlabelMode, GoldlabelProps } from './types';
import { GoldlabelCards, type GoldlabelCardsHandle } from './GoldlabelCards';
import { WORDMARK_LETTERS } from './wordmarkPaths';

// =============================================================================
// Logo Geometry Constants (1200x630 Stage)
// DEGREE_X = 848, DEGREE_Y = 210 (target spot for Pingpongball degree character).
// =============================================================================
const DEGREE_X = 848;
const DEGREE_Y = 210;

/**
 * Resolves the host document's active colour mode from explicit DOM markers
 * (`<html>` / `<body>` `.dark`, `.light`, or `data-theme`) before falling back
 * to `prefers-color-scheme`.
 */
function resolveHostMode(): GoldlabelMode {
  if (typeof document !== 'undefined') {
    const roots = [document.documentElement, document.body].filter(Boolean);
    for (const el of roots) {
      const dataTheme = el.getAttribute('data-theme');
      if (el.classList.contains('dark') || dataTheme === 'dark') return 'dark';
      if (el.classList.contains('light') || dataTheme === 'light') return 'light';
    }
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

/**
 * Goldlabel° Open Graph Flash MovieClip (1200 x 630)
 *
 * Vector-orchestrated brand ident designed for 1200x630 Open Graph snapshotting
 * and responsive stage playback with event-driven light/dark mode switching,
 * GSAP sproing physics, and animated Pingpongball degree character.
 */
export const Goldlabel: FC<GoldlabelProps> = ({
  width = '100%',
  height = '100%',
  mode: propMode,
  theme: propTheme,
  autoPlay = true,
  loop = false,
  speed = 1,
  holdDuration = 3,
  onComplete,
  onCardClick,
  className,
  style,
}) => {
  // Determine initial colour mode
  const initialMode = (): GoldlabelMode => {
    if (propMode) return propMode;
    if (propTheme) return propTheme;
    return resolveHostMode();
  };

  const [currentMode, setCurrentMode] = useState<GoldlabelMode>(initialMode);

  // Sync mode prop when changed externally
  useEffect(() => {
    if (propMode) {
      setCurrentMode(propMode);
    } else if (propTheme) {
      setCurrentMode(propTheme);
    }
  }, [propMode, propTheme]);

  // Event-driven theme switching & DOM observer
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleModeEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ mode?: GoldlabelMode; theme?: GoldlabelMode } | string>;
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
    window.addEventListener('goldlabel:mode', handleModeEvent);
    window.addEventListener('theme-change', handleModeEvent);

    const syncFromHost = () => {
      if (propMode || propTheme) return; // explicit props take precedence
      setCurrentMode(resolveHostMode());
    };

    // Observe html and body class or data-theme changes from host app
    const observer = new MutationObserver(syncFromHost);

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });
    if (document.body) {
      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['class', 'data-theme'],
      });
    }

    const mediaQuery = window.matchMedia?.('(prefers-color-scheme: dark)');
    mediaQuery?.addEventListener('change', syncFromHost);

    return () => {
      window.removeEventListener('flash:mode', handleModeEvent);
      window.removeEventListener('goldlabel:mode', handleModeEvent);
      window.removeEventListener('theme-change', handleModeEvent);
      observer.disconnect();
      mediaQuery?.removeEventListener('change', syncFromHost);
    };
  }, [propMode, propTheme]);

  // DOM & GSAP references
  const containerRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<SVGGElement>(null);
  const cardsRef = useRef<GoldlabelCardsHandle | null>(null);
  const letterRefs = useRef<(SVGPathElement | null)[]>([]);
  const ballBehindRef = useRef<SVGGElement>(null);
  const ballFrontRef = useRef<SVGGElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const setLettersInitialState = (letters: SVGPathElement[]) => {
    letters.forEach((el, idx) => {
      const meta = WORDMARK_LETTERS[idx];
      const twist = idx % 2 === 0 ? -12 : 12;
      gsap.set(el, {
        opacity: 0,
        y: 14,
        scale: 0.86,
        rotation: twist,
        svgOrigin: `${meta.cx} ${meta.cy}`,
      });
    });
  };

  const handleLogoMouseEnter = () => {
    if (prefersReducedMotion() || !logoRef.current) return;
    gsap.killTweensOf(logoRef.current);
    gsap.to(logoRef.current, {
      scale: 1.04,
      y: -3,
      duration: 0.36,
      ease: 'elastic.out(1.1, 0.5)',
      svgOrigin: '615 260',
    });
  };

  const handleLogoMouseLeave = () => {
    if (prefersReducedMotion() || !logoRef.current) return;
    gsap.killTweensOf(logoRef.current);
    gsap.to(logoRef.current, {
      scale: 1,
      y: 0,
      duration: 0.32,
      ease: 'power2.out',
      svgOrigin: '615 260',
    });
  };

  const handleLogoClick = () => {
    cardsRef.current?.goHome();
    if (!prefersReducedMotion() && logoRef.current) {
      gsap.killTweensOf(logoRef.current);
      gsap.fromTo(
        logoRef.current,
        { scale: 0.96, y: 1, svgOrigin: '615 260' },
        { scale: 1, y: 0, duration: 0.4, ease: 'elastic.out(1.1, 0.5)', svgOrigin: '615 260' },
      );
    }
  };

  const handleLogoKeyDown = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleLogoClick();
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    const letters = letterRefs.current.filter((el): el is SVGPathElement => el !== null);
    const ballBehind = ballBehindRef.current;
    const ballFront = ballFrontRef.current;

    if (
      !container ||
      letters.length !== WORDMARK_LETTERS.length ||
      !ballBehind ||
      !ballFront
    ) {
      return;
    }

    const balls = [ballBehind, ballFront];

    if (prefersReducedMotion()) {
      gsap.set(letters, { opacity: 1, y: 0, scale: 1, rotation: 0 });
      gsap.set(balls, { x: DEGREE_X, y: DEGREE_Y, scale: 1, opacity: 1 });
      gsap.set(ballBehind, { visibility: 'hidden' });
      gsap.set(ballFront, { visibility: 'visible' });
      onComplete?.();
      return;
    }

    // Master GSAP timeline
    const tl = gsap.timeline({
      paused: !autoPlay,
      repeat: loop ? -1 : 0,
      repeatDelay: 0.4,
      onComplete: () => {
        onComplete?.();
      },
    });

    timelineRef.current = tl;
    tl.timeScale(speed);

    // Initial state setup
    setLettersInitialState(letters);
    // Ball starts far off-stage and invisible so it never peeks in portrait mode
    gsap.set(balls, {
      opacity: 0,
      x: -220,
      y: -620,
      scale: 4.4,
      scaleX: 4.4,
      scaleY: 4.4,
      rotation: -45,
      transformOrigin: '12px 12px',
    });
    gsap.set(ballBehind, { visibility: 'hidden' });
    gsap.set(ballFront, { visibility: 'visible' });

    // =========================================================================
    // 1. Staggered Letter Reveal (Completes before ball enters)
    // =========================================================================

    // Individual letter paths stagger in with a slight twist and fade
    tl.to(
      letters,
      {
        opacity: 1,
        y: 0,
        scale: 1,
        rotation: 0,
        duration: 0.4,
        ease: 'back.out(1.4)',
        stagger: 0.045,
      },
      0,
    );

    // =========================================================================
    // 2. Pingpongball Depth-Arc Bounce (4 bounces alternating front & behind)
    // =========================================================================

    // Reveal as it enters from far off-stage top-left (large = close to camera)
    tl.to(
      balls,
      {
        opacity: 1,
        duration: 0.14,
        ease: 'power1.out',
      },
      '>0.08',
    );

    // Drop 1: Large foreground arc down to top of cards
    tl.to(
      balls,
      {
        x: 90,
        y: 405,
        scaleX: 3.6,
        scaleY: 4.3,
        rotation: 45,
        duration: 0.54,
        ease: 'power2.in',
      },
      '<',
    );

    // Floor impact 1: Foreground squash
    tl.to(balls, {
      scaleX: 4.8,
      scaleY: 2.3,
      duration: 0.08,
      ease: 'power2.out',
    });

    // Bounce 1: Arc up & recede into depth behind the logo (shrinks as it moves away)
    tl.to(balls, {
      x: 245,
      y: 120,
      scaleX: 1.3,
      scaleY: 1.5,
      rotation: 210,
      duration: 0.54,
      ease: 'power2.out',
    });

    // Switch depth layer: pass behind logo & wordmark while small
    tl.set(ballFront, { visibility: 'hidden' });
    tl.set(ballBehind, { visibility: 'visible' });

    // Drop 2: Small background drop behind the left side of the wordmark
    tl.to(balls, {
      x: 390,
      y: 422,
      scaleX: 0.92,
      scaleY: 1.12,
      rotation: 370,
      duration: 0.5,
      ease: 'power2.in',
    });

    // Floor impact 2: Small background squash
    tl.to(balls, {
      scaleX: 1.32,
      scaleY: 0.72,
      duration: 0.08,
      ease: 'power2.out',
    });

    // Bounce 2: Arc up toward the foreground (grows larger as it approaches camera)
    tl.to(balls, {
      x: 525,
      y: 145,
      scaleX: 2.45,
      scaleY: 2.8,
      rotation: 525,
      duration: 0.52,
      ease: 'power2.out',
    });

    // Switch depth layer: pass in front of logo & wordmark while large
    tl.set(ballBehind, { visibility: 'hidden' });
    tl.set(ballFront, { visibility: 'visible' });

    // Drop 3: Large foreground drop in front of the centre-right wordmark
    tl.to(balls, {
      x: 645,
      y: 407,
      scaleX: 3.0,
      scaleY: 3.55,
      rotation: 675,
      duration: 0.48,
      ease: 'power2.in',
    });

    // Floor impact 3: Large foreground squash
    tl.to(balls, {
      scaleX: 4.1,
      scaleY: 2.1,
      duration: 0.08,
      ease: 'power2.out',
    });

    // Bounce 3: Arc back behind right side (shrinks into distance)
    tl.to(balls, {
      x: 740,
      y: 185,
      scaleX: 1.15,
      scaleY: 1.35,
      rotation: 810,
      duration: 0.46,
      ease: 'power2.out',
    });

    // Switch depth layer: pass behind wordmark while small
    tl.set(ballFront, { visibility: 'hidden' });
    tl.set(ballBehind, { visibility: 'visible' });

    // Drop 4: Small background drop behind right edge
    tl.to(balls, {
      x: 805,
      y: 422,
      scaleX: 0.94,
      scaleY: 1.12,
      rotation: 940,
      duration: 0.42,
      ease: 'power2.in',
    });

    // Floor impact 4: Small background squash
    tl.to(balls, {
      scaleX: 1.28,
      scaleY: 0.74,
      duration: 0.08,
      ease: 'power2.out',
    });

    // Switch depth layer: emerge in front for final settle into degree position
    tl.set(ballBehind, { visibility: 'hidden' });
    tl.set(ballFront, { visibility: 'visible' });

    // Sproing into degree target: Smooth arc up to DEGREE_X, DEGREE_Y
    tl.to(balls, {
      x: DEGREE_X,
      y: DEGREE_Y,
      scale: 1,
      scaleX: 1.2,
      scaleY: 0.82,
      rotation: 1080,
      duration: 0.64,
      ease: 'power3.out',
    });

    // Settling elastic boing into degree position
    tl.to(balls, {
      scale: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 0.64,
      ease: 'elastic.out(1.4, 0.35)',
    });

    // =========================================================================
    // 3. Hold, Animate Out & Repeat (Only when loop is enabled)
    // When loop is false, the built logo stays on stage awaiting interaction.
    // =========================================================================
    if (loop) {
      tl.to({}, { duration: holdDuration });

      tl.to(balls, {
        y: 200,
        scale: 0,
        opacity: 0,
        duration: 0.28,
        ease: 'back.in(1.7)',
      });
      tl.to(
        letters,
        {
          opacity: 0,
          y: -12,
          scale: 0.88,
          duration: 0.2,
          ease: 'power2.in',
          stagger: 0.025,
        },
        '<0.04',
      );
    }

    return () => {
      tl.kill();
      if (logoRef.current) {
        gsap.killTweensOf(logoRef.current);
      }
    };
  }, [autoPlay, loop, speed, holdDuration, onComplete]);

  // Color tokens based on active mode
  const isDark = currentMode === 'dark';
  const bgColor = 'transparent';
  const textColor = isDark ? '#F8FAFC' : '#0F172A';
  const coreColor = '#15868F';

  return (
    <div
      ref={containerRef}
      className={`flash-goldlabel ${className ?? ''}`.trim()}
      data-movieclip="goldlabel"
      data-mode={currentMode}
      style={{
        position: 'relative',
        width,
        height,
        backgroundColor: bgColor,
        overflow: 'hidden',
        userSelect: 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        gap: '0px',
        padding: '12px 20px',
        boxSizing: 'border-box',
        transition: 'background-color 0.25s ease',
        ...style,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 'clamp(160px, 24dvh, 260px)',
          aspectRatio: '570 / 300',
          flexShrink: 0,
          marginBottom: '-8px',
        }}
      >
        <svg
          viewBox="330 160 570 300"
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
            overflow: 'visible',
          }}
          aria-label="Goldlabel° Flash Movie"
        >
        <defs>
          {/* Subtle ambient stage glow */}
          <radialGradient id="gl-ambient-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#15868F" stopOpacity={isDark ? '0.14' : '0.04'} />
            <stop offset="100%" stopColor="#15868F" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient Stage Background */}
        <rect width="1200" height="630" fill={bgColor} />
        <rect width="1200" height="630" fill="url(#gl-ambient-glow)" pointerEvents="none" />

        {/* Pingpongball Behind Layer (Visible when small / bouncing behind the text) */}
        <g ref={ballBehindRef} transform="translate(-220, -620)" style={{ pointerEvents: 'none' }}>
          <path
            d="M11.9316955,0.00778516743 C18.2793961,0.234625 23.2318292,5.339499 22.9916183,11.4103978 C22.7565183,17.4812966 17.4207699,22.2190224 11.0730694,21.9921826 C4.72536881,21.7653428 -0.227064254,16.6604688 0.00803576687,10.58957 C0.248246659,4.51867123 5.58399495,-0.218565786 11.9316955,0.00778516743 Z"
            fill={coreColor}
          />
          <path
            d="M8,12 C12.6203742,21.9973959 20,13.9133228 20,13.9133228 C14.7209979,15.4126605 8,12 8,12 Z"
            fill="#FFFFFF"
          />
        </g>

        {/* Interactive Logo Lockup (Gentle sproing on rollover; navigates home on click) */}
        <g
          ref={logoRef}
          role="button"
          tabIndex={0}
          aria-label="Goldlabel home"
          onMouseEnter={handleLogoMouseEnter}
          onMouseLeave={handleLogoMouseLeave}
          onClick={handleLogoClick}
          onKeyDown={handleLogoKeyDown}
          style={{ cursor: 'pointer', outline: 'none' }}
        >
          {/* Vector Wordmark "Goldlabel" (Individual Letter Paths for Staggered Animation) */}
          <g aria-label="Goldlabel" transform="translate(0, -81.71)">
            {WORDMARK_LETTERS.map((letter, idx) => (
              <path
                key={letter.id}
                ref={(el) => {
                  letterRefs.current[idx] = el;
                }}
                data-letter={letter.char}
                d={letter.d}
                fill={textColor}
                style={{ transition: 'fill 0.25s ease' }}
              />
            ))}
          </g>

          {/* Pingpongball Front Layer (Visible when large / bouncing in front & settled at DEGREE_X, DEGREE_Y) */}
          <g ref={ballFrontRef} transform="translate(-220, -620)">
            <path
              d="M11.9316955,0.00778516743 C18.2793961,0.234625 23.2318292,5.339499 22.9916183,11.4103978 C22.7565183,17.4812966 17.4207699,22.2190224 11.0730694,21.9921826 C4.72536881,21.7653428 -0.227064254,16.6604688 0.00803576687,10.58957 C0.248246659,4.51867123 5.58399495,-0.218565786 11.9316955,0.00778516743 Z"
              fill={coreColor}
            />
            <path
              d="M8,12 C12.6203742,21.9973959 20,13.9133228 20,13.9133228 C14.7209979,15.4126605 8,12 8,12 Z"
              fill="#FFFFFF"
            />
          </g>
        </g>
      </svg>
      </div>

      <GoldlabelCards ref={cardsRef} mode={currentMode} onCardClick={onCardClick} />
    </div>
  );
};

export default Goldlabel;
