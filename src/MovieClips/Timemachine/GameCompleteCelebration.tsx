import { useEffect, useRef, type RefObject } from 'react';
import { gsap } from 'gsap';
import { playSound } from '../../Sound';
import type { SoundId } from '../../Sound/soundCatalog';

export interface GameCompleteCelebrationProps {
  /** Remaining fuel percentage on final touchdown */
  fuelPercent: number;
  /** Currently focused keyboard menu option */
  menuSelection: 'primary' | 'exit';
  onMenuSelectionChange: (selection: 'primary' | 'exit') => void;
  onPlayAgain: () => void;
  onExit: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  restartButtonRef: RefObject<HTMLButtonElement | null>;
  exitLinkRef: RefObject<HTMLAnchorElement | null>;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  colour: string;
  rotation: number;
  vr: number;
  shape: 'rect' | 'circle' | 'star';
  alpha: number;
}

interface CelebrationBurst {
  x: number;
  y: number;
  vx: number;
  vy: number;
  colour: string;
  alpha: number;
  radius: number;
}

const CELEBRATION_COLOURS = [
  '#FCFF20', // Flash Gold
  '#22C55E', // Emerald
  '#38BDF8', // Sky Cyan
  '#EC4899', // Hot Pink
  '#F59E0B', // Amber
  '#A855F7', // Violet
  '#FFFFFF', // White
];

const CELEBRATION_AUDIO_SEQUENCE: ReadonlyArray<{
  delayMs: number;
  sound: SoundId;
  volume: number;
}> = [
  { delayMs: 0, sound: 'jingles/win', volume: 0.9 },
  { delayMs: 120, sound: 'arcade/kerching-01', volume: 0.65 },
  { delayMs: 420, sound: 'speech/bonus-01', volume: 0.85 },
  { delayMs: 760, sound: 'pickups/powerup-01', volume: 0.65 },
  { delayMs: 1020, sound: 'explosions/small-01', volume: 0.42 },
  { delayMs: 1340, sound: 'arcade/bell-01', volume: 0.7 },
  { delayMs: 1520, sound: 'explosions/small-02', volume: 0.42 },
  { delayMs: 1850, sound: 'pickups/coin-01', volume: 0.6 },
  { delayMs: 2150, sound: 'jingles/levelup', volume: 0.75 },
  { delayMs: 2550, sound: 'arcade/kerching-03', volume: 0.65 },
];

const HEADLINE_WORDS = ['ALL', 'YOUR', 'BASE', 'ARE', 'BELONG', 'TO', 'US'];

/**
 * GameCompleteCelebration
 *
 * Full-stage celebration overlay triggered when Level 3 (Home Pad) is
 * completed. Combines a multi-layered GSAP timeline, canvas confetti &
 * starburst cannons, and a staggered celebratory audio fanfare.
 */
export function GameCompleteCelebration({
  fuelPercent,
  menuSelection,
  onMenuSelectionChange,
  onPlayAgain,
  onExit,
  restartButtonRef,
  exitLinkRef,
}: GameCompleteCelebrationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const emblemRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const subtitleRef = useRef<HTMLDivElement | null>(null);
  const statsRef = useRef<HTMLDivElement | null>(null);
  const actionsRef = useRef<HTMLDivElement | null>(null);

  // Celebratory audio fanfare sequence
  useEffect(() => {
    const timers: number[] = [];

    for (const cue of CELEBRATION_AUDIO_SEQUENCE) {
      const id = window.setTimeout(() => {
        playSound(cue.sound, { volume: cue.volume });
      }, cue.delayMs);
      timers.push(id);
    }

    return () => {
      for (const id of timers) {
        window.clearTimeout(id);
      }
    };
  }, []);

  // GSAP entrance and continuous celebration animations
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const card = cardRef.current;
    const emblem = emblemRef.current;
    const words = wordRefs.current.filter((el): el is HTMLSpanElement => el !== null);
    const subtitle = subtitleRef.current;
    const stats = statsRef.current;
    const actions = actionsRef.current;

    if (prefersReducedMotion || !card) {
      return;
    }

    const tl = gsap.timeline();

    tl.fromTo(
      card,
      { scale: 0.55, opacity: 0, y: 36, rotation: -4 },
      {
        scale: 1,
        opacity: 1,
        y: 0,
        rotation: 0,
        duration: 0.55,
        ease: 'back.out(1.7)',
      },
    );

    if (emblem) {
      tl.fromTo(
        emblem,
        { scale: 0, rotation: -35, y: -24 },
        {
          scale: 1,
          rotation: 0,
          y: 0,
          duration: 0.6,
          ease: 'elastic.out(1, 0.45)',
        },
        0.15,
      );

      gsap.to(emblem, {
        y: -7,
        rotation: 5,
        duration: 1.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 0.8,
      });
    }

    if (words.length > 0) {
      tl.fromTo(
        words,
        { y: -26, opacity: 0, scale: 0.6, rotation: () => gsap.utils.random(-14, 14) },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          rotation: 0,
          duration: 0.45,
          stagger: 0.075,
          ease: 'back.out(2)',
        },
        0.22,
      );

      gsap.to(words, {
        y: -4,
        duration: 0.7,
        stagger: { each: 0.09, repeat: -1, yoyo: true },
        ease: 'sine.inOut',
        delay: 1.1,
      });
    }

    if (subtitle) {
      tl.fromTo(
        subtitle,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' },
        0.55,
      );
    }

    if (stats) {
      tl.fromTo(
        stats,
        { opacity: 0, scale: 0.85 },
        { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.5)' },
        0.68,
      );
    }

    if (actions) {
      tl.fromTo(
        actions,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' },
        0.78,
      );
    }

    return () => {
      tl.kill();
      gsap.killTweensOf([card, emblem, ...words, subtitle, stats, actions].filter(Boolean));
    };
  }, []);

  // Full-stage confetti cannons & starburst canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const w = rect.width || window.innerWidth;
      const h = rect.height || window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    let { w, h } = resize();

    const confetti: ConfettiPiece[] = [];
    const bursts: CelebrationBurst[] = [];

    const spawnCannon = (originX: number, originY: number, dirX: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + dirX * (0.2 + Math.random() * 0.65) + (Math.random() - 0.5) * 0.4;
        const speed = 5 + Math.random() * 9;
        const shapes: ConfettiPiece['shape'][] = ['rect', 'circle', 'star'];
        confetti.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 5 + Math.random() * 6,
          colour: CELEBRATION_COLOURS[Math.floor(Math.random() * CELEBRATION_COLOURS.length)],
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.24,
          shape: shapes[i % shapes.length],
          alpha: 1,
        });
      }
    };

    const spawnStarburst = () => {
      const cx = w * (0.15 + Math.random() * 0.7);
      const cy = h * (0.12 + Math.random() * 0.45);
      const colour = CELEBRATION_COLOURS[Math.floor(Math.random() * CELEBRATION_COLOURS.length)];
      for (let i = 0; i < 24; i++) {
        const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.15;
        const speed = 1.8 + Math.random() * 4.5;
        bursts.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          colour,
          alpha: 1,
          radius: 1.8 + Math.random() * 2.2,
        });
      }
    };

    // Initial twin corner cannons + starburst
    spawnCannon(w * 0.12, h * 0.88, 1, 55);
    spawnCannon(w * 0.88, h * 0.88, -1, 55);
    spawnStarburst();

    let lastCannonTime = performance.now();
    let lastBurstTime = performance.now();
    let animId = 0;

    const handleResize = () => {
      const dims = resize();
      w = dims.w;
      h = dims.h;
    };
    window.addEventListener('resize', handleResize);

    const render = (now: number) => {
      ctx.clearRect(0, 0, w, h);

      if (now - lastCannonTime > 1500) {
        spawnCannon(w * 0.1, h * 0.9, 1, 28);
        spawnCannon(w * 0.9, h * 0.9, -1, 28);
        lastCannonTime = now;
      }

      if (now - lastBurstTime > 900) {
        spawnStarburst();
        lastBurstTime = now;
      }

      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.16;
        c.vx *= 0.99;
        c.rotation += c.vr;
        if (c.y > h + 20) {
          c.alpha -= 0.08;
        }
        if (c.alpha <= 0) {
          confetti.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, c.alpha);
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.fillStyle = c.colour;

        if (c.shape === 'rect') {
          ctx.fillRect(-c.size / 2, -c.size * 0.3, c.size, c.size * 0.6);
        } else if (c.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, c.size * 0.36, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          for (let s = 0; s < 5; s++) {
            const outerA = (s * Math.PI * 2) / 5 - Math.PI / 2;
            const innerA = outerA + Math.PI / 5;
            const ox = Math.cos(outerA) * (c.size * 0.55);
            const oy = Math.sin(outerA) * (c.size * 0.55);
            const ix = Math.cos(innerA) * (c.size * 0.24);
            const iy = Math.sin(innerA) * (c.size * 0.24);
            if (s === 0) ctx.moveTo(ox, oy);
            else ctx.lineTo(ox, oy);
            ctx.lineTo(ix, iy);
          }
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.04;
        b.vx *= 0.96;
        b.alpha -= 0.022;
        if (b.alpha <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = b.alpha;
        ctx.fillStyle = b.colour;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 40,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        pointerEvents: 'auto',
        backgroundColor: 'rgba(2, 6, 23, 0.55)',
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />

      <div
        ref={cardRef}
        data-testid="timemachine-victory-modal"
        role="dialog"
        aria-label="Level 3 Complete"
        style={{
          position: 'relative',
          zIndex: 2,
          width: 'min(440px, 100%)',
          backgroundColor: 'rgba(2, 6, 23, 0.94)',
          border: '3px solid #FCFF20',
          borderRadius: '14px',
          padding: '24px 22px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '14px',
          boxShadow:
            '0 0 42px rgba(252, 255, 32, 0.35), 0 18px 48px rgba(0, 0, 0, 0.85)',
          textAlign: 'center',
          boxSizing: 'border-box',
        }}
      >
        {/* Animated Arcade Crown / Trophy Emblem */}
        <div
          ref={emblemRef}
          aria-hidden="true"
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '9999px',
            backgroundColor: 'rgba(252, 255, 32, 0.14)',
            border: '2px solid #FCFF20',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 20px rgba(252, 255, 32, 0.45)',
          }}
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="#FCFF20"
            stroke="#020617"
            strokeWidth="1.2"
            strokeLinejoin="round"
          >
            <path d="M3 18h18v2H3zM4 16l-2-9 5.5 4L12 4l4.5 7L22 7l-2 9z" />
          </svg>
        </div>

        {/* Staggered Animated Headline */}
        <h2
          style={{
            margin: 0,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '6px 8px',
            fontSize: 'clamp(22px, 5vw, 30px)',
            fontWeight: 900,
            lineHeight: 1.15,
            letterSpacing: '0.03em',
            color: '#FCFF20',
            textShadow: '0 3px 0 #0F172A, 0 0 18px rgba(252, 255, 32, 0.5)',
            textTransform: 'uppercase',
          }}
        >
          {HEADLINE_WORDS.map((word, idx) => (
            <span
              key={`${word}-${idx}`}
              ref={(el) => {
                wordRefs.current[idx] = el;
              }}
              style={{
                display: 'inline-block',
                color:
                  word === 'BASE' || word === 'US'
                    ? '#38BDF8'
                    : word === 'BELONG'
                      ? '#22C55E'
                      : '#FCFF20',
              }}
            >
              {word}
            </span>
          ))}
        </h2>

        <div
          ref={subtitleRef}
          style={{
            fontSize: '12px',
            fontWeight: 700,
            letterSpacing: '0.14em',
            color: '#CBD5E1',
            textTransform: 'uppercase',
          }}
        >
          HOME PAD SECURED · MISSION COMPLETE
        </div>

        <div
          ref={statsRef}
          style={{
            padding: '6px 14px',
            borderRadius: '9999px',
            backgroundColor: 'rgba(34, 197, 94, 0.16)',
            border: '1px solid rgba(34, 197, 94, 0.5)',
            color: '#86EFAC',
            fontSize: '13px',
            fontWeight: 700,
            letterSpacing: '0.06em',
          }}
        >
          FUEL REMAINING: {Math.max(0, Math.round(fuelPercent))}%
        </div>

        <div
          ref={actionsRef}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '12px',
            marginTop: '4px',
          }}
        >
          <button
            ref={restartButtonRef}
            type="button"
            autoFocus
            onClick={onPlayAgain}
            onMouseEnter={() => onMenuSelectionChange('primary')}
            onFocus={() => onMenuSelectionChange('primary')}
            style={{
              width: '140px',
              padding: '10px 24px',
              minHeight: '44px',
              borderRadius: '6px',
              border: '2px solid #2A2A2A',
              backgroundColor: '#15803D',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '14px',
              whiteSpace: 'nowrap',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
              cursor: 'pointer',
              outline: menuSelection === 'primary' ? '2px solid #FFFFFF' : 'none',
              outlineOffset: '3px',
              boxShadow: '2px 2px 0px 0px #2A2A2A',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            PLAY AGAIN
          </button>
          <a
            ref={exitLinkRef}
            href="/"
            target="_self"
            onClick={onExit}
            onMouseEnter={() => onMenuSelectionChange('exit')}
            onFocus={() => onMenuSelectionChange('exit')}
            style={{
              width: '140px',
              padding: '10px 24px',
              minHeight: '44px',
              borderRadius: '6px',
              border: '2px solid #2A2A2A',
              backgroundColor: '#1E293B',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '14px',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
              cursor: 'pointer',
              outline: menuSelection === 'exit' ? '2px solid #FFFFFF' : 'none',
              outlineOffset: '3px',
              boxShadow: '2px 2px 0px 0px #2A2A2A',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            EXIT
          </a>
        </div>
      </div>
    </div>
  );
}
