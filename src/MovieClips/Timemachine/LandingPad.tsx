import { useEffect, useId, useRef, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { LandingPadFireworks } from './LandingPadFireworks';

export interface LandingPadProps {
  /** Horizontal world position across lunar stage (e.g. '250%' for Screen 3) */
  left?: string | number;
  /** Optional vertical position from top (for floating space pads) */
  top?: string | number;
  /** Render as a floating space platform without lunar tripod legs */
  floating?: boolean;
  /** Incrementing key that triggers a GSAP recoil bounce when the vehicle leaves the pad */
  bounceKey?: number;
  /** Horizontal camera scroll offset from stage physics */
  scrollOffset?: number;
  /** Parallax motion multiplier relative to scroll offset (default: 0.8 to match lunar surface) */
  parallaxFactor?: number;
  /** Whether the player has successfully touched down and won */
  isWon?: boolean;
  /** Pad identifier stencilled onto the deck (default: "01") */
  padNumber?: string;
  /** Visible nameplate label (defaults to "PAD 1" / "PAD 2" from padNumber) */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * LandingPad MovieClip
 *
 * Spaceport lunar landing pad anchored half-way through the third screen (at 2.5x stage width).
 * Features:
 * - Reinforced titanium deck with hazard stripe aprons and central "PAD 01" target bullseye.
 * - Heavy-duty hydraulic shock-absorbing tripod legs anchored into lunar soil.
 * - Twin navigation beacon towers with pulsing strobe approach lights.
 * - Illuminates with vibrant emerald celebration beacons upon successful touchdown.
 * - Perfectly tracks lunar regolith parallax scrolling (factor 0.8).
 */
export function LandingPad({
  left = '250%',
  top,
  floating = false,
  bounceKey = 0,
  scrollOffset = 0,
  parallaxFactor = 0.8,
  isWon = false,
  padNumber = '01',
  label,
  className = '',
  style,
}: LandingPadProps) {
  const gradientId = useId();
  const bounceRef = useRef<HTMLDivElement | null>(null);
  const parallaxPixelOffset = scrollOffset * parallaxFactor;
  const resolvedLabel =
    label ?? `PAD ${Number.isNaN(Number(padNumber)) ? padNumber : Number(padNumber)}`;

  const beaconColor = isWon ? '#10B981' : '#F59E0B';
  const beaconGlow = isWon ? '#34D399' : '#FDE047';

  useEffect(() => {
    if (bounceKey <= 0 || !bounceRef.current) return;
    const el = bounceRef.current;
    gsap.killTweensOf(el);
    gsap.timeline()
      .to(el, { y: 18, duration: 0.14, ease: 'power2.out' })
      .to(el, { y: 0, duration: 0.65, ease: 'elastic.out(1.15, 0.35)' });
    return () => {
      gsap.killTweensOf(el);
    };
  }, [bounceKey]);

  return (
    <div
      data-testid="timemachine-landing-pad"
      className={`timemachine-landing-pad ${className}`}
      style={{
        position: 'absolute',
        ...(top !== undefined
          ? { top }
          : { bottom: 'clamp(73px, calc(1.8vh + 65px), 89px)' }),
        left,
        transform: `translateX(calc(-50% - ${parallaxPixelOffset}px))`,
        zIndex: 11,
        pointerEvents: 'none',
        width: 'clamp(240px, 30vw, 360px)',
        aspectRatio: '340 / 90',
        userSelect: 'none',
        willChange: 'transform',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        ...style,
      }}
    >
      <div
        ref={bounceRef}
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          willChange: 'transform',
        }}
      >
        <LandingPadFireworks active={isWon} />
      <svg
        viewBox="0 0 340 90"
        style={{
          width: '100%',
          height: '100%',
          overflow: 'visible',
          display: 'block',
        }}
        aria-hidden="true"
      >
        <defs>
          {/* Deck High-Albedo Gradient */}
          <linearGradient id={`${gradientId}-deck`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="25%" stopColor="#E2E8F0" />
            <stop offset="85%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>

          {/* Steel Leg Gradient */}
          <linearGradient id={`${gradientId}-steel`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="50%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>

          {/* Hazard Stripe Pattern for Deck Bevels */}
          <pattern
            id={`${gradientId}-hazard`}
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="7" height="14" fill="#F59E0B" />
            <rect x="7" width="7" height="14" fill="#0F172A" />
          </pattern>

          {/* Beacon Light Halo Glow Filter */}
          <filter id={`${gradientId}-glow`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {floating ? (
          /* Floating Space Platform: Anti-gravity thruster pods instead of lunar tripod legs */
          <g id="floating-pad-thrusters">
            <ellipse cx="92" cy="54" rx="22" ry="6" fill="#38BDF8" opacity="0.35" filter={`url(#${gradientId}-glow)`} />
            <ellipse cx="248" cy="54" rx="22" ry="6" fill="#38BDF8" opacity="0.35" filter={`url(#${gradientId}-glow)`} />
            <path d="M 76,48 L 108,48 L 102,55 L 82,55 Z" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M 232,48 L 264,48 L 258,55 L 238,55 Z" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" strokeLinejoin="round" />
          </g>
        ) : (
          <>
            {/* 1. Ground Contact Shadow in Regolith */}
            <ellipse cx="170" cy="85" rx="145" ry="5.5" fill="#080D1A" opacity="0.65" />

            {/* 2. Heavy Lunar Foundation & Hydraulic Telescoping Legs */}
            <g id="landing-pad-legs">
              {/* Left Tripod Strut */}
              <line x1="50" y1="46" x2="22" y2="82" stroke="#000000" strokeWidth="6" strokeLinecap="round" />
              <line x1="50" y1="46" x2="22" y2="82" stroke={`url(#${gradientId}-steel)`} strokeWidth="4" strokeLinecap="round" />
              {/* Left Foot Pad */}
              <path d="M 12,82 L 32,82 L 28,86 L 16,86 Z" fill="#334155" stroke="#000000" strokeWidth="2" strokeLinejoin="round" />

              {/* Right Tripod Strut */}
              <line x1="290" y1="46" x2="318" y2="82" stroke="#000000" strokeWidth="6" strokeLinecap="round" />
              <line x1="290" y1="46" x2="318" y2="82" stroke={`url(#${gradientId}-steel)`} strokeWidth="4" strokeLinecap="round" />
              {/* Right Foot Pad */}
              <path d="M 308,82 L 328,82 L 324,86 L 312,86 Z" fill="#334155" stroke="#000000" strokeWidth="2" strokeLinejoin="round" />

              {/* Center Reinforcement Truss */}
              <path
                d="M 68,46 L 100,74 L 170,70 L 240,74 L 272,46 Z"
                fill="none"
                stroke="#1E293B"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              <line x1="170" y1="46" x2="170" y2="70" stroke="#1E293B" strokeWidth="3" />
            </g>
          </>
        )}

        {/* 3. Main Landing Deck Base Structure */}
        <g id="landing-pad-deck-structure">
          {/* Deck Drop Shadow */}
          <path d="M 28,34 L 312,34 L 298,54 L 42,54 Z" fill="#000000" opacity="0.5" />

          {/* Under-Deck Frame Chassis */}
          <path
            d="M 30,30 L 310,30 L 296,48 L 44,48 Z"
            fill="#1E293B"
            stroke="#000000"
            strokeWidth="3"
            strokeLinejoin="round"
          />

          {/* Left Hazard Apron Wing */}
          <path
            d="M 30,26 L 80,26 L 76,46 L 42,46 Z"
            fill={`url(#${gradientId}-hazard)`}
            stroke="#000000"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Right Hazard Apron Wing */}
          <path
            d="M 260,26 L 310,26 L 298,46 L 264,46 Z"
            fill={`url(#${gradientId}-hazard)`}
            stroke="#000000"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Center Reinforced Landing Slab */}
          <path
            d="M 76,24 L 264,24 L 264,46 L 76,46 Z"
            fill={`url(#${gradientId}-deck)`}
            stroke="#000000"
            strokeWidth="3"
            strokeLinejoin="round"
          />

          {/* Top Deck Surface Highlight Line */}
          <line x1="32" y1="25" x2="308" y2="25" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </g>

        {/* 4. Target Markings & Central Bullseye */}
        <g id="landing-target-graphics">
          {/* Outer Warning Circle */}
          <circle
            cx="170"
            cy="35"
            r="16"
            fill="none"
            stroke={isWon ? '#10B981' : '#F59E0B'}
            strokeWidth="2"
            strokeDasharray="4 2"
          />

          {/* Inner Touchdown Bullseye */}
          <circle
            cx="170"
            cy="35"
            r="9"
            fill={isWon ? '#10B981' : 'none'}
            stroke="#0F172A"
            strokeWidth="2"
          />
          <circle
            cx="170"
            cy="35"
            r="3"
            fill={isWon ? '#FFFFFF' : '#0F172A'}
          />

          {/* Left & Right Crosshair Ticks */}
          <line x1="144" y1="35" x2="152" y2="35" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          <line x1="188" y1="35" x2="196" y2="35" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />

          {/* "PAD 01" Stencilled Text */}
          <text
            x="110"
            y="39"
            fill="#0F172A"
            fontSize="10"
            fontWeight="900"
            fontFamily="monospace, system-ui, sans-serif"
            letterSpacing="0.08em"
          >
            PAD
          </text>
          <text
            x="215"
            y="39"
            fill="#0F172A"
            fontSize="10"
            fontWeight="900"
            fontFamily="monospace, system-ui, sans-serif"
            letterSpacing="0.08em"
          >
            {padNumber}
          </text>
        </g>

        {/* 5. Navigation Approach Edge LEDs */}
        <g id="approach-runway-leds">
          {[96, 126, 156, 184, 214, 244].map((x) => (
            <circle
              key={x}
              cx={x}
              cy="43"
              r="2"
              fill={isWon ? '#10B981' : '#38BDF8'}
              stroke="#000000"
              strokeWidth="0.8"
            />
          ))}
        </g>

        {/* 6. Navigation Beacon Towers (Left and Right) */}
        <g id="navigation-beacon-towers">
          {/* Left Mast */}
          <line x1="20" y1="46" x2="20" y2="12" stroke="#000000" strokeWidth="3" strokeLinecap="round" />
          <line x1="20" y1="46" x2="20" y2="12" stroke="#CBD5E1" strokeWidth="1.8" strokeLinecap="round" />
          {/* Left Beacon Halo & Bulb */}
          <circle
            cx="20"
            cy="12"
            r="8"
            fill={beaconGlow}
            opacity={isWon ? 0.65 : 0.45}
            filter={`url(#${gradientId}-glow)`}
          />
          <circle cx="20" cy="12" r="4.5" fill={beaconColor} stroke="#000000" strokeWidth="1.5" />
          <circle cx="18.5" cy="10.5" r="1.5" fill="#FFFFFF" />

          {/* Right Mast */}
          <line x1="320" y1="46" x2="320" y2="12" stroke="#000000" strokeWidth="3" strokeLinecap="round" />
          <line x1="320" y1="46" x2="320" y2="12" stroke="#CBD5E1" strokeWidth="1.8" strokeLinecap="round" />
          {/* Right Beacon Halo & Bulb */}
          <circle
            cx="320"
            cy="12"
            r="8"
            fill={beaconGlow}
            opacity={isWon ? 0.65 : 0.45}
            filter={`url(#${gradientId}-glow)`}
          />
          <circle cx="320" cy="12" r="4.5" fill={beaconColor} stroke="#000000" strokeWidth="1.5" />
          <circle cx="318.5" cy="10.5" r="1.5" fill="#FFFFFF" />
        </g>

        {/* 7. Visible Pad Nameplate Label */}
        <g id="pad-label-plate" data-testid={`landing-pad-label-${padNumber}`}>
          <rect
            x="126"
            y="53"
            width="88"
            height="22"
            rx="5"
            fill="#04070E"
            stroke={isWon ? '#22C55E' : '#4ADE80'}
            strokeWidth="2"
          />
          <text
            x="170"
            y="68"
            textAnchor="middle"
            fill="#FFFFFF"
            style={{
              fontFamily: '"Arial Black", "Impact", system-ui, sans-serif',
              fontSize: '12px',
              fontWeight: 900,
              letterSpacing: '0.12em',
            }}
          >
            {resolvedLabel}
          </text>
        </g>
      </svg>
      </div>
    </div>
  );
}

export default LandingPad;
