import { useEffect, useRef, useState, type FC } from 'react';
import { gsap } from 'gsap';
import { HomeBtn } from '../../components/HomeBtn';
import { prefersReducedMotion } from '../../themes/apple/sproing';
import type { GoldlabelMode, GoldlabelProps } from './types';
import { WORDMARK_LETTERS } from './wordmarkPaths';

// =============================================================================
// Logo Geometry Constants (1200x630 Stage)
// Vertical stacked lockup: Logo icon centered above "Goldlabel" wordmark paths.
// Raw vector circle path spans Y: -184 to 184 (diameter 368 units).
// ICON_SCALE = 128 / 368 ≈ 0.34783 renders the icon at 128px diameter (radius 64px).
// ICON_CENTER_X = 600, ICON_CENTER_Y = 232 (bottom at 296, 48px above ascenders at 344).
// DEGREE_X = 848, DEGREE_Y = 340 (target spot for Pingpongball degree character).
// =============================================================================
const ICON_DIAMETER = 128;
const RAW_CIRCLE_DIAMETER = 368;
const ICON_SCALE = ICON_DIAMETER / RAW_CIRCLE_DIAMETER;
const ICON_CENTER_X = 600;
const ICON_CENTER_Y = 184;
const DEGREE_X = 848;
const DEGREE_Y = 292;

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
  const ringRef = useRef<SVGPathElement>(null);
  const coreRef = useRef<SVGPolygonElement>(null);
  const letterRefs = useRef<(SVGPathElement | null)[]>([]);
  const ballBehindRef = useRef<SVGGElement>(null);
  const ballFrontRef = useRef<SVGGElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const lettersTlRef = useRef<gsap.core.Timeline | null>(null);
  const lastReplayAtRef = useRef<number>(0);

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

  const replayTextBuild = () => {
    if (prefersReducedMotion()) return;
    const letters = letterRefs.current.filter((el): el is SVGPathElement => el !== null);
    if (letters.length !== WORDMARK_LETTERS.length) return;

    const now = performance.now();
    if (now - lastReplayAtRef.current < 100) return;
    lastReplayAtRef.current = now;

    lettersTlRef.current?.kill();
    gsap.killTweensOf(letters);
    setLettersInitialState(letters);

    const lettersTl = gsap.timeline();
    lettersTlRef.current = lettersTl;
    lettersTl.to(letters, {
      opacity: 1,
      y: 0,
      scale: 1,
      rotation: 0,
      duration: 0.4,
      ease: 'back.out(1.4)',
      stagger: 0.045,
    });
  };

  useEffect(() => {
    const container = containerRef.current;
    const ring = ringRef.current;
    const core = coreRef.current;
    const letters = letterRefs.current.filter((el): el is SVGPathElement => el !== null);
    const ballBehind = ballBehindRef.current;
    const ballFront = ballFrontRef.current;
    const cta = ctaRef.current;

    if (
      !container ||
      !ring ||
      !core ||
      letters.length !== WORDMARK_LETTERS.length ||
      !ballBehind ||
      !ballFront ||
      !cta
    ) {
      return;
    }

    const balls = [ballBehind, ballFront];

    if (prefersReducedMotion()) {
      gsap.set(ring, { opacity: 1, scale: 1, rotation: 0, svgOrigin: '0 0' });
      gsap.set(core, { opacity: 1, scale: 1, x: 0, svgOrigin: '0 0' });
      gsap.set(letters, { opacity: 1, y: 0, scale: 1, rotation: 0 });
      gsap.set(balls, { x: DEGREE_X, y: DEGREE_Y, scale: 1, opacity: 1 });
      gsap.set(ballBehind, { visibility: 'hidden' });
      gsap.set(ballFront, { visibility: 'visible' });
      gsap.set(cta, { opacity: 1, scaleX: 1, scaleY: 1, y: 0, pointerEvents: 'auto' });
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
    gsap.set(ring, {
      opacity: 0,
      scale: 0.85,
      rotation: -180,
      svgOrigin: '0 0',
    });
    gsap.set(core, {
      opacity: 0,
      scale: 0.82,
      x: -16,
      svgOrigin: '0 0',
    });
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
    gsap.set(cta, {
      opacity: 0,
      scaleX: 0.55,
      scaleY: 1.35,
      y: 24,
      pointerEvents: 'none',
    });

    // =========================================================================
    // 1. Logo Assembly & Staggered Letter Reveal (Completes before ball enters)
    // =========================================================================

    // Surrounding ring spins cleanly around its exact center (0, 0)
    tl.to(
      ring,
      {
        opacity: 1,
        scale: 1,
        rotation: 0,
        svgOrigin: '0 0',
        duration: 0.65,
        ease: 'power3.out',
      },
      0,
    );

    // Teal core arrow animates subtly after the ring begins settling
    tl.to(
      core,
      {
        opacity: 1,
        scale: 1,
        x: 0,
        svgOrigin: '0 0',
        duration: 0.42,
        ease: 'power2.out',
      },
      0.38,
    );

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
      0.45,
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

    // Drop 1: Large foreground arc down to left floor
    tl.to(
      balls,
      {
        x: 90,
        y: 515,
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
      y: 500,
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
      y: 525,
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
      y: 495,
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
    // 3. Modern Flash CTA Sproing (1 second after Pingpongball finishes)
    // =========================================================================
    tl.set(cta, { pointerEvents: 'auto' }, '>1');
    tl.to(cta, {
      opacity: 1,
      scaleX: 1.08,
      scaleY: 0.92,
      y: -4,
      duration: 0.18,
      ease: 'power2.out',
    });
    tl.to(cta, {
      scaleX: 1,
      scaleY: 1,
      y: 0,
      duration: 0.55,
      ease: 'elastic.out(1.35, 0.35)',
    });

    // =========================================================================
    // 4. Hold, Animate Out & Repeat (Only when loop is enabled)
    // When loop is false, the built logo & CTA stay on stage awaiting interaction.
    // =========================================================================
    if (loop) {
      tl.to({}, { duration: holdDuration });

      tl.to(cta, {
        opacity: 0,
        scale: 0.8,
        y: 12,
        pointerEvents: 'none',
        duration: 0.22,
        ease: 'back.in(1.5)',
      });
      tl.to(
        balls,
        {
          y: 200,
          scale: 0,
          opacity: 0,
          duration: 0.28,
          ease: 'back.in(1.7)',
        },
        '<0.04',
      );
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
      tl.to(
        core,
        {
          x: 16,
          opacity: 0,
          scale: 0.82,
          svgOrigin: '0 0',
          duration: 0.24,
          ease: 'power2.in',
        },
        '<0.04',
      );
      tl.to(
        ring,
        {
          scale: 0.85,
          opacity: 0,
          rotation: 40,
          svgOrigin: '0 0',
          duration: 0.3,
          ease: 'power2.in',
        },
        '<0.04',
      );
    }

    return () => {
      tl.kill();
      lettersTlRef.current?.kill();
    };
  }, [autoPlay, loop, speed, holdDuration, onComplete]);

  // Color tokens based on active mode
  const isDark = currentMode === 'dark';
  const bgColor = 'transparent';
  const foundationColor = isDark ? '#F8FAFC' : '#0F172A';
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
        aspectRatio: '1200 / 630',
        maxWidth: '100%',
        backgroundColor: bgColor,
        overflow: 'hidden',
        userSelect: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'background-color 0.25s ease',
        ...style,
      }}
    >
      <svg
        viewBox="0 0 1200 630"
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

        {/* Interactive Logo Lockup (Replays staggered letter build on rollover or tap) */}
        <g
          ref={logoRef}
          onMouseEnter={replayTextBuild}
          onPointerDown={replayTextBuild}
          style={{ cursor: 'pointer' }}
        >
          {/* Precision Core Icon (Centered at (0, 0), Scaled & Positioned at ICON_CENTER_X, ICON_CENTER_Y) */}
          <g transform={`translate(${ICON_CENTER_X}, ${ICON_CENTER_Y}) scale(${ICON_SCALE})`}>
            {/* Foundation Ring (Normalized center at 0, 0 for pure spin in place) */}
            <path
              ref={ringRef}
              d="M 0 -184 C -102 -184 -184 -102 -184 0 C -184 102 -102 184 0 184 C 92 184 169 123 184 41 L 102 41 C 87 87 51 112 0 112 C -62 112 -112 62 -112 0 C -112 -62 -62 -112 0 -112 C 51 -112 87 -87 102 -41 L 184 -41 C 169 -123 92 -184 0 -184 Z"
              fill={foundationColor}
              style={{
                transition: 'fill 0.25s ease',
              }}
            />

            {/* Core Polygon Arrow (Normalized center at 0, 0) */}
            <polygon
              ref={coreRef}
              points="-41,-92 144,0 -41,92 0,0"
              fill={coreColor}
            />
          </g>

          {/* Vector Wordmark "Goldlabel" (Individual Letter Paths for Staggered Animation) */}
          <g aria-label="Goldlabel">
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

        {/* Modern Flash CTA (Copy of Game Menu's HomeBtn, sproings in 1s after ball settles) */}
        <foreignObject x="400" y="432" width="400" height="84" style={{ overflow: 'visible' }}>
          <div
            ref={ctaRef}
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <HomeBtn
              label="Modern Flash"
              size="fat"
              style={{
                border: isDark
                  ? '1px solid rgba(255, 255, 255, 0.22)'
                  : '1px solid rgba(0, 0, 0, 0.14)',
              }}
            />
          </div>
        </foreignObject>
      </svg>
    </div>
  );
};

export default Goldlabel;
