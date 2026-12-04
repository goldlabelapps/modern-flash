import { useEffect, useRef, useState, type FC } from 'react';
import { gsap } from 'gsap';
import { HomeBtn } from '../../components/HomeBtn';
import { prefersReducedMotion } from '../../themes/apple/sproing';
import type { WomblatorMode, WomblatorProps } from './types';

function resolveHostMode(): WomblatorMode {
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
 * Womblator Flash MovieClip (1200 x 700 Stage)
 *
 * Bootstrapped GSAP-orchestrated vector stage ready for studio iteration.
 */
export const Womblator: FC<WomblatorProps> = ({
  width = '100%',
  height = '100%',
  mode: propMode,
  theme: propTheme,
  autoPlay = true,
  loop = true,
  speed = 1,
  onComplete,
  className,
  style,
}) => {
  const initialMode = (): WomblatorMode => {
    if (propMode) return propMode;
    if (propTheme) return propTheme;
    return resolveHostMode();
  };

  const [currentMode, setCurrentMode] = useState<WomblatorMode>(initialMode);
  const stageRef = useRef<HTMLDivElement>(null);
  const outerRingRef = useRef<SVGCircleElement>(null);
  const innerRingRef = useRef<SVGCircleElement>(null);
  const coreRef = useRef<SVGGElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (propMode) {
      setCurrentMode(propMode);
    } else if (propTheme) {
      setCurrentMode(propTheme);
    }
  }, [propMode, propTheme]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleModeEvent = (e: Event) => {
      const customEvent = e as CustomEvent<
        { mode?: WomblatorMode; theme?: WomblatorMode } | string
      >;
      if (typeof customEvent.detail === 'string') {
        if (customEvent.detail === 'dark' || customEvent.detail === 'light') {
          setCurrentMode(customEvent.detail);
        }
      } else if (customEvent.detail) {
        const nextMode = customEvent.detail.mode ?? customEvent.detail.theme;
        if (nextMode === 'dark' || nextMode === 'light') {
          setCurrentMode(nextMode);
        }
      }
    };

    window.addEventListener('flash:theme', handleModeEvent);
    window.addEventListener('flash:mode', handleModeEvent);

    const observer = new MutationObserver(() => {
      if (!propMode && !propTheme) {
        setCurrentMode(resolveHostMode());
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });

    return () => {
      window.removeEventListener('flash:theme', handleModeEvent);
      window.removeEventListener('flash:mode', handleModeEvent);
      observer.disconnect();
    };
  }, [propMode, propTheme]);

  useEffect(() => {
    const outerRing = outerRingRef.current;
    const innerRing = innerRingRef.current;
    const core = coreRef.current;
    const title = titleRef.current;

    if (!outerRing || !innerRing || !core || !title) return;

    timelineRef.current?.kill();

    if (prefersReducedMotion()) {
      gsap.set([outerRing, innerRing, core, title], {
        opacity: 1,
        scale: 1,
        rotation: 0,
        y: 0,
      });
      return;
    }

    const tl = gsap.timeline({
      paused: !autoPlay,
      repeat: loop ? -1 : 0,
      onComplete: () => onComplete?.(),
      onRepeat: () => onComplete?.(),
    });
    tl.timeScale(speed);

    gsap.set(outerRing, {
      transformOrigin: '50% 50%',
      scale: 0.72,
      opacity: 0,
      rotation: 0,
    });
    gsap.set(innerRing, {
      transformOrigin: '50% 50%',
      scale: 0.6,
      opacity: 0,
      rotation: 0,
    });
    gsap.set(core, {
      transformOrigin: '50% 50%',
      scale: 0.5,
      opacity: 0,
    });
    gsap.set(title, {
      opacity: 0,
      y: 16,
    });

    tl.to(outerRing, {
      opacity: 1,
      scale: 1,
      duration: 0.65,
      ease: 'elastic.out(1, 0.65)',
    })
      .to(
        innerRing,
        {
          opacity: 1,
          scale: 1,
          duration: 0.6,
          ease: 'elastic.out(1, 0.7)',
        },
        '-=0.45',
      )
      .to(
        core,
        {
          opacity: 1,
          scale: 1,
          duration: 0.55,
          ease: 'back.out(1.7)',
        },
        '-=0.4',
      )
      .to(
        title,
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: 'power2.out',
        },
        '-=0.35',
      )
      .to(
        outerRing,
        {
          rotation: 360,
          duration: 4,
          ease: 'none',
        },
        '+=0.1',
      )
      .to(
        innerRing,
        {
          rotation: -360,
          duration: 4,
          ease: 'none',
        },
        '<',
      );

    timelineRef.current = tl;

    return () => {
      tl.kill();
      timelineRef.current = null;
    };
  }, [autoPlay, loop, speed, onComplete]);

  const isDark = currentMode === 'dark';
  const bg = isDark ? '#050814' : '#f8fafc';
  const fg = isDark ? '#f8fafc' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#475569';
  const accent = '#15868F';
  const accentSecondary = '#f59e0b';

  return (
    <div
      ref={stageRef}
      data-testid="womblator-movie-clip"
      className={className}
      style={{
        position: 'relative',
        width,
        height,
        background: bg,
        color: fg,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
        ...style,
      }}
    >
      <HomeBtn />

      <svg
        viewBox="0 0 400 400"
        width={260}
        height={260}
        aria-label="Womblator emblem"
        style={{ display: 'block', overflow: 'visible' }}
      >
        <circle
          ref={outerRingRef}
          cx="200"
          cy="200"
          r="148"
          fill="none"
          stroke={accent}
          strokeWidth="6"
          strokeDasharray="24 14"
          strokeLinecap="round"
        />
        <circle
          ref={innerRingRef}
          cx="200"
          cy="200"
          r="108"
          fill="none"
          stroke={accentSecondary}
          strokeWidth="4"
          strokeDasharray="12 12"
          strokeLinecap="round"
        />
        <g ref={coreRef}>
          <circle
            cx="200"
            cy="200"
            r="64"
            fill={accent}
            stroke={isDark ? '#e2e8f0' : '#0f172a'}
            strokeWidth="4"
          />
          <text
            x="200"
            y="218"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="56"
            fontWeight="800"
            fontFamily="system-ui, -apple-system, sans-serif"
          >
            W
          </text>
        </g>
      </svg>

      <div
        ref={titleRef}
        style={{
          marginTop: 20,
          textAlign: 'center',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: 42,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            lineHeight: 1.1,
          }}
        >
          Womblator
        </h1>
        <p
          style={{
            margin: '8px 0 0',
            fontSize: 14,
            fontWeight: 600,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: muted,
          }}
        >
          Modern Flash Stage Ready
        </p>
      </div>
    </div>
  );
};

export default Womblator;
