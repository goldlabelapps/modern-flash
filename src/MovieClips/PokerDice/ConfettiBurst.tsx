/**
 * ConfettiBurst.tsx
 *
 * High-performance HTML5 canvas confetti particle explosion.
 * Triggers on victory showdowns and knockout wins to deliver an authentic celebration.
 * Features 3D tumbling paper ribbons and geometric flecks with zero DOM overhead.
 */

import React, { useEffect, useRef } from 'react';

export interface ConfettiBurstProps {
  /** Whether the confetti explosion is currently active */
  active: boolean;
  /** Number of confetti particles to spawn (default 100) */
  count?: number;
  /** Duration in milliseconds before all particles fully fade out (default 3500) */
  durationMs?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  colour: string;
  rotationX: number;
  rotationY: number;
  rotationZ: number;
  vRotX: number;
  vRotY: number;
  vRotZ: number;
  opacity: number;
  shape: 'rect' | 'circle' | 'ribbon';
}

const FESTIVE_COLOURS = [
  '#FCFF20', // Flash Gold
  '#22C55E', // Emerald Victory
  '#38BDF8', // Sky Cyan
  '#EC4899', // Hot Pink
  '#F59E0B', // Amber Gold
  '#A855F7', // Royal Purple
  '#FFFFFF', // Crisp White
];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({
  active,
  count = 110,
  durationMs = 3600,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!active) {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high-DPI displays cleanly
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width || window.innerWidth;
    const height = rect.height || window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const startTime = performance.now();

    // Spawn burst particles from upper centre
    const particles: Particle[] = Array.from({ length: count }, () => {
      const angle = Math.PI * 0.15 + Math.random() * Math.PI * 0.7; // Upward spray cone
      const speed = 6 + Math.random() * 14;
      const shapeRoll = Math.random();
      const shape: Particle['shape'] =
        shapeRoll < 0.6 ? 'rect' : shapeRoll < 0.85 ? 'ribbon' : 'circle';

      return {
        x: width * 0.5 + (Math.random() - 0.5) * (width * 0.4),
        y: height * 0.25 + (Math.random() - 0.5) * 60,
        vx: (Math.random() - 0.5) * 12 + Math.cos(angle) * speed * 0.4,
        vy: -Math.sin(angle) * speed,
        w: shape === 'ribbon' ? 6 + Math.random() * 6 : 8 + Math.random() * 6,
        h: shape === 'ribbon' ? 14 + Math.random() * 12 : 8 + Math.random() * 6,
        colour: FESTIVE_COLOURS[Math.floor(Math.random() * FESTIVE_COLOURS.length)],
        rotationX: Math.random() * Math.PI * 2,
        rotationY: Math.random() * Math.PI * 2,
        rotationZ: Math.random() * Math.PI * 2,
        vRotX: (Math.random() - 0.5) * 0.2,
        vRotY: (Math.random() - 0.5) * 0.2,
        vRotZ: (Math.random() - 0.5) * 0.1,
        opacity: 1,
        shape,
      };
    });

    const render = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);

      ctx.clearRect(0, 0, width, height);

      let aliveCount = 0;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        // Physics integration
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32; // Gravity
        p.vx *= 0.985; // Air drag
        p.vy *= 0.99;

        // 3D rotations for realistic tumbling paper
        p.rotationX += p.vRotX;
        p.rotationY += p.vRotY;
        p.rotationZ += p.vRotZ;

        // Fade out gracefully towards the tail end of the duration
        if (progress > 0.65) {
          p.opacity = Math.max(0, 1 - (progress - 0.65) / 0.35);
        }

        if (p.y < height + 40 && p.opacity > 0.01) {
          aliveCount += 1;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotationZ);

          // Simulated 3D projection scaling by cosine of tilt
          const scaleX = Math.cos(p.rotationY);
          const scaleY = Math.cos(p.rotationX);
          ctx.scale(scaleX, scaleY);

          ctx.globalAlpha = p.opacity;
          ctx.fillStyle = p.colour;

          if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, p.w * 0.5, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
          }

          ctx.restore();
        }
      }

      if (aliveCount > 0 && progress < 1) {
        animFrameRef.current = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
        animFrameRef.current = null;
      }
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
  }, [active, count, durationMs]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 60,
      }}
    />
  );
};
