import { useEffect, useRef, useState, type FC } from 'react';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../../themes/apple/sproing';
import type { GoldlabelMode, GoldlabelProps } from './types';

// =============================================================================
// Typography and Logo Geometry Constants (1200x630 Stage)
// Vertical stacked lockup: Logo icon centered above "Goldlabel" wordmark.
// Wordmark baseline at Y: 428, fontSize: 112, centered horizontally around X: 600.
// Raw vector circle path spans Y: -184 to 184 (diameter 368 units).
// ICON_SCALE = 128 / 368 ≈ 0.34783 renders the icon at 128px diameter (radius 64px).
// ICON_CENTER_X = 600, ICON_CENTER_Y = 232 (bottom at 296, 48px above ascenders at 344).
// WORDMARK_X = 360 (left edge of centered "Goldlabel", ~480px wide).
// DEGREE_X = 848, DEGREE_Y = 340 (target spot for Pingpongball degree character).
// =============================================================================
const FONT_SIZE = 112;
const BASELINE_Y = 428;
const WORDMARK_X = 360;
const ICON_DIAMETER = 128;
const RAW_CIRCLE_DIAMETER = 368;
const ICON_SCALE = ICON_DIAMETER / RAW_CIRCLE_DIAMETER;
const ICON_CENTER_X = 600;
const ICON_CENTER_Y = 232;
const DEGREE_X = 848;
const DEGREE_Y = 340;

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
  loop = true,
  speed = 1,
  holdDuration = 3,
  onComplete,
  className,
  style,
}) => {
  // Determine initial color mode
  const initialMode = (): GoldlabelMode => {
    if (propMode) return propMode;
    if (propTheme) return propTheme;
    if (typeof document !== 'undefined') {
      if (document.documentElement.classList.contains('dark')) return 'dark';
      if (document.documentElement.getAttribute('data-theme') === 'dark') return 'dark';
    }
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'dark';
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

    // Observe html class or data-theme changes from host Next.js app
    const observer = new MutationObserver(() => {
      if (propMode || propTheme) return; // explicit props take precedence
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
      window.removeEventListener('goldlabel:mode', handleModeEvent);
      window.removeEventListener('theme-change', handleModeEvent);
      observer.disconnect();
    };
  }, [propMode, propTheme]);

  // DOM & GSAP references
  const containerRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGPathElement>(null);
  const coreRef = useRef<SVGPolygonElement>(null);
  const wordmarkRef = useRef<SVGTextElement>(null);
  const clipRectRef = useRef<SVGRectElement>(null);
  const ballRef = useRef<SVGGElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const ring = ringRef.current;
    const core = coreRef.current;
    const wordmark = wordmarkRef.current;
    const clipRect = clipRectRef.current;
    const ball = ballRef.current;

    if (!container || !ring || !core || !wordmark || !clipRect || !ball) {
      return;
    }

    if (prefersReducedMotion()) {
      gsap.set(ring, { opacity: 1, scale: 1, rotation: 0, transformOrigin: '50% 50%' });
      gsap.set(core, { opacity: 1, scale: 1, x: 0, transformOrigin: '50% 50%' });
      gsap.set(wordmark, { opacity: 1, x: 0 });
      gsap.set(clipRect, { width: 620 });
      gsap.set(ball, { x: DEGREE_X, y: DEGREE_Y, scale: 1, opacity: 1 });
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
      scale: 0.15,
      rotation: -180,
      transformOrigin: '50% 50%',
    });
    gsap.set(core, {
      opacity: 0,
      scale: 0,
      x: -60,
      transformOrigin: '50% 50%',
    });
    gsap.set(wordmark, {
      opacity: 0,
      x: -30,
    });
    gsap.set(clipRect, {
      width: 0,
    });
    gsap.set(ball, {
      opacity: 1,
      x: 80,
      y: -120,
      scale: 3.2,
      scaleX: 3.2,
      scaleY: 3.2,
      rotation: -30,
      transformOrigin: '12px 12px',
    });

    // =========================================================================
    // 1. Logo Assembly & Wordmark Reveal (Completes before ball enters)
    // =========================================================================

    // Foundation ring spins and blooms into life
    tl.to(
      ring,
      {
        opacity: 1,
        scale: 1,
        rotation: 0,
        transformOrigin: '50% 50%',
        duration: 0.65,
        ease: 'elastic.out(1.2, 0.38)',
      },
      0,
    );

    // Teal core arrow snaps in
    tl.to(
      core,
      {
        opacity: 1,
        scale: 1,
        x: 0,
        duration: 0.45,
        ease: 'back.out(2)',
      },
      0.25,
    );

    // Wordmark reveals with vector wipe & slide below logo
    tl.to(
      wordmark,
      {
        opacity: 1,
        x: 0,
        duration: 0.5,
        ease: 'power3.out',
      },
      0.45,
    );
    tl.to(
      clipRect,
      {
        width: 620,
        duration: 0.5,
        ease: 'power2.inOut',
      },
      0.45,
    );

    // =========================================================================
    // 2. Pingpongball Sproing Entry (Starts after logo & text finish appearing)
    // =========================================================================

    // Drop in from top-left to floor after a brief beat
    tl.to(
      ball,
      {
        x: 240,
        y: 520,
        rotation: 60,
        duration: 0.65,
        ease: 'power2.in',
      },
      '>0.1',
    );

    // Floor impact 1: Squash
    tl.to(ball, {
      scaleX: 4.2,
      scaleY: 2.1,
      duration: 0.1,
      ease: 'power2.out',
    });

    // Rebound to ceiling apex: Stretch & arc
    tl.to(ball, {
      x: 520,
      y: 70,
      scaleX: 2.8,
      scaleY: 3.4,
      rotation: 260,
      duration: 0.68,
      ease: 'power2.out',
    });

    // Ceiling impact 2: Squash
    tl.to(ball, {
      scaleX: 3.8,
      scaleY: 2.3,
      duration: 0.09,
      ease: 'power2.out',
    });

    // Drop to right stage floor: Arc & accelerate
    tl.to(ball, {
      x: 780,
      y: 515,
      scaleX: 2.7,
      scaleY: 3.3,
      rotation: 480,
      duration: 0.62,
      ease: 'power2.in',
    });

    // Floor impact 3: Squash
    tl.to(ball, {
      scaleX: 3.9,
      scaleY: 2.2,
      duration: 0.1,
      ease: 'power2.out',
    });

    // Sproing into degree target: Arc up, shrink from scale 3.2 to 1.0
    tl.to(ball, {
      x: DEGREE_X,
      y: DEGREE_Y,
      scale: 1,
      scaleX: 1.25,
      scaleY: 0.8,
      rotation: 720,
      duration: 0.78,
      ease: 'power3.out',
    });

    // Settling elastic boing into degree position
    tl.to(ball, {
      scale: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 0.75,
      ease: 'elastic.out(1.6, 0.3)',
    });

    // =========================================================================
    // 3. The 3-Second Hold (Pristine Open Graph Snapshot Window)
    // =========================================================================
    tl.to({}, { duration: holdDuration });

    // =========================================================================
    // 4. Logo Animate Out & Repeat
    // =========================================================================
    tl.to(ball, {
      y: 200,
      scale: 0,
      opacity: 0,
      duration: 0.28,
      ease: 'back.in(1.7)',
    });
    tl.to(
      wordmark,
      {
        opacity: 0,
        x: -20,
        duration: 0.24,
        ease: 'power2.in',
      },
      '<0.04',
    );
    tl.to(
      clipRect,
      {
        width: 0,
        duration: 0.24,
        ease: 'power2.in',
      },
      '<',
    );
    tl.to(
      core,
      {
        x: 45,
        opacity: 0,
        scale: 0.4,
        duration: 0.24,
        ease: 'power2.in',
      },
      '<0.04',
    );
    tl.to(
      ring,
      {
        scale: 0.6,
        opacity: 0,
        rotation: 40,
        transformOrigin: '50% 50%',
        duration: 0.3,
        ease: 'power2.in',
      },
      '<0.04',
    );

    return () => {
      tl.kill();
    };
  }, [autoPlay, loop, speed, holdDuration, onComplete]);

  // Color tokens based on active mode
  const isDark = currentMode === 'dark';
  const bgColor = isDark ? '#000000' : '#FFFFFF';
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

          {/* Wordmark vector wipe mask */}
          <clipPath id="gl-wordmark-clip">
            <rect ref={clipRectRef} x={WORDMARK_X} y={BASELINE_Y - 140} width="0" height="200" />
          </clipPath>
        </defs>

        {/* Ambient Stage Background */}
        <rect width="1200" height="630" fill={bgColor} />
        <rect width="1200" height="630" fill="url(#gl-ambient-glow)" pointerEvents="none" />

        {/* Precision Core Icon (Centered at (0, 0), Scaled & Positioned at ICON_CENTER_X, ICON_CENTER_Y) */}
        <g transform={`translate(${ICON_CENTER_X}, ${ICON_CENTER_Y}) scale(${ICON_SCALE})`}>
          {/* Foundation Ring (Normalized center at 0, 0 for pure spin in place) */}
          <path
            ref={ringRef}
            d="M 0 -184 C -102 -184 -184 -102 -184 0 C -184 102 -102 184 0 184 C 92 184 169 123 184 41 L 102 41 C 87 87 51 112 0 112 C -62 112 -112 62 -112 0 C -112 -62 -62 -112 0 -112 C 51 -112 87 -87 102 -41 L 184 -41 C 169 -123 92 -184 0 -184 Z"
            fill={foundationColor}
            style={{
              transition: 'fill 0.25s ease',
              transformBox: 'fill-box',
              transformOrigin: 'center center',
            }}
          />

          {/* Core Polygon Arrow (Normalized center at 0, 0) */}
          <polygon
            ref={coreRef}
            points="-41,-92 144,0 -41,92 0,0"
            fill={coreColor}
            style={{
              transformBox: 'fill-box',
              transformOrigin: 'center center',
            }}
          />
        </g>

        {/* Typographic Wordmark "Goldlabel" with Vector Wipe */}
        <text
          ref={wordmarkRef}
          x={WORDMARK_X}
          y={BASELINE_Y}
          fill={textColor}
          clipPath="url(#gl-wordmark-clip)"
          fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
          fontSize={FONT_SIZE}
          fontWeight="800"
          letterSpacing="-1.5"
          style={{ transition: 'fill 0.25s ease' }}
        >
          Goldlabel
        </text>

        {/* Pingpongball MovieClip (Sproings & shrinks into degree position at DEGREE_X, DEGREE_Y) */}
        <g ref={ballRef} transform="translate(80, -120)">
          {/* Pingpongball sphere */}
          <path
            d="M11.9316955,0.00778516743 C18.2793961,0.234625 23.2318292,5.339499 22.9916183,11.4103978 C22.7565183,17.4812966 17.4207699,22.2190224 11.0730694,21.9921826 C4.72536881,21.7653428 -0.227064254,16.6604688 0.00803576687,10.58957 C0.248246659,4.51867123 5.58399495,-0.218565786 11.9316955,0.00778516743 Z"
            fill={coreColor}
          />
          {/* Spherical white reflection highlight */}
          <path
            d="M8,12 C12.6203742,21.9973959 20,13.9133228 20,13.9133228 C14.7209979,15.4126605 8,12 8,12 Z"
            fill="#FFFFFF"
          />
        </g>
      </svg>
    </div>
  );
};

export default Goldlabel;
