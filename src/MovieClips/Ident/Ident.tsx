import { useCallback, useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { LightningBolt } from '../LightningBolt';
import { prefersReducedMotion } from '../../themes/apple/sproing';
import type { IdentProps } from './types';

/**
 * Calibration tokens for the Ident LightningBolt GSAP sproing physics.
 *
 * All transform motion is owned exclusively by GSAP timelines (zero CSS keyframes).
 */
const IDENT_BOLT_SPROING = {
  transformOrigin: '50% 62%',
  entrance: {
    from: { scaleX: 0.72, scaleY: 1.28, rotation: -12, y: -22 },
    squash: { scaleX: 1.24, scaleY: 0.78, rotation: 7, y: 8, duration: 0.09, ease: 'power2.in' },
    rebound: {
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      y: 0,
      duration: 0.92,
      ease: 'elastic.out(1.35, 0.28)',
    },
  },
  idle: {
    repeatDelay: 2.8,
    squash: { scaleX: 1.14, scaleY: 0.86, rotation: -4, y: 4, duration: 0.07, ease: 'power2.out' },
    rebound: {
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      y: 0,
      duration: 0.78,
      ease: 'elastic.out(1.3, 0.3)',
    },
  },
  hover: {
    squash: { scaleX: 1.12, scaleY: 0.88, rotation: 5, y: 2, duration: 0.06, ease: 'power2.out' },
    rebound: {
      scaleX: 1.05,
      scaleY: 1.05,
      rotation: -3,
      y: -4,
      duration: 0.62,
      ease: 'elastic.out(1.35, 0.34)',
    },
  },
  press: {
    scaleX: 1.18,
    scaleY: 0.8,
    rotation: -6,
    y: 6,
    duration: 0.065,
    ease: 'power2.out',
  },
  boing: {
    squash: { scaleX: 1.22, scaleY: 0.76, rotation: 9, y: 8, duration: 0.06, ease: 'power2.out' },
    rebound: {
      scaleX: 1.05,
      scaleY: 1.05,
      rotation: 0,
      y: -2,
      duration: 0.85,
      ease: 'elastic.out(1.45, 0.26)',
    },
  },
  rest: {
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    y: 0,
    duration: 0.45,
    ease: 'elastic.out(1.05, 0.45)',
  },
} as const;

const SR_ONLY_STYLE: CSSProperties = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

function renderSplitWords(words: string[], startWordIndex: number) {
  return words.map((word, offset) => {
    const wordIndex = startWordIndex + offset;
    return (
      <span
        key={`${word}-${wordIndex}`}
        data-ident-word={wordIndex}
        style={{
          display: 'inline-flex',
          whiteSpace: 'nowrap',
        }}
      >
        {Array.from(word).map((char, charIndex) => (
          <span
            key={`${wordIndex}-${charIndex}`}
            data-ident-char={charIndex}
            style={{
              display: 'inline-block',
              willChange: 'transform',
            }}
          >
            {char}
          </span>
        ))}
      </span>
    );
  });
}

/**
 * Modern Flash Ident MovieClip.
 *
 * Brand ident featuring a GSAP sproing-animated lightning bolt cleaving a
 * split-stagger wordmark with per-word and per-character DOM layers ready for
 * kinetic break-apart animation.
 */
export function Ident({
  width = '100%',
  height = '100%',
  headline = 'Modern Flash',
  autoPlay = true,
  loop = true,
  speed = 1,
  onComplete,
  className,
  style,
}: IdentProps) {
  const boltRef = useRef<HTMLButtonElement | null>(null);
  const idleTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const isHoveredRef = useRef(false);

  const { leadingWords, trailingWords } = useMemo(() => {
    const tokens = headline.trim().split(/\s+/).filter(Boolean);
    if (tokens.length <= 1) {
      return { leadingWords: [] as string[], trailingWords: tokens };
    }
    const splitPoint = Math.floor(tokens.length / 2);
    return {
      leadingWords: tokens.slice(0, splitPoint),
      trailingWords: tokens.slice(splitPoint),
    };
  }, [headline]);

  const stopIdleLoop = useCallback(() => {
    if (idleTimelineRef.current) {
      idleTimelineRef.current.kill();
      idleTimelineRef.current = null;
    }
  }, []);

  const startIdleLoop = useCallback(() => {
    const el = boltRef.current;
    if (!el || !loop || prefersReducedMotion()) return;
    stopIdleLoop();

    const { idle, transformOrigin } = IDENT_BOLT_SPROING;
    const tl = gsap.timeline({
      repeat: -1,
      repeatDelay: idle.repeatDelay,
      delay: idle.repeatDelay,
    });
    tl.timeScale(speed);
    tl.to(el, { ...idle.squash, transformOrigin }).to(el, { ...idle.rebound, transformOrigin });
    idleTimelineRef.current = tl;
  }, [loop, speed, stopIdleLoop]);

  useEffect(() => {
    const el = boltRef.current;
    if (!el) return undefined;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion() || !autoPlay) {
        gsap.set(el, {
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          y: 0,
          transformOrigin: IDENT_BOLT_SPROING.transformOrigin,
        });
        onComplete?.();
        if (loop && !prefersReducedMotion()) {
          startIdleLoop();
        }
        return;
      }

      const { entrance, transformOrigin } = IDENT_BOLT_SPROING;
      gsap.set(el, { ...entrance.from, transformOrigin });

      const tl = gsap.timeline({
        onComplete: () => {
          onComplete?.();
          if (loop && !isHoveredRef.current) {
            startIdleLoop();
          }
        },
      });
      tl.timeScale(speed);
      tl.to(el, { ...entrance.squash, transformOrigin }).to(el, {
        ...entrance.rebound,
        transformOrigin,
      });
    }, boltRef);

    return () => {
      stopIdleLoop();
      ctx.revert();
    };
  }, [autoPlay, loop, speed, onComplete, startIdleLoop, stopIdleLoop]);

  const handleBoltEnter = useCallback(() => {
    isHoveredRef.current = true;
    const el = boltRef.current;
    if (!el || prefersReducedMotion()) return;
    stopIdleLoop();
    gsap.killTweensOf(el);

    const { hover, transformOrigin } = IDENT_BOLT_SPROING;
    const tl = gsap.timeline();
    tl.timeScale(speed);
    tl.to(el, { ...hover.squash, transformOrigin }).to(el, { ...hover.rebound, transformOrigin });
  }, [speed, stopIdleLoop]);

  const handleBoltDown = useCallback(() => {
    const el = boltRef.current;
    if (!el || prefersReducedMotion()) return;
    stopIdleLoop();
    gsap.killTweensOf(el);

    const { press, transformOrigin } = IDENT_BOLT_SPROING;
    gsap.to(el, { ...press, transformOrigin });
  }, [stopIdleLoop]);

  const handleBoltClick = useCallback(() => {
    const el = boltRef.current;
    if (!el || prefersReducedMotion()) return;
    stopIdleLoop();
    gsap.killTweensOf(el);

    const { boing, rest, transformOrigin } = IDENT_BOLT_SPROING;
    const target = isHoveredRef.current
      ? boing.rebound
      : { ...boing.rebound, scaleX: rest.scaleX, scaleY: rest.scaleY, y: rest.y };

    const tl = gsap.timeline({
      onComplete: () => {
        if (!isHoveredRef.current && loop) {
          startIdleLoop();
        }
      },
    });
    tl.timeScale(speed);
    tl.to(el, { ...boing.squash, transformOrigin }).to(el, { ...target, transformOrigin });
  }, [loop, speed, startIdleLoop, stopIdleLoop]);

  const handleBoltLeave = useCallback(() => {
    isHoveredRef.current = false;
    const el = boltRef.current;
    if (!el || prefersReducedMotion()) return;
    gsap.killTweensOf(el);

    const { rest, transformOrigin } = IDENT_BOLT_SPROING;
    gsap.to(el, {
      ...rest,
      transformOrigin,
      onComplete: () => {
        if (loop && !isHoveredRef.current) {
          startIdleLoop();
        }
      },
    });
  }, [loop, startIdleLoop]);

  const hasLeading = leadingWords.length > 0;

  return (
    <section
      aria-label="Modern Flash Ident"
      data-movieclip="ident"
      data-ident-layout="split-stagger"
      className={`flash-ident ${className ?? ''}`.trim()}
      style={{
        position: 'relative',
        width,
        height,
        minHeight: '220px',
        containerType: 'size',
        overflow: 'hidden',
        backgroundColor: '#000000',
        color: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(16px, 6cqmin, 56px)',
        boxSizing: 'border-box',
        userSelect: 'none',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif',
        ...style,
      }}
    >
      <h1 style={SR_ONLY_STYLE}>{headline}</h1>

      <div
        data-ident-lockup="split-stagger"
        style={{
          display: 'grid',
          gridTemplateColumns: hasLeading ? 'minmax(0, 1fr) auto minmax(0, 1fr)' : 'auto auto',
          alignItems: 'center',
          justifyItems: 'center',
          columnGap: 'clamp(10px, 3cqw, 36px)',
          width: '100%',
          maxWidth: '92cqw',
        }}
      >
        {hasLeading ? (
          <div
            aria-hidden="true"
            data-ident-tier="leading"
            style={{
              alignSelf: 'start',
              justifySelf: 'end',
              paddingTop: 'clamp(6px, 4cqh, 30px)',
              display: 'flex',
              flexWrap: 'nowrap',
              gap: '0.28em',
              fontSize: 'clamp(16px, 5.4cqmin, 46px)',
              fontWeight: 600,
              lineHeight: 0.95,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#FFFFFF',
              opacity: 0.92,
            }}
          >
            {renderSplitWords(leadingWords, 0)}
          </div>
        ) : null}

        <button
          ref={boltRef}
          type="button"
          aria-label="Sproing lightning bolt"
          data-ident-bolt="true"
          onPointerEnter={handleBoltEnter}
          onPointerDown={handleBoltDown}
          onPointerLeave={handleBoltLeave}
          onClick={handleBoltClick}
          style={{
            appearance: 'none',
            background: 'transparent',
            border: 0,
            padding: '4px',
            margin: 0,
            minWidth: '44px',
            minHeight: '44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            willChange: 'transform',
          }}
        >
          <LightningBolt
            color="#FCFF20"
            frontColor="#FFFFFF"
            backColor="#1E293B"
            strokeColor="#000000"
            aria-hidden="true"
            style={{
              display: 'block',
              height: 'clamp(104px, 46cqh, 272px)',
              width: 'auto',
              pointerEvents: 'none',
            }}
          />
        </button>

        <div
          aria-hidden="true"
          data-ident-tier="trailing"
          style={{
            alignSelf: 'end',
            justifySelf: 'start',
            paddingBottom: 'clamp(4px, 2.5cqh, 22px)',
            display: 'flex',
            flexWrap: 'nowrap',
            gap: '0.22em',
            fontSize: 'clamp(28px, 10.5cqmin, 88px)',
            fontWeight: 900,
            lineHeight: 0.9,
            letterSpacing: '-0.04em',
            textTransform: 'uppercase',
            color: '#FCFF20',
          }}
        >
          {renderSplitWords(trailingWords, leadingWords.length)}
        </div>
      </div>
    </section>
  );
}

export default Ident;
