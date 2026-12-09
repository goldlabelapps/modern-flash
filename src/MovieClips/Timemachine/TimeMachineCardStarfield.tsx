import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../../themes/apple/sproing';

export interface TimeMachineCardStarfieldProps {
  /** Optional CSS background override (defaults to dark space gradient). */
  background?: string;
}

/**
 * Drifting emerald/white starfield background for Time Machine menu cards.
 */
export function TimeMachineCardStarfield({
  background = 'linear-gradient(180deg, #020408 0%, #060A14 40%, #0B1322 75%, #121C2E 100%)',
}: TimeMachineCardStarfieldProps = {}) {
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    if (prefersReducedMotion()) return;

    const tween = gsap.to(el, {
      xPercent: -50,
      duration: 24,
      ease: 'none',
      repeat: -1,
    });

    return () => {
      tween.kill();
    };
  }, []);

  const renderStarTile = (keyPrefix: string, offsetX: number) => (
    <g key={keyPrefix} transform={`translate(${offsetX}, 0)`}>
      <g fill="#FFFFFF" opacity="0.55">
        <circle cx="24" cy="22" r="0.9" />
        <circle cx="68" cy="48" r="1.1" />
        <circle cx="112" cy="18" r="0.8" />
        <circle cx="154" cy="64" r="1.0" />
        <circle cx="198" cy="28" r="0.9" />
        <circle cx="242" cy="52" r="1.2" />
        <circle cx="288" cy="20" r="0.8" />
        <circle cx="334" cy="56" r="1.0" />
        <circle cx="378" cy="30" r="1.1" />
        <circle cx="42" cy="112" r="1.0" />
        <circle cx="88" cy="142" r="0.8" />
        <circle cx="132" cy="184" r="1.1" />
        <circle cx="176" cy="126" r="0.9" />
        <circle cx="222" cy="170" r="1.0" />
        <circle cx="268" cy="116" r="0.8" />
        <circle cx="314" cy="164" r="1.2" />
        <circle cx="358" cy="128" r="0.9" />
        <circle cx="386" cy="188" r="1.0" />
        <circle cx="18" cy="192" r="0.8" />
        <circle cx="96" cy="198" r="1.0" />
        <circle cx="204" cy="204" r="0.9" />
        <circle cx="302" cy="202" r="0.8" />
      </g>
      <g fill="#A7F3D0" opacity="0.85">
        <circle cx="52" cy="78" r="1.5" />
        <circle cx="144" cy="36" r="1.6" />
        <circle cx="256" cy="84" r="1.4" />
        <circle cx="348" cy="76" r="1.7" />
        <circle cx="72" cy="166" r="1.5" />
        <circle cx="192" cy="148" r="1.4" />
        <circle cx="284" cy="188" r="1.6" />
        <circle cx="368" cy="154" r="1.4" />
      </g>
    </g>
  );

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
        background,
      }}
    >
      <div
        ref={trackRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '200%',
          height: '100%',
          willChange: 'transform',
        }}
      >
        <svg
          viewBox="0 0 800 220"
          preserveAspectRatio="none"
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
          }}
        >
          {renderStarTile('tile-a', 0)}
          {renderStarTile('tile-b', 400)}
        </svg>
      </div>
    </div>
  );
}
