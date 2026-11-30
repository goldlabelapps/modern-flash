import type { TrajectoryPoint, HitResult, TankState } from './types';

export const STAGE_WIDTH = 1000;
export const STAGE_HEIGHT = 600;
export const GROUND_Y = 500;
export const WALL_X = 500;
export const WALL_TOP_Y = 320;
export const WALL_HALF_WIDTH = 10;
export const TANK_WIDTH = 70;
export const TANK_HEIGHT = 44;
export const TANK_HALF_WIDTH = TANK_WIDTH / 2;
export const SPLASH_RADIUS = 75;
export const DIRECT_HIT_RADIUS = 16;
export const GRAVITY = 680; // px/s^2
export const MAX_PULL_DISTANCE = 110;
export const VELOCITY_SCALE = 8.5; // converts pull distance to launch velocity

/**
 * Calculates launch velocity components from slingshot pull vector.
 * Pulling back in the opposite direction shoots forward (Angry Birds style).
 */
export function calculateLaunchVelocity(
  originX: number,
  originY: number,
  pullX: number,
  pullY: number,
): { vx: number; vy: number; power: number; angleRad: number } {
  const dx = originX - pullX;
  const dy = originY - pullY;
  const distance = Math.hypot(dx, dy);
  const clampedDist = Math.min(distance, MAX_PULL_DISTANCE);

  if (clampedDist < 5) {
    return { vx: 0, vy: 0, power: 0, angleRad: 0 };
  }

  const angleRad = Math.atan2(dy, dx);
  const power = Math.round((clampedDist / MAX_PULL_DISTANCE) * 100);
  const speed = clampedDist * VELOCITY_SCALE;

  const vx = Math.cos(angleRad) * speed;
  const vy = Math.sin(angleRad) * speed;

  return { vx, vy, power, angleRad };
}

/**
 * Predicts parabolic trajectory arc points for aim visualisation.
 */
export function calculateTrajectoryArc(
  startX: number,
  startY: number,
  vx: number,
  vy: number,
  maxPoints = 32,
  timeStep = 0.045,
): TrajectoryPoint[] {
  const points: TrajectoryPoint[] = [{ x: startX, y: startY }];
  let currX = startX;
  let currY = startY;
  let currVy = vy;

  for (let i = 0; i < maxPoints; i++) {
    currX += vx * timeStep;
    currVy += GRAVITY * timeStep;
    currY += currVy * timeStep;

    // Check boundary or ground collision
    if (currY >= GROUND_Y) {
      points.push({ x: currX, y: GROUND_Y });
      break;
    }

    // Check central wall collision
    if (
      currX >= WALL_X - WALL_HALF_WIDTH &&
      currX <= WALL_X + WALL_HALF_WIDTH &&
      currY >= WALL_TOP_Y
    ) {
      points.push({ x: currX, y: currY });
      break;
    }

    if (currX < 0 || currX > STAGE_WIDTH) {
      points.push({ x: currX, y: currY });
      break;
    }

    points.push({ x: currX, y: currY });
  }

  return points;
}

/**
 * Checks if a projectile collides with a tank bounding box (direct hit).
 */
export function checkDirectHit(
  projX: number,
  projY: number,
  tank: TankState,
): boolean {
  const left = tank.x - TANK_HALF_WIDTH;
  const right = tank.x + TANK_HALF_WIDTH;
  const top = GROUND_Y - TANK_HEIGHT;
  const bottom = GROUND_Y;

  return (
    projX >= left - DIRECT_HIT_RADIUS &&
    projX <= right + DIRECT_HIT_RADIUS &&
    projY >= top - DIRECT_HIT_RADIUS &&
    projY <= bottom + 5
  );
}

/**
 * Checks if explosion shockwave touches the target tank (splash hit).
 */
export function checkSplashHit(
  explosionX: number,
  explosionY: number,
  tank: TankState,
  splashRadius: number = SPLASH_RADIUS,
): boolean {
  // Closest point on tank box to explosion
  const closestX = Math.max(tank.x - TANK_HALF_WIDTH, Math.min(explosionX, tank.x + TANK_HALF_WIDTH));
  const closestY = Math.max(GROUND_Y - TANK_HEIGHT, Math.min(explosionY, GROUND_Y));

  const distSq = (explosionX - closestX) ** 2 + (explosionY - closestY) ** 2;
  return distSq <= splashRadius ** 2;
}

/**
 * Resolves impact when projectile hits ground or wall.
 */
export function evaluateImpact(
  x: number,
  y: number,
  isDirect: boolean,
  targetTank: TankState,
  isWallHit = false,
): HitResult {
  if (isDirect) {
    return {
      type: 'direct',
      targetPlayer: targetTank.id,
      pointsLost: 3,
      message: 'DIRECT HIT! 3 POINTS LOST! GAME OVER!',
    };
  }

  if (isWallHit) {
    // Check if explosion radius reached target
    const splash = checkSplashHit(x, y, targetTank, SPLASH_RADIUS);
    if (splash) {
      return {
        type: 'splash',
        targetPlayer: targetTank.id,
        pointsLost: 1,
        message: 'WALL EXPLOSION REACHED TARGET! -1 POINT',
      };
    }
    return {
      type: 'wall',
      pointsLost: 0,
      message: 'SHELL IMPACTED DEFENCE BARRIER',
    };
  }

  const splash = checkSplashHit(x, y, targetTank, SPLASH_RADIUS);
  if (splash) {
    return {
      type: 'splash',
      targetPlayer: targetTank.id,
      pointsLost: 1,
      message: 'SPLASH HIT! BLAST REACHED TANK! -1 POINT',
    };
  }

  return {
    type: 'miss',
    pointsLost: 0,
    message: 'MISSED TARGET // SHELL DETONATED IN CRATER',
  };
}
