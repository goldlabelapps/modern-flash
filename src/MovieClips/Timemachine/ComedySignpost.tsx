import {
  useEffect,
  useRef,
  useCallback,
  useId,
  type CSSProperties,
} from 'react';
import { gsap } from 'gsap';

export interface ComedySignpostProps {
  /** Text inscribed upon the arrow signboard (default: "THIS WAY") */
  text?: string;
  /** Arrow pointing direction: 'right' | 'left' (default: 'right') */
  direction?: 'right' | 'left';
  /** Optional rotation angle (in degrees) for the signboard relative to the pole mount. */
  boardAngle?: number;
  /** Horizontal position across stage (e.g. '72%' or CSS string) */
  left?: string | number;
  /** Horizontal camera scroll offset from stage physics */
  scrollOffset?: number;
  /** Parallax motion multiplier relative to scroll offset (default: 0.8 to match lunar surface) */
  parallaxFactor?: number;
  /** Automatically trigger the sproing animation on mount or reset */
  autoSproing?: boolean;
  /** Delay before initial sproing in seconds (default: 0.7) */
  delay?: number;
  /** Force animation execution in test environments */
  playAnimationInTest?: boolean;
  /** External reset/trigger key to re-fire sproing on game restart */
  triggerKey?: number | string;
  /** Callback fired when sproing animation completes */
  onSproingComplete?: () => void;
  className?: string;
  style?: CSSProperties;
}

/**
 * ComedySignpost MovieClip
 *
 * Architecture & Features:
 * - Sproings up from behind the lunar surface clip to guide the player.
 * - Arrow shaped signboard pointing right (or left), inscribed with "THIS WAY".
 * - Features a cartoon coiled spring base and sturdy lunar mounting plate.
 * - Multi-stage GSAP elastic physics: vertical release, spring oscillation, and gentle idle sway.
 * - Interactive: clicking or tapping re-fires the comedy spring bounce and sound effect.
 * - Parallax-aware: tracks horizontal lunar surface scrolling cleanly.
 */
export function ComedySignpost({
  text = 'THIS WAY',
  direction = 'right',
  boardAngle = 0,
  left = '72%',
  scrollOffset = 0,
  parallaxFactor = 0.8,
  autoSproing = true,
  delay = 0.7,
  playAnimationInTest = false,
  triggerKey,
  onSproingComplete,
  className = '',
  style,
}: ComedySignpostProps) {
  const gradientId = useId();
  const signGraphicRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const isTestEnv = process.env.NODE_ENV === 'test';
  const shouldAnimate = !isTestEnv || playAnimationInTest;

  // Horizontal parallax shift locked in sync with the lunar regolith
  const parallaxPixelOffset = scrollOffset * parallaxFactor;

  const triggerSproing = useCallback(() => {
    if (!signGraphicRef.current) return;

    if (!shouldAnimate) {
      gsap.set(signGraphicRef.current, { y: 0, rotation: 0, scaleY: 1, scaleX: 1 });
      if (onSproingComplete) onSproingComplete();
      return;
    }

    const el = signGraphicRef.current;
    if (timelineRef.current) {
      timelineRef.current.kill();
    }
    gsap.killTweensOf(el);

    const tl = gsap.timeline({
      onComplete: () => {
        if (onSproingComplete) onSproingComplete();
      },
    });

    timelineRef.current = tl;

    const tiltAngle = direction === 'right' ? 14 : -14;

    // 1. Initial explosive elastic launch up from behind the lunar surface
    tl.fromTo(
      el,
      {
        y: 130,
        scaleY: 0.65,
        scaleX: 1.25,
        transformOrigin: 'bottom center',
      },
      {
        y: 0,
        scaleY: 1,
        scaleX: 1,
        duration: 0.85,
        ease: 'elastic.out(1.2, 0.32)',
      }
    );

    // 2. High-energy comic spring wobble around the base pivot
    tl.fromTo(
      el,
      {
        rotation: tiltAngle,
      },
      {
        rotation: 0,
        duration: 1.1,
        ease: 'elastic.out(1.4, 0.24)',
      },
      '<0.04'
    );

    // 3. Gentle humorous low-gravity idle sway after settling
    tl.to(el, {
      rotation: direction === 'right' ? 2.5 : -2.5,
      duration: 1.8,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }, [direction, onSproingComplete, shouldAnimate]);

  const hasSproingedRef = useRef(false);

  // Reset sproing state upon game restart
  useEffect(() => {
    hasSproingedRef.current = false;
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }
    if (signGraphicRef.current) {
      gsap.killTweensOf(signGraphicRef.current);
      gsap.set(signGraphicRef.current, {
        y: shouldAnimate ? 130 : 0,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        transformOrigin: 'bottom center',
      });
    }
  }, [triggerKey, shouldAnimate]);

  // Dynamic entrance & auto-sproing (fires when element enters viewport or on mount)
  useEffect(() => {
    if (!autoSproing || hasSproingedRef.current) return;

    const el = signGraphicRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const windowWidth = typeof window !== 'undefined' ? window.innerWidth : 800;

    // When on screen (or in test environment), trigger elastic launch
    const inView = isTestEnv || (rect.right > 0 && rect.left < windowWidth - 20);

    if (inView) {
      hasSproingedRef.current = true;
      const timer = setTimeout(() => {
        triggerSproing();
      }, delay * 1000);

      return () => {
        clearTimeout(timer);
      };
    }
  }, [autoSproing, delay, triggerKey, triggerSproing, shouldAnimate, scrollOffset, isTestEnv]);

  const handleManualClick = () => {
    triggerSproing();
  };

  const isLeft = direction === 'left';

  return (
    <div
      data-testid="comedy-signpost"
      className={`comedy-signpost ${className}`}
      style={{
        position: 'absolute',
        bottom: 'clamp(33px, calc(1.8vh + 25px), 49px)',
        left,
        transform: `translateX(calc(-50% - ${parallaxPixelOffset}px))`,
        zIndex: 5,
        pointerEvents: 'auto',
        cursor: 'pointer',
        width: '180px',
        height: '175px',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        userSelect: 'none',
        willChange: 'transform',
        ...style,
      }}
      onClick={handleManualClick}
      role="button"
      tabIndex={0}
      aria-label={`Comedy Signpost: ${text}`}
      title="Click to sproing!"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleManualClick();
        }
      }}
    >
      <div
        ref={signGraphicRef}
        data-testid="comedy-signpost-graphic"
        style={{
          width: '100%',
          height: '100%',
          transformOrigin: 'bottom center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg
          viewBox="0 0 180 175"
          style={{
            width: '100%',
            height: '100%',
            overflow: 'visible',
            display: 'block',
            transform: isLeft ? 'scaleX(-1)' : 'none',
          }}
          aria-hidden="true"
        >
          <defs>
            {/* Emerald Signboard Gradient (matching Time Machine logo) */}
            <linearGradient id={`${gradientId}-emerald`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22C55E" />
              <stop offset="55%" stopColor="#15803D" />
              <stop offset="100%" stopColor="#14532D" />
            </linearGradient>

            {/* Wooden Post Gradient */}
            <linearGradient id={`${gradientId}-wood`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#D97706" />
              <stop offset="35%" stopColor="#B45309" />
              <stop offset="75%" stopColor="#92400E" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>

            {/* Spring Coil Metallic Sheen */}
            <linearGradient id={`${gradientId}-spring`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="45%" stopColor="#94A3B8" />
              <stop offset="85%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>

          {/* 1. LUNAR MOUNTING BASE (Anchored behind lunar crust) */}
          <g id="signpost-mount">
            {/* Base plate shadow */}
            <path
              d="M 52,158 L 112,158 L 120,172 L 44,172 Z"
              fill="#080D1A"
              opacity="0.6"
            />
            {/* Cast steel mounting plate */}
            <path
              d="M 54,155 L 110,155 L 118,170 L 46,170 Z"
              fill="#334155"
              stroke="#000000"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Mounting bolts */}
            <circle cx="62" cy="163" r="3.2" fill="#94A3B8" stroke="#000000" strokeWidth="1.5" />
            <circle cx="61" cy="162" r="1" fill="#FFFFFF" />
            <circle cx="102" cy="163" r="3.2" fill="#94A3B8" stroke="#000000" strokeWidth="1.5" />
            <circle cx="101" cy="162" r="1" fill="#FFFFFF" />
          </g>

          {/* 2. CARTOON COILED SPRING (Connecting base to wooden pole) */}
          <g id="signpost-spring">
            {/* Deep shadow of coil loops */}
            <path
              d="M 82,116
                 C 60,118 60,126 82,127
                 C 104,128 104,136 82,137
                 C 60,138 60,146 82,147
                 C 104,148 104,155 82,156"
              fill="none"
              stroke="#000000"
              strokeWidth="7"
              strokeLinecap="round"
            />
            {/* Metallic body of spring coil */}
            <path
              d="M 82,116
                 C 60,118 60,126 82,127
                 C 104,128 104,136 82,137
                 C 60,138 60,146 82,147
                 C 104,148 104,155 82,156"
              fill="none"
              stroke={`url(#${gradientId}-spring)`}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            {/* Core highlight reflection */}
            <path
              d="M 82,116
                 C 62,118 62,126 82,127
                 C 102,128 102,136 82,137
                 C 62,138 62,146 82,147
                 C 102,148 102,155 82,156"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>

          {/* 3. WOODEN SIGNPOST POLE */}
          <g id="signpost-pole">
            {/* Drop shadow */}
            <rect x="76" y="66" width="16" height="52" rx="2" fill="#000000" opacity="0.35" />
            {/* Pole shaft */}
            <rect
              x="74"
              y="64"
              width="16"
              height="52"
              rx="2"
              fill={`url(#${gradientId}-wood)`}
              stroke="#000000"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Wood grain grooves */}
            <path d="M 78,72 L 78,110" stroke="#78350F" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M 84,68 L 84,104" stroke="#451A03" strokeWidth="1" strokeLinecap="round" />
          </g>

          {/* 4. ARROW SHAPED SIGNBOARD (Pointing Right) */}
          <g id="signpost-board" transform={boardAngle ? `rotate(${boardAngle} 82 54)` : undefined}>
            {/* Comic Neo-Brutalist Drop Shadow */}
            <path
              d="M 14,16
                 L 124,16
                 L 124,6
                 L 174,42
                 L 124,78
                 L 124,68
                 L 14,68 Z"
              fill="#000000"
              opacity="0.5"
            />

            {/* Main Signboard Shell */}
            <path
              d="M 10,12
                 L 122,12
                 L 122,2
                 L 172,38
                 L 122,74
                 L 122,64
                 L 10,64 Z"
              fill={`url(#${gradientId}-emerald)`}
              stroke="#000000"
              strokeWidth="3.2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {/* Inset Decorative Bevel Line */}
            <path
              d="M 16,18
                 L 118,18
                 L 118,10
                 L 162,38
                 L 118,66
                 L 118,58
                 L 16,58 Z"
              fill="none"
              stroke="#4ADE80"
              strokeWidth="1.5"
              strokeLinejoin="round"
              opacity="0.5"
            />

            {/* Corner Rivets / Nails */}
            <g id="signboard-rivets">
              <circle cx="20" cy="22" r="2.8" fill="#E2E8F0" stroke="#000000" strokeWidth="1.2" />
              <circle cx="19" cy="21" r="0.9" fill="#FFFFFF" />
              <circle cx="20" cy="54" r="2.8" fill="#E2E8F0" stroke="#000000" strokeWidth="1.2" />
              <circle cx="19" cy="53" r="0.9" fill="#FFFFFF" />
              <circle cx="114" cy="22" r="2.8" fill="#E2E8F0" stroke="#000000" strokeWidth="1.2" />
              <circle cx="113" cy="21" r="0.9" fill="#FFFFFF" />
              <circle cx="114" cy="54" r="2.8" fill="#E2E8F0" stroke="#000000" strokeWidth="1.2" />
              <circle cx="113" cy="53" r="0.9" fill="#FFFFFF" />
            </g>

            {/* Directional Chevron in Arrow Tip */}
            <g id="arrow-chevrons">
              <path
                d="M 132,27 L 144,38 L 132,49"
                fill="none"
                stroke="#000000"
                strokeOpacity="0.45"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                transform="translate(0, 1.5)"
              />
              <path
                d="M 145,31 L 153,38 L 145,45"
                fill="none"
                stroke="#000000"
                strokeOpacity="0.45"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                transform="translate(0, 1.5)"
              />
              <path
                d="M 132,27 L 144,38 L 132,49"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 145,31 L 153,38 L 145,45"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Sign Text: Styled after the MACHINE wordmark */}
            <g transform={isLeft ? 'translate(134, 0) scale(-1, 1)' : undefined}>
              <text
                x={67}
                y="43"
                textAnchor="middle"
                fill="#000000"
                fillOpacity="0.45"
                transform="translate(0, 1.5)"
                style={{
                  fontFamily: '"Arial Black", "Impact", system-ui, sans-serif',
                  fontSize: '12px',
                  fontWeight: 900,
                  letterSpacing: '0.1em',
                }}
              >
                {text}
              </text>
              <text
                x={67}
                y="43"
                textAnchor="middle"
                fill="#FFFFFF"
                style={{
                  fontFamily: '"Arial Black", "Impact", system-ui, sans-serif',
                  fontSize: '12px',
                  fontWeight: 900,
                  letterSpacing: '0.1em',
                }}
              >
                {text}
              </text>
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}

export default ComedySignpost;
