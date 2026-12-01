import { useEffect, useRef, useId, type CSSProperties, type ReactNode } from 'react';
import { gsap } from 'gsap';

export interface MoonscapeProps {
  className?: string;
  style?: CSSProperties;
  landingActive?: boolean;
  timeSpeed?: number;
  playAnimationInTest?: boolean;
  /** Horizontal world camera scroll offset for parallax scrolling */
  scrollOffset?: number;
  /** Optional children rendered in the midground layer (behind the lunar surface clip) */
  children?: ReactNode;
}

/**
 * Lunar surface ground Y coordinate in stage pixels.
 * Single layer pinned cleanly to the bottom of the stage.
 */
export function getMoonGroundY(_xNormalized: number, stageHeight: number): number {
  return Math.max(0, stageHeight - 130);
}

/**
 * Clean Single-Layer Moonscape with Slow Parallax Starfield.
 *
 * Architecture:
 * - Pure self-contained inline CSS (zero dependency on unbundled utility classes).
 * - Parallax starfield occupies the full celestial background (position: absolute, inset: 0).
 * - Moonscape terrain layer is pinned strictly to the bottom of the stage (bottom: 0, left: 0, right: 0).
 * - Zero vertical creep: the lunar crust is locked permanently to the base of the stage.
 */
export function Moonscape({
  className = '',
  style,
  timeSpeed = 1,
  playAnimationInTest = false,
  scrollOffset = 0,
  children,
}: MoonscapeProps) {
  const gradientId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);

  // Normalize scroll offsets for seamless looping across [-1000, 0]
  const starParallaxOffset = (((-scrollOffset * 0.2) % 1000) - 1000) % 1000;
  const groundParallaxOffset = (((-scrollOffset * 0.8) % 1000) - 1000) % 1000;

  const tier1Ref = useRef<SVGGElement | null>(null); // Distant micro-stars (slowest drift)
  const tier2Ref = useRef<SVGGElement | null>(null); // Mid-distance stars
  const tier3Ref = useRef<SVGGElement | null>(null); // Foreground cross & diamond stars

  const isTestEnv = process.env.NODE_ENV === 'test';
  const shouldAnimate = !isTestEnv || playAnimationInTest;

  useEffect(() => {
    if (!shouldAnimate || !rootRef.current) return;

    const ctx = gsap.context(() => {
      const speed = Math.max(0.1, timeSpeed);

      // 1. Distant Micro-Stars Parallax (Ultra-slow, stately drift across lunar sky)
      if (tier1Ref.current) {
        gsap.to(tier1Ref.current, {
          x: -1000,
          duration: 480 / speed,
          repeat: -1,
          ease: 'none',
        });
      }

      // 2. Mid-Field Stellar Bodies Parallax (Stately medium celestial drift)
      if (tier2Ref.current) {
        gsap.to(tier2Ref.current, {
          x: -1000,
          duration: 300 / speed,
          repeat: -1,
          ease: 'none',
        });
      }

      // 3. Foreground Constellations & Cross Stars Parallax (Pronounced celestial motion)
      if (tier3Ref.current) {
        gsap.to(tier3Ref.current, {
          x: -1000,
          duration: 180 / speed,
          repeat: -1,
          ease: 'none',
        });

        // Subtle scintillating twinkle on prominent vector stars
        const twinkles = tier3Ref.current.querySelectorAll('.twinkle-star');
        if (twinkles.length > 0) {
          gsap.to(twinkles, {
            opacity: 0.35,
            duration: 3.2,
            repeat: -1,
            yoyo: true,
            stagger: 0.4,
            ease: 'sine.inOut',
          });
        }
      }
    }, rootRef);

    return () => ctx.revert();
  }, [shouldAnimate, timeSpeed]);

  return (
    <div
      ref={rootRef}
      data-testid="moonscape-ground"
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        userSelect: 'none',
        overflow: 'hidden',
        zIndex: 0,
        backgroundColor: '#04070E',
        ...style,
      }}
      aria-hidden="true"
    >
      {/* 1. Fullscreen Parallax Cosmic Sky & Starfield */}
      <svg
        viewBox="0 0 1000 600"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
        }}
      >
        <defs>
          {/* Deep Lunar Cosmos Gradient */}
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#020408" />
            <stop offset="35%" stopColor="#060A14" />
            <stop offset="70%" stopColor="#0B1322" />
            <stop offset="100%" stopColor="#121C2E" />
          </linearGradient>
        </defs>

        {/* Deep Cosmic Void */}
        <rect x="0" y="0" width="1000" height="600" fill={`url(#${gradientId})`} />

        {/* Parallax Starfield Container */}
        <g transform={`translate(${starParallaxOffset}, 0)`}>
          {/* Tier 1: Distant Micro-Stars (Slowest Parallax Layer, 480s cycle) */}
          <g ref={tier1Ref} id="stars-tier-1" fill="#FFFFFE" opacity="0.6">
          {/* Tile A (x: 0 to 1000) */}
          <g>
            <circle cx="35" cy="35" r="0.9" />
            <circle cx="95" cy="95" r="1.1" />
            <circle cx="140" cy="25" r="0.8" />
            <circle cx="185" cy="145" r="1.0" />
            <circle cx="230" cy="65" r="0.8" />
            <circle cx="285" cy="120" r="1.1" />
            <circle cx="325" cy="45" r="0.9" />
            <circle cx="370" cy="160" r="0.8" />
            <circle cx="415" cy="85" r="1.0" />
            <circle cx="460" cy="30" r="0.9" />
            <circle cx="505" cy="135" r="1.1" />
            <circle cx="550" cy="70" r="0.8" />
            <circle cx="595" cy="175" r="1.0" />
            <circle cx="640" cy="55" r="0.9" />
            <circle cx="685" cy="115" r="1.1" />
            <circle cx="730" cy="35" r="0.8" />
            <circle cx="775" cy="155" r="1.0" />
            <circle cx="820" cy="75" r="0.9" />
            <circle cx="865" cy="130" r="1.1" />
            <circle cx="910" cy="45" r="0.8" />
            <circle cx="955" cy="100" r="1.0" />
            <circle cx="985" cy="165" r="0.9" />
            <circle cx="60" cy="210" r="0.8" />
            <circle cx="210" cy="225" r="1.0" />
            <circle cx="390" cy="220" r="0.9" />
            <circle cx="530" cy="235" r="0.8" />
            <circle cx="710" cy="220" r="1.0" />
            <circle cx="850" cy="215" r="0.8" />
            <circle cx="940" cy="240" r="0.9" />
            <circle cx="120" cy="285" r="0.9" />
            <circle cx="270" cy="310" r="0.8" />
            <circle cx="440" cy="295" r="1.1" />
            <circle cx="610" cy="320" r="0.9" />
            <circle cx="790" cy="305" r="1.0" />
            <circle cx="915" cy="330" r="0.8" />
            <circle cx="80" cy="365" r="1.0" />
            <circle cx="230" cy="390" r="0.8" />
            <circle cx="360" cy="375" r="1.1" />
            <circle cx="520" cy="395" r="0.9" />
            <circle cx="690" cy="370" r="0.8" />
            <circle cx="840" cy="410" r="1.0" />
            <circle cx="960" cy="385" r="0.9" />
            <circle cx="160" cy="455" r="0.8" />
            <circle cx="480" cy="460" r="1.0" />
            <circle cx="750" cy="450" r="0.9" />
            <circle cx="920" cy="470" r="0.8" />
          </g>
          {/* Tile B (Offset +1000 for seamless infinite wrapping) */}
          <g transform="translate(1000, 0)">
            <circle cx="35" cy="35" r="0.9" />
            <circle cx="95" cy="95" r="1.1" />
            <circle cx="140" cy="25" r="0.8" />
            <circle cx="185" cy="145" r="1.0" />
            <circle cx="230" cy="65" r="0.8" />
            <circle cx="285" cy="120" r="1.1" />
            <circle cx="325" cy="45" r="0.9" />
            <circle cx="370" cy="160" r="0.8" />
            <circle cx="415" cy="85" r="1.0" />
            <circle cx="460" cy="30" r="0.9" />
            <circle cx="505" cy="135" r="1.1" />
            <circle cx="550" cy="70" r="0.8" />
            <circle cx="595" cy="175" r="1.0" />
            <circle cx="640" cy="55" r="0.9" />
            <circle cx="685" cy="115" r="1.1" />
            <circle cx="730" cy="35" r="0.8" />
            <circle cx="775" cy="155" r="1.0" />
            <circle cx="820" cy="75" r="0.9" />
            <circle cx="865" cy="130" r="1.1" />
            <circle cx="910" cy="45" r="0.8" />
            <circle cx="955" cy="100" r="1.0" />
            <circle cx="985" cy="165" r="0.9" />
            <circle cx="60" cy="210" r="0.8" />
            <circle cx="210" cy="225" r="1.0" />
            <circle cx="390" cy="220" r="0.9" />
            <circle cx="530" cy="235" r="0.8" />
            <circle cx="710" cy="220" r="1.0" />
            <circle cx="850" cy="215" r="0.8" />
            <circle cx="940" cy="240" r="0.9" />
            <circle cx="120" cy="285" r="0.9" />
            <circle cx="270" cy="310" r="0.8" />
            <circle cx="440" cy="295" r="1.1" />
            <circle cx="610" cy="320" r="0.9" />
            <circle cx="790" cy="305" r="1.0" />
            <circle cx="915" cy="330" r="0.8" />
            <circle cx="80" cy="365" r="1.0" />
            <circle cx="230" cy="390" r="0.8" />
            <circle cx="360" cy="375" r="1.1" />
            <circle cx="520" cy="395" r="0.9" />
            <circle cx="690" cy="370" r="0.8" />
            <circle cx="840" cy="410" r="1.0" />
            <circle cx="960" cy="385" r="0.9" />
            <circle cx="160" cy="455" r="0.8" />
            <circle cx="480" cy="460" r="1.0" />
            <circle cx="750" cy="450" r="0.9" />
            <circle cx="920" cy="470" r="0.8" />
          </g>
        </g>

        {/* Tier 2: Mid-Distance Stars (Medium Parallax Layer, 300s cycle) */}
        <g ref={tier2Ref} id="stars-tier-2" fill="#FFFFFE" opacity="0.8">
          {/* Tile A */}
          <g>
            <circle cx="50" cy="75" r="1.5" />
            <circle cx="125" cy="140" r="1.6" />
            <circle cx="190" cy="50" r="1.4" />
            <circle cx="270" cy="100" r="1.8" />
            <circle cx="345" cy="165" r="1.5" />
            <circle cx="410" cy="45" r="1.6" />
            <circle cx="485" cy="120" r="1.4" />
            <circle cx="565" cy="80" r="1.7" />
            <circle cx="630" cy="150" r="1.5" />
            <circle cx="705" cy="60" r="1.6" />
            <circle cx="780" cy="135" r="1.4" />
            <circle cx="845" cy="55" r="1.8" />
            <circle cx="920" cy="110" r="1.5" />
            <circle cx="975" cy="70" r="1.6" />
            <circle cx="150" cy="205" r="1.4" />
            <circle cx="310" cy="245" r="1.5" />
            <circle cx="470" cy="200" r="1.6" />
            <circle cx="650" cy="235" r="1.4" />
            <circle cx="810" cy="195" r="1.5" />
            <circle cx="80" cy="290" r="1.5" />
            <circle cx="220" cy="335" r="1.4" />
            <circle cx="380" cy="305" r="1.7" />
            <circle cx="540" cy="340" r="1.5" />
            <circle cx="730" cy="315" r="1.6" />
            <circle cx="880" cy="350" r="1.4" />
            <circle cx="140" cy="385" r="1.5" />
            <circle cx="300" cy="415" r="1.4" />
            <circle cx="620" cy="425" r="1.6" />
            <circle cx="800" cy="430" r="1.5" />
          </g>
          {/* Tile B (Offset +1000) */}
          <g transform="translate(1000, 0)">
            <circle cx="50" cy="75" r="1.5" />
            <circle cx="125" cy="140" r="1.6" />
            <circle cx="190" cy="50" r="1.4" />
            <circle cx="270" cy="100" r="1.8" />
            <circle cx="345" cy="165" r="1.5" />
            <circle cx="410" cy="45" r="1.6" />
            <circle cx="485" cy="120" r="1.4" />
            <circle cx="565" cy="80" r="1.7" />
            <circle cx="630" cy="150" r="1.5" />
            <circle cx="705" cy="60" r="1.6" />
            <circle cx="780" cy="135" r="1.4" />
            <circle cx="845" cy="55" r="1.8" />
            <circle cx="920" cy="110" r="1.5" />
            <circle cx="975" cy="70" r="1.6" />
            <circle cx="150" cy="205" r="1.4" />
            <circle cx="310" cy="245" r="1.5" />
            <circle cx="470" cy="200" r="1.6" />
            <circle cx="650" cy="235" r="1.4" />
            <circle cx="810" cy="195" r="1.5" />
            <circle cx="80" cy="290" r="1.5" />
            <circle cx="220" cy="335" r="1.4" />
            <circle cx="380" cy="305" r="1.7" />
            <circle cx="540" cy="340" r="1.5" />
            <circle cx="730" cy="315" r="1.6" />
            <circle cx="880" cy="350" r="1.4" />
            <circle cx="140" cy="385" r="1.5" />
            <circle cx="300" cy="415" r="1.4" />
            <circle cx="620" cy="425" r="1.6" />
            <circle cx="800" cy="430" r="1.5" />
          </g>
        </g>

        {/* Tier 3: Foreground Cross & Diamond Stars (180s cycle) */}
        <g ref={tier3Ref} id="stars-tier-3" fill="#FFFFFE" opacity="0.95">
          {/* Tile A */}
          <g>
            {/* Flash Vector Cross Stars */}
            <polygon
              className="twinkle-star"
              points="110,48 112,53 117,55 112,57 110,62 108,57 103,55 108,53"
            />
            <polygon
              className="twinkle-star"
              points="290,65 291,68 294,69 291,70 290,73 289,70 286,69 289,68"
            />
            <polygon
              className="twinkle-star"
              points="570,72 572,77 577,79 572,81 570,86 568,81 563,79 568,77"
            />
            <polygon
              className="twinkle-star"
              points="820,95 821,98 824,99 821,100 820,103 819,100 816,99 819,98"
            />
            <polygon
              className="twinkle-star"
              points="240,265 241,268 244,269 241,270 240,273 239,270 236,269 239,268"
            />
            <polygon
              className="twinkle-star"
              points="710,275 712,280 717,282 712,284 710,289 708,284 703,282 708,280"
            />

            {/* Diamond Bright Stars */}
            <polygon points="215,115 217,118 215,121 213,118" />
            <polygon points="435,38 437,41 435,44 433,41" />
            <polygon points="730,110 732,113 730,116 728,113" />
            <polygon points="935,130 937,133 935,136 933,133" />
            <polygon points="170,320 172,323 170,326 168,323" />
            <polygon points="490,360 492,363 490,366 488,363" />
            <polygon points="850,330 852,333 850,336 848,333" />

            {/* Prominent High-Albedo Celestial Anchors */}
            <circle cx="75" cy="120" r="2.2" />
            <circle cx="360" cy="85" r="2.4" />
            <circle cx="640" cy="40" r="2.2" />
            <circle cx="890" cy="45" r="2.3" />
            <circle cx="180" cy="170" r="2.0" />
            <circle cx="510" cy="150" r="2.2" />
            <circle cx="760" cy="175" r="2.1" />
            <circle cx="320" cy="350" r="2.1" />
            <circle cx="670" cy="360" r="2.2" />
          </g>
          {/* Tile B (Offset +1000) */}
          <g transform="translate(1000, 0)">
            <polygon
              className="twinkle-star"
              points="110,48 112,53 117,55 112,57 110,62 108,57 103,55 108,53"
            />
            <polygon
              className="twinkle-star"
              points="290,65 291,68 294,69 291,70 290,73 289,70 286,69 289,68"
            />
            <polygon
              className="twinkle-star"
              points="570,72 572,77 577,79 572,81 570,86 568,81 563,79 568,77"
            />
            <polygon
              className="twinkle-star"
              points="820,95 821,98 824,99 821,100 820,103 819,100 816,99 819,98"
            />
            <polygon
              className="twinkle-star"
              points="240,265 241,268 244,269 241,270 240,273 239,270 236,269 239,268"
            />
            <polygon
              className="twinkle-star"
              points="710,275 712,280 717,282 712,284 710,289 708,284 703,282 708,280"
            />

            <polygon points="215,115 217,118 215,121 213,118" />
            <polygon points="435,38 437,41 435,44 433,41" />
            <polygon points="730,110 732,113 730,116 728,113" />
            <polygon points="935,130 937,133 935,136 933,133" />
            <polygon points="170,320 172,323 170,326 168,323" />
            <polygon points="490,360 492,363 490,366 488,363" />
            <polygon points="850,330 852,333 850,336 848,333" />

            <circle cx="75" cy="120" r="2.2" />
            <circle cx="360" cy="85" r="2.4" />
            <circle cx="640" cy="40" r="2.2" />
            <circle cx="890" cy="45" r="2.3" />
            <circle cx="180" cy="170" r="2.0" />
            <circle cx="510" cy="150" r="2.2" />
            <circle cx="760" cy="175" r="2.1" />
            <circle cx="320" cy="350" r="2.1" />
            <circle cx="670" cy="360" r="2.2" />
          </g>
        </g>
      </g>
      </svg>

      {/* 2. Midground Layer: Behind lunar surface clip (zIndex: 5 vs 10), in front of celestial starfield */}
      {children && (
        <div
          data-testid="moonscape-midground-layer"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 5,
            pointerEvents: 'none',
          }}
        >
          {children}
        </div>
      )}

      {/* 3. Single Layer Moonscape - FIXED TO THE BOTTOM WITH SEAMLESS PARALLAX SCROLL */}
      <div
        data-testid="lunar-surface-bottom"
        style={{
          position: 'absolute',
          bottom: 25,
          left: 0,
          right: 0,
          width: '100%',
          height: 'clamp(65px, 14vh, 130px)',
          zIndex: 10,
          pointerEvents: 'none',
        }}
      >
        <svg
          viewBox="0 0 1000 120"
          preserveAspectRatio="none"
          style={{
            width: '100%',
            height: '100%',
            overflow: 'visible',
            display: 'block',
          }}
        >
          <defs>
            <g id="lunar-surface-segment">
              {/* 1. Solid Regolith Ground Fill (Overlapped & Zero-Stroked to eliminate vertical seam line) */}
              <path
                d="M-4,32
                   C40,32 120,18 220,44
                   C280,48 340,34 400,26
                   C460,18 540,50 640,42
                   C720,32 780,14 850,22
                   C910,28 960,32 1004,32
                   L1004,220
                   L-4,220 Z"
                fill="#CBD5E1"
                stroke="none"
              />

              {/* 2. Dark Horizon Line (Open path along top lunar ridge only - no vertical side strokes) */}
              <path
                d="M-4,32
                   C40,32 120,18 220,44
                   C280,48 340,34 400,26
                   C460,18 540,50 640,42
                   C720,32 780,14 850,22
                   C910,28 960,32 1004,32"
                fill="none"
                stroke="#000000"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* 3. High-Albedo Crest Highlight along Lunar Ridge (Open path) */}
              <path
                d="M-4,33
                   C40,33 120,19 220,45
                   C280,49 340,35 400,27
                   C460,19 540,51 640,43
                   C720,33 780,15 850,23
                   C910,29 960,33 1004,33"
                fill="none"
                stroke="#FFFFFE"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Clean Vector Crater Silhouettes embedded directly into the single layer */}
              <g id="crater-shadows">
                {/* Crater Left Basin */}
                <path
                  d="M240,46 C275,62 330,60 365,42 C338,52 288,52 240,46 Z"
                  fill="#080D18"
                  stroke="#000000"
                  strokeWidth="1.5"
                />
                <path
                  d="M242,48 C277,60 328,58 363,44"
                  fill="none"
                  stroke="#FFFFFE"
                  strokeWidth="1.2"
                />

                {/* Crater Right Basin */}
                <path
                  d="M710,40 C755,60 820,58 860,36 C832,47 768,47 710,40 Z"
                  fill="#080D18"
                  stroke="#000000"
                  strokeWidth="1.5"
                />
                <path
                  d="M712,42 C757,58 818,56 858,38"
                  fill="none"
                  stroke="#FFFFFE"
                  strokeWidth="1.2"
                />
              </g>
            </g>
          </defs>

          {/* Parallax Ground Tiles (Quadruple tiling guarantees zero gaps across any aspect ratio) */}
          <g transform={`translate(${groundParallaxOffset}, 0)`}>
            <use href="#lunar-surface-segment" x="-1000" />
            <use href="#lunar-surface-segment" x="0" />
            <use href="#lunar-surface-segment" x="1000" />
            <use href="#lunar-surface-segment" x="2000" />
          </g>
        </svg>
      </div>
    </div>
  );
}

export default Moonscape;
