import { useEffect, useRef } from 'react';

export interface LandingPadFireworksProps {
  /** Whether the celebration fireworks are active */
  active: boolean;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  colour: string;
  fuseMs: number;
  elapsedMs: number;
  exploded: boolean;
}

interface Spark {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  colour: string;
  alpha: number;
  decay: number;
  size: number;
  twinkle: boolean;
}

const FIREWORK_COLOURS = [
  '#FCFF20', // Flash Gold
  '#38BDF8', // Sky Cyan
  '#EC4899', // Hot Pink
  '#22C55E', // Emerald
  '#F59E0B', // Amber
  '#A855F7', // Violet
  '#FFFFFF', // Crisp White
];

const HORIZONTAL_MARGIN = 150;
const SKY_HEIGHT = 460;

/**
 * LandingPadFireworks
 *
 * Canvas-based firework launcher anchored to the left and right edges of a
 * Spaceport LandingPad. Fires staggered rockets from both pad edges that
 * trail embers and burst into colourful radial sparks.
 */
export function LandingPadFireworks({ active }: LandingPadFireworksProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!active) {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width || 600;
    const height = rect.height || SKY_HEIGHT;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Derive the exact left and right beacon/deck edge coordinates inside the canvas
    const padWidth = Math.max(120, width - HORIZONTAL_MARGIN * 2);
    const padHeight = padWidth * (90 / 340);
    const leftLaunchX = HORIZONTAL_MARGIN + padWidth * (20 / 340);
    const rightLaunchX = HORIZONTAL_MARGIN + padWidth * (320 / 340);
    const launchY = height - padHeight * (76 / 90);

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    const spawnRocket = (side: 'left' | 'right', colourIndex: number) => {
      const isLeft = side === 'left';
      const x = isLeft ? leftLaunchX : rightLaunchX;
      // Fan slightly outward/upward from each edge
      const drift = isLeft ? -(0.6 + Math.random() * 1.1) : 0.6 + Math.random() * 1.1;
      rockets.push({
        x,
        y: launchY,
        vx: drift,
        vy: -(5.4 + Math.random() * 2.4),
        colour: FIREWORK_COLOURS[colourIndex % FIREWORK_COLOURS.length],
        fuseMs: 420 + Math.random() * 260,
        elapsedMs: 0,
        exploded: false,
      });
    };

    const explodeRocket = (rocket: Rocket) => {
      const count = 28 + Math.floor(Math.random() * 14);
      const secondaryColour =
        FIREWORK_COLOURS[Math.floor(Math.random() * FIREWORK_COLOURS.length)];
      const twinkle = Math.random() > 0.45;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
        const speed = 1.6 + Math.random() * 3.4;
        const useSecondary = i % 3 === 0;
        sparks.push({
          x: rocket.x,
          y: rocket.y,
          prevX: rocket.x,
          prevY: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          colour: useSecondary ? secondaryColour : rocket.colour,
          alpha: 1,
          decay: 0.014 + Math.random() * 0.012,
          size: 1.6 + Math.random() * 1.4,
          twinkle,
        });
      }
    };

    // Scheduled salvoes: immediate twin launch, followed by staggered pairs
    const schedule: Array<{ delayMs: number; side: 'left' | 'right'; colourIndex: number }> = [
      { delayMs: 0, side: 'left', colourIndex: 0 },
      { delayMs: 40, side: 'right', colourIndex: 1 },
      { delayMs: 360, side: 'left', colourIndex: 2 },
      { delayMs: 520, side: 'right', colourIndex: 3 },
      { delayMs: 900, side: 'left', colourIndex: 4 },
      { delayMs: 1080, side: 'right', colourIndex: 5 },
      { delayMs: 1550, side: 'left', colourIndex: 1 },
      { delayMs: 1700, side: 'right', colourIndex: 0 },
      { delayMs: 2250, side: 'left', colourIndex: 3 },
      { delayMs: 2380, side: 'right', colourIndex: 2 },
    ];
    let nextScheduleIdx = 0;
    const startTime = performance.now();
    let lastTime = startTime;

    const tick = (now: number) => {
      const dtMs = Math.min(32, now - lastTime);
      const dtScale = dtMs / 16.67;
      const elapsedTotal = now - startTime;
      lastTime = now;

      while (
        nextScheduleIdx < schedule.length &&
        elapsedTotal >= schedule[nextScheduleIdx].delayMs
      ) {
        const item = schedule[nextScheduleIdx];
        spawnRocket(item.side, item.colourIndex);
        nextScheduleIdx++;
      }

      ctx.clearRect(0, 0, width, height);

      // Update & render rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.elapsedMs += dtMs;
        r.x += r.vx * dtScale;
        r.y += r.vy * dtScale;
        r.vy += 0.065 * dtScale;

        // Leave tiny rising trail ember
        if (Math.random() < 0.7) {
          sparks.push({
            x: r.x,
            y: r.y,
            prevX: r.x,
            prevY: r.y,
            vx: (Math.random() - 0.5) * 0.5,
            vy: 0.6 + Math.random() * 0.6,
            colour: '#FDE047',
            alpha: 0.85,
            decay: 0.06,
            size: 1.2,
            twinkle: false,
          });
        }

        ctx.save();
        ctx.fillStyle = r.colour;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (r.elapsedMs >= r.fuseMs || r.vy >= -0.6) {
          r.exploded = true;
          explodeRocket(r);
          rockets.splice(i, 1);
        }
      }

      // Update & render burst sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.prevX = s.x;
        s.prevY = s.y;
        s.x += s.vx * dtScale;
        s.y += s.vy * dtScale;
        s.vx *= Math.pow(0.965, dtScale);
        s.vy *= Math.pow(0.965, dtScale);
        s.vy += 0.065 * dtScale;
        s.alpha -= s.decay * dtScale;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = s.twinkle && s.alpha < 0.55 ? (Math.random() > 0.35 ? 1 : 0.25) : 1;
        const drawAlpha = Math.max(0, Math.min(1, s.alpha * flicker));

        ctx.save();
        ctx.globalAlpha = drawAlpha;
        ctx.strokeStyle = s.colour;
        ctx.lineWidth = s.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const hasMoreScheduled = nextScheduleIdx < schedule.length;
      if (hasMoreScheduled || rockets.length > 0 || sparks.length > 0) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        animFrameRef.current = null;
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      data-testid="timemachine-landing-fireworks"
      aria-hidden="true"
      style={{
        position: 'absolute',
        bottom: 0,
        left: `-${HORIZONTAL_MARGIN}px`,
        right: `-${HORIZONTAL_MARGIN}px`,
        height: `${SKY_HEIGHT}px`,
        width: `calc(100% + ${HORIZONTAL_MARGIN * 2}px)`,
        pointerEvents: 'none',
      }}
    />
  );
}

export default LandingPadFireworks;
