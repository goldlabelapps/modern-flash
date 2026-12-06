import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { gsap } from 'gsap';
import {
  buildCornerBevelPaths,
  FACE_TARGET_ROTATIONS,
  getFrontMostFace,
  projectCube,
  shadeHexColor,
} from '../PokerDice/cubeEngine';
import type { CubeFaceId, Rotation3D } from '../PokerDice/types';
import { THREE_D_DICE_CARDS, type ThreeDDiceCardItem } from './characters';
import { prefersReducedMotion } from '../../themes/apple/sproing';
import type { ThreeDDiceMode } from './types';

const VIEWBOX_SIZE = 320;
const HALF_CUBE_SIZE = 74;
const CORNER_RATIO = 0.14;

const FACE_ORDER: readonly CubeFaceId[] = [
  'front',
  'right',
  'back',
  'left',
  'top',
  'bottom',
];

export const DIE_FACE_CARDS: Record<CubeFaceId, ThreeDDiceCardItem> = {
  front: THREE_D_DICE_CARDS[0],
  right: THREE_D_DICE_CARDS[1],
  back: THREE_D_DICE_CARDS[2],
  left: THREE_D_DICE_CARDS[3],
  top: THREE_D_DICE_CARDS[4],
  bottom: THREE_D_DICE_CARDS[5],
};

interface EngineState extends Rotation3D {
  scale: number;
  liftY: number;
}

export interface DieStageHandle {
  roll: () => void;
  getFrontCard: () => ThreeDDiceCardItem;
}

export interface DieStageProps {
  mode: ThreeDDiceMode;
  autoSpin: boolean;
  isRolling: boolean;
  speed?: number;
  size?: number | string;
  interactive?: boolean;
  decorative?: boolean;
  onDieClick?: () => void;
  onRollComplete?: (landedCard: ThreeDDiceCardItem, faceId: CubeFaceId) => void;
}

export const DieStage = forwardRef<DieStageHandle, DieStageProps>(
  (
    {
      mode,
      autoSpin,
      isRolling,
      speed = 1,
      size = 'min(340px, 72vw, 56dvh)',
      interactive = true,
      decorative = false,
      onDieClick,
      onRollComplete,
    },
    ref,
  ) => {
    const rawId = useId();
    const shadowId = `threeddice-shadow-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

    const engineRef = useRef<EngineState>({
      rx: -22,
      ry: 32,
      rz: 0,
      scale: 0.96,
      liftY: 0,
    });

    const [renderState, setRenderState] = useState<EngineState>({
      ...engineRef.current,
    });

    const rollTlRef = useRef<gsap.core.Timeline | null>(null);
    const dragRef = useRef<{
      active: boolean;
      pointerId: number | null;
      startX: number;
      startY: number;
      lastX: number;
      lastY: number;
      moved: boolean;
    }>({
      active: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      moved: false,
    });

    const driftRef = useRef({
      vx: 0.28,
      vy: 0.42,
      vz: 0.14,
      phase: Math.random() * Math.PI * 2,
    });

    const syncRender = useCallback(() => {
      setRenderState({ ...engineRef.current });
    }, []);

    // Slow randomised auto-spin when in 'die' state
    useEffect(() => {
      if (!autoSpin || isRolling || prefersReducedMotion()) {
        return;
      }

      const tick = (_time: number, deltaTime: number) => {
        if (dragRef.current.active) return;

        const dt = Math.min(deltaTime, 50) / 16.667;
        const drift = driftRef.current;
        drift.phase += 0.008 * dt * speed;

        // Gentle organic velocity wandering
        const vx = drift.vx + Math.sin(drift.phase * 1.1) * 0.14;
        const vy = drift.vy + Math.cos(drift.phase * 0.7) * 0.18;
        const vz = drift.vz + Math.sin(drift.phase * 0.5) * 0.08;

        engineRef.current.rx += vx * dt * speed;
        engineRef.current.ry += vy * dt * speed;
        engineRef.current.rz += vz * dt * speed;
        syncRender();
      };

      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
      };
    }, [autoSpin, isRolling, speed, syncRender]);

    // Roll to a random face and settle cleanly
    const executeRoll = useCallback(() => {
      rollTlRef.current?.kill();

      const targetFace =
        FACE_ORDER[Math.floor(Math.random() * FACE_ORDER.length)];
      const targetRot = FACE_TARGET_ROTATIONS[targetFace];
      const landedCard = DIE_FACE_CARDS[targetFace];

      if (prefersReducedMotion()) {
        engineRef.current.rx = targetRot.rx;
        engineRef.current.ry = targetRot.ry;
        engineRef.current.rz = targetRot.rz;
        engineRef.current.liftY = 0;
        engineRef.current.scale = 1;
        syncRender();
        onRollComplete?.(landedCard, targetFace);
        return;
      }

      const state = engineRef.current;
      const turnsX = (Math.floor(Math.random() * 2) + 2) * 360;
      const turnsY = (Math.floor(Math.random() * 2) + 2) * 360;
      const dirX = Math.random() > 0.5 ? 1 : -1;
      const dirY = Math.random() > 0.5 ? 1 : -1;

      const nearestAngle = (current: number, target: number, turns: number, dir: number) => {
        const mod = ((current % 360) + 360) % 360;
        const targetMod = ((target % 360) + 360) % 360;
        const delta = targetMod - mod;
        return current + delta + turns * dir;
      };

      const endRx = nearestAngle(state.rx, targetRot.rx, turnsX, dirX);
      const endRy = nearestAngle(state.ry, targetRot.ry, turnsY, dirY);
      const endRz = nearestAngle(state.rz, targetRot.rz, 360, dirX);

      const dur = 1.15 / Math.max(0.25, speed);

      const tl = gsap.timeline({
        onUpdate: syncRender,
        onComplete: () => {
          state.rx = targetRot.rx;
          state.ry = targetRot.ry;
          state.rz = targetRot.rz;
          state.liftY = 0;
          state.scale = 1;
          syncRender();
          onRollComplete?.(landedCard, targetFace);
        },
      });

      tl.to(
        state,
        {
          liftY: -28,
          scale: 1.08,
          duration: dur * 0.35,
          ease: 'power2.out',
        },
        0,
      )
        .to(
          state,
          {
            liftY: 0,
            scale: 1,
            duration: dur * 0.65,
            ease: 'bounce.out',
          },
          dur * 0.35,
        )
        .to(
          state,
          {
            rx: endRx,
            ry: endRy,
            rz: endRz,
            duration: dur,
            ease: 'power3.out',
          },
          0,
        );

      rollTlRef.current = tl;
    }, [onRollComplete, speed, syncRender]);

    useImperativeHandle(
      ref,
      () => ({
        roll: executeRoll,
        getFrontCard: () => DIE_FACE_CARDS[getFrontMostFace(engineRef.current)],
      }),
      [executeRoll],
    );

    useEffect(() => {
      return () => {
        rollTlRef.current?.kill();
      };
    }, []);

    const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
      dragRef.current = {
        active: true,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        moved: false,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    };

    const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
      if (!dragRef.current.active || dragRef.current.pointerId !== event.pointerId) {
        return;
      }

      const dx = event.clientX - dragRef.current.lastX;
      const dy = event.clientY - dragRef.current.lastY;
      const totalDist = Math.hypot(
        event.clientX - dragRef.current.startX,
        event.clientY - dragRef.current.startY,
      );

      if (totalDist > 6) {
        dragRef.current.moved = true;
      }

      dragRef.current.lastX = event.clientX;
      dragRef.current.lastY = event.clientY;

      if (dragRef.current.moved) {
        engineRef.current.ry -= dx * 0.65;
        engineRef.current.rx += dy * 0.65;
        syncRender();
      }
    };

    const handlePointerUp = (event: React.PointerEvent<SVGSVGElement>) => {
      if (!dragRef.current.active || dragRef.current.pointerId !== event.pointerId) {
        return;
      }

      const wasClick = !dragRef.current.moved;
      dragRef.current.active = false;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }

      if (wasClick) {
        onDieClick?.();
      }
    };

    const projectedFaces = useMemo(
      () =>
        projectCube({
          halfSize: HALF_CUBE_SIZE * renderState.scale,
          rotation: renderState,
          camera: {
            focalLength: 540,
            distance: 420,
            cx: VIEWBOX_SIZE / 2,
            cy: VIEWBOX_SIZE / 2 - 10,
          },
          offset: { x: 0, y: renderState.liftY, z: 0 },
          cornerRatio: CORNER_RATIO,
        }),
      [renderState],
    );

    const cornerBevels = useMemo(
      () => buildCornerBevelPaths(projectedFaces, CORNER_RATIO),
      [projectedFaces],
    );

    const frontFaceId = useMemo(() => getFrontMostFace(renderState), [renderState]);
    const frontCard = DIE_FACE_CARDS[frontFaceId];

    const shadowScale = Math.max(0.65, 1 + renderState.liftY / 110);
    const shadowOpacity = Math.max(
      0.16,
      (mode === 'dark' ? 0.55 : 0.28) + renderState.liftY / 160,
    );

    return (
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
        role={decorative ? undefined : 'img'}
        aria-hidden={decorative || undefined}
        aria-label={
          decorative
            ? undefined
            : `3D Die showing ${frontCard.title}. Click or press Enter to roll.`
        }
        onPointerDown={interactive ? handlePointerDown : undefined}
        onPointerMove={interactive ? handlePointerMove : undefined}
        onPointerUp={interactive ? handlePointerUp : undefined}
        onPointerCancel={interactive ? handlePointerUp : undefined}
        style={{
          width: size,
          height: size,
          touchAction: interactive ? 'none' : 'auto',
          cursor: interactive ? 'pointer' : 'inherit',
          pointerEvents: interactive ? 'auto' : 'none',
          overflow: 'visible',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          WebkitTapHighlightColor: 'transparent',
          WebkitTouchCallout: 'none',
          outline: 'none',
        }}
      >
        <defs>
          <radialGradient id={shadowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#020617" stopOpacity={shadowOpacity} />
            <stop offset="65%" stopColor="#020617" stopOpacity={shadowOpacity * 0.4} />
            <stop offset="100%" stopColor="#020617" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse
          cx={VIEWBOX_SIZE / 2}
          cy={VIEWBOX_SIZE - 34}
          rx={86 * shadowScale}
          ry={18 * shadowScale}
          fill={`url(#${shadowId})`}
        />

        {cornerBevels.length > 0 && (
          <g>
            {cornerBevels.map((patch) => {
              const bevelFill = shadeHexColor(
                '#FFFFFF',
                0.82 + patch.lightIntensity * 0.18,
              );

              return (
                <path
                  key={patch.key}
                  d={patch.path}
                  fill={bevelFill}
                  stroke={bevelFill}
                  strokeWidth={0.75}
                  strokeLinejoin="round"
                />
              );
            })}
          </g>
        )}

        <g>
          {projectedFaces.map((face) => {
            const card = DIE_FACE_CARDS[face.id];
            const shadedWhite = shadeHexColor(
              '#FFFFFF',
              0.85 + face.lightIntensity * 0.15,
            );

            return (
              <g key={face.id}>
                <path
                  d={face.roundedPath}
                  fill={shadedWhite}
                  stroke="rgba(15, 23, 42, 0.14)"
                  strokeWidth={1.25}
                  strokeLinejoin="round"
                />
                <g transform={face.svgMatrix}>
                  <image
                    href={card.image}
                    x={10}
                    y={10}
                    width={80}
                    height={80}
                    preserveAspectRatio="xMidYMid meet"
                  />
                </g>
              </g>
            );
          })}
        </g>
      </svg>
    );
  },
);

DieStage.displayName = 'DieStage';
