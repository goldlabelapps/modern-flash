import type { CSSProperties } from 'react';

export type PlayerId = 'p1' | 'p2';

export type TurnPhase = 'moving' | 'aiming' | 'firing' | 'resolving' | 'gameover';

export type GameMode = 'pvp' | 'vs-cpu';

export interface TankState {
  id: PlayerId;
  name: string;
  x: number;
  points: number; // 3 points max; 0 is defeated
  movesLeft: number; // max 2 lateral moves per turn
  isDriving: boolean;
  driveDirection: -1 | 1 | 0;
  barrelAngle: number; // In degrees
  recoil: number;
}

export interface SlingshotState {
  isAiming: boolean;
  originX: number;
  originY: number;
  pullX: number;
  pullY: number;
  power: number; // 0 to 100%
  angleRad: number;
}

export interface TrajectoryPoint {
  x: number;
  y: number;
}

export interface ProjectileState {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  trail: Array<{ x: number; y: number; age: number }>;
}

export interface ExplosionState {
  id: number;
  x: number;
  y: number;
  currentRadius: number;
  maxRadius: number;
  isDirectHit: boolean;
  particles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    colour: string;
    life: number;
  }>;
}

export interface HitResult {
  type: 'direct' | 'splash' | 'miss' | 'wall';
  targetPlayer?: PlayerId;
  pointsLost: number;
  message: string;
}

export interface BattletankProps {
  style?: CSSProperties;
  className?: string;
  autoPlay?: boolean;
  loop?: boolean;
  speed?: number;
  onComplete?: () => void;
  onHomeFocusChange?: (focused: boolean) => void;
}
