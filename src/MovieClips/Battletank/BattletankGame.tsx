import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  STAGE_WIDTH,
  STAGE_HEIGHT,
  GROUND_Y,
  WALL_X,
  WALL_TOP_Y,
  WALL_HALF_WIDTH,
  SPLASH_RADIUS,
  GRAVITY,
  calculateLaunchVelocity,
  calculateTrajectoryArc,
  checkDirectHit,
  checkSplashHit,
} from './ProjectilePhysics';
import { TankArtwork } from './TankArtwork';
import { BattlefieldStage } from './BattlefieldStage';
import { ConfettiBurst } from '../PokerDice/ConfettiBurst';
import { HomeBtn } from '../../components/HomeBtn';
import { playSound } from '../../Sound';
import type {
  PlayerId,
  TurnPhase,
  GameMode,
  TankState,
  SlingshotState,
  ProjectileState,
  ExplosionState,
  TrajectoryPoint,
} from './types';

interface BattletankGameProps {
  onHomeFocusChange?: (focused: boolean) => void;
  onComplete?: () => void;
}

export const BattletankGame: React.FC<BattletankGameProps> = ({
  onHomeFocusChange: _onHomeFocusChange,
  onComplete,
}) => {
  // Game mode: local 2-Player or single-player vs CPU
  const [gameMode, setGameMode] = useState<GameMode>('pvp');

  // Player tank states
  const [tanks, setTanks] = useState<Record<PlayerId, TankState>>({
    p1: {
      id: 'p1',
      name: 'Player 1',
      x: 200,
      points: 3,
      movesLeft: 2,
      isDriving: false,
      driveDirection: 0,
      barrelAngle: 38,
      recoil: 0,
    },
    p2: {
      id: 'p2',
      name: 'Player 2',
      x: 800,
      points: 3,
      movesLeft: 2,
      isDriving: false,
      driveDirection: 0,
      barrelAngle: 38,
      recoil: 0,
    },
  });

  const [activePlayer, setActivePlayer] = useState<PlayerId>('p1');
  const [turnPhase, setTurnPhase] = useState<TurnPhase>('moving');
  const [statusMessage, setStatusMessage] = useState<string>('PLAYER 1 // USE LATERAL MOVES OR TAKE AIM');
  const [winner, setWinner] = useState<PlayerId | null>(null);

  // Slingshot Pullback Aim State
  const [slingshot, setSlingshot] = useState<SlingshotState>({
    isAiming: false,
    originX: 200,
    originY: GROUND_Y - 32,
    pullX: 200,
    pullY: GROUND_Y - 32,
    power: 0,
    angleRad: 0,
  });

  // Projectile In-Flight State
  const [projectile, setProjectile] = useState<ProjectileState>({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    radius: 4.5,
    trail: [],
  });

  // Dynamic Explosions & Craters
  const [explosions, setExplosions] = useState<ExplosionState[]>([]);
  const [craters, setCraters] = useState<Array<{ x: number; y: number; radius: number }>>([]);
  const [damageFlashTank, setDamageFlashTank] = useState<PlayerId | null>(null);

  // SVG ref for coordinates mapping
  const svgRef = useRef<SVGSVGElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const cpuActionTimeoutRef = useRef<number | null>(null);

  // Active tank helper
  const activeTank = tanks[activePlayer];
  const targetTank = tanks[activePlayer === 'p1' ? 'p2' : 'p1'];

  // =========================================================================
  // Turn Initiation & Reset
  // =========================================================================
  const resetGame = useCallback(() => {
    setTanks({
      p1: {
        id: 'p1',
        name: 'Player 1',
        x: 200,
        points: 3,
        movesLeft: 2,
        isDriving: false,
        driveDirection: 0,
        barrelAngle: 38,
        recoil: 0,
      },
      p2: {
        id: 'p2',
        name: gameMode === 'vs-cpu' ? 'CPU Tank' : 'Player 2',
        x: 800,
        points: 3,
        movesLeft: 2,
        isDriving: false,
        driveDirection: 0,
        barrelAngle: 38,
        recoil: 0,
      },
    });
    setActivePlayer('p1');
    setTurnPhase('moving');
    setWinner(null);
    setProjectile({ active: false, x: 0, y: 0, vx: 0, vy: 0, radius: 4.5, trail: [] });
    setExplosions([]);
    setCraters([]);
    setStatusMessage('MATCH READY // PLAYER 1: 2 LATERAL MOVES');
    playSound('jingles/start');
  }, [gameMode]);

  // Handle Game Mode change
  const handleToggleMode = () => {
    const nextMode = gameMode === 'pvp' ? 'vs-cpu' : 'pvp';
    setGameMode(nextMode);
    setTanks((prev) => ({
      ...prev,
      p2: {
        ...prev.p2,
        name: nextMode === 'vs-cpu' ? 'CPU Tank' : 'Player 2',
      },
    }));
  };

  // =========================================================================
  // Movement Logic (Press and hold key/button, release to finish 1 move)
  // =========================================================================
  const startMove = useCallback(
    (direction: -1 | 1) => {
      if (turnPhase !== 'moving' || winner !== null) return;
      if (activeTank.movesLeft <= 0 || activeTank.isDriving) return;

      playSound('movement/rev-01', { volume: 0.4 });
      setTanks((prev) => ({
        ...prev,
        [activePlayer]: {
          ...prev[activePlayer],
          isDriving: true,
          driveDirection: direction,
        },
      }));
    },
    [turnPhase, winner, activeTank.movesLeft, activeTank.isDriving, activePlayer]
  );

  const stopMove = useCallback(() => {
    if (!activeTank.isDriving) return;

    setTanks((prev) => {
      const current = prev[activePlayer];
      const remainingMoves = Math.max(0, current.movesLeft - 1);

      return {
        ...prev,
        [activePlayer]: {
          ...current,
          isDriving: false,
          driveDirection: 0,
          movesLeft: remainingMoves,
        },
      };
    });

    // Check if player has exhausted their 2 moves
    if (activeTank.movesLeft - 1 <= 0) {
      setTurnPhase('aiming');
      setStatusMessage(`${activeTank.name.toUpperCase()} // MOVES COMPLETE: PULL BACK TO AIM & FIRE`);
    } else {
      setStatusMessage(`${activeTank.name.toUpperCase()} // 1 MOVE REMAINING OR PROCEED TO AIM`);
    }
  }, [activeTank.isDriving, activeTank.movesLeft, activeTank.name, activePlayer]);

  const proceedToAim = useCallback(() => {
    if (turnPhase === 'moving') {
      if (activeTank.isDriving) {
        stopMove();
      }
      setTurnPhase('aiming');
      setStatusMessage(`${activeTank.name.toUpperCase()} // PULL BACK CANNON TO AIM & FIRE`);
      playSound('movement/spring-01', { volume: 0.5 });
    }
  }, [turnPhase, activeTank.isDriving, activeTank.name, stopMove]);

  // Driving Animation Step (called on each frame while isDriving)
  useEffect(() => {
    if (!activeTank.isDriving) return;

    let frameId: number;
    const speed = 3.6;

    const driveStep = () => {
      setTanks((prev) => {
        const t = prev[activePlayer];
        if (!t.isDriving) return prev;

        let nextX = t.x + t.driveDirection * speed;

        // Bounded within player's sector (level ground divided by two down the middle)
        if (t.id === 'p1') {
          // Player 1 left half
          nextX = Math.max(70, Math.min(nextX, WALL_X - 65));
        } else {
          // Player 2 right half
          nextX = Math.max(WALL_X + 65, Math.min(nextX, STAGE_WIDTH - 70));
        }

        return {
          ...prev,
          [activePlayer]: {
            ...t,
            x: nextX,
          },
        };
      });

      frameId = requestAnimationFrame(driveStep);
    };

    frameId = requestAnimationFrame(driveStep);
    return () => cancelAnimationFrame(frameId);
  }, [activeTank.isDriving, activePlayer]);

  // =========================================================================
  // Keyboard Controls (A/D or Arrows for lateral moves, Space to aim/fire)
  // =========================================================================
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (winner !== null || projectile.active) return;

      // Disable keyboard control if CPU is active
      if (gameMode === 'vs-cpu' && activePlayer === 'p2') return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        if (!activeTank.isDriving && turnPhase === 'moving') {
          startMove(-1);
        }
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (!activeTank.isDriving && turnPhase === 'moving') {
          startMove(1);
        }
      } else if (e.key === ' ' || e.key === 'Enter') {
        if (turnPhase === 'moving') {
          proceedToAim();
        }
      } else if (e.key === 'r' || e.key === 'R') {
        resetGame();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (activeTank.isDriving) {
          stopMove();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [activeTank.isDriving, turnPhase, winner, projectile.active, gameMode, activePlayer, startMove, stopMove, proceedToAim, resetGame]);

  // =========================================================================
  // Slingshot Drag & Aim (Angry Birds pull-back mechanics)
  // =========================================================================
  const getStageCoordinates = (clientX: number, clientY: number) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = STAGE_WIDTH / rect.width;
    const scaleY = STAGE_HEIGHT / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (winner !== null || projectile.active) return;
    if (gameMode === 'vs-cpu' && activePlayer === 'p2') return;

    // Allow clicking anywhere to start aiming if in aiming phase, or automatically proceed to aim
    if (turnPhase === 'moving') {
      proceedToAim();
    }

    const { x, y } = getStageCoordinates(e.clientX, e.clientY);
    const originX = activeTank.x;
    const originY = GROUND_Y - 32;

    setSlingshot({
      isAiming: true,
      originX,
      originY,
      pullX: x,
      pullY: y,
      power: 0,
      angleRad: 0,
    });

    playSound('movement/spring-01', { volume: 0.35 });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!slingshot.isAiming) return;
    const { x, y } = getStageCoordinates(e.clientX, e.clientY);

    const { power, angleRad } = calculateLaunchVelocity(
      slingshot.originX,
      slingshot.originY,
      x,
      y
    );

    // Compute visual barrel elevation angle
    // Invert angle for display: 0 is horizontal, 90 is straight up
    const isP1 = activePlayer === 'p1';
    let degrees = (angleRad * 180) / Math.PI;
    if (!isP1) {
      degrees = 180 - degrees;
    }
    const clampedElevation = Math.max(10, Math.min(80, Math.round(-degrees)));

    setTanks((prev) => ({
      ...prev,
      [activePlayer]: {
        ...prev[activePlayer],
        barrelAngle: clampedElevation,
      },
    }));

    setSlingshot((prev) => ({
      ...prev,
      pullX: x,
      pullY: y,
      power,
      angleRad,
    }));
  };

  // Launch the shell on release!
  const fireShot = useCallback(
    (vx: number, vy: number, launchOriginX: number, launchOriginY: number) => {
      setTurnPhase('firing');
      setStatusMessage(`${activeTank.name.toUpperCase()} // SHELL FIRED!`);

      // Cannon recoil effect
      setTanks((prev) => ({
        ...prev,
        [activePlayer]: {
          ...prev[activePlayer],
          recoil: 8,
        },
      }));
      setTimeout(() => {
        setTanks((prev) => ({
          ...prev,
          [activePlayer]: {
            ...prev[activePlayer],
            recoil: 0,
          },
        }));
      }, 180);

      playSound('combat/gun-01');

      setProjectile({
        active: true,
        x: launchOriginX,
        y: launchOriginY,
        vx,
        vy,
        radius: 5,
        trail: [{ x: launchOriginX, y: launchOriginY, age: 0 }],
      });
    },
    [activePlayer, activeTank.name]
  );

  const handlePointerUp = () => {
    if (!slingshot.isAiming) return;

    const { vx, vy, power } = calculateLaunchVelocity(
      slingshot.originX,
      slingshot.originY,
      slingshot.pullX,
      slingshot.pullY
    );

    setSlingshot((prev) => ({ ...prev, isAiming: false }));

    // Require at least minimal pull (power > 5%)
    if (power >= 5) {
      fireShot(vx, vy, slingshot.originX, slingshot.originY);
    }
  };

  // =========================================================================
  // CPU Bot AI (For single-player exploration in Studio)
  // =========================================================================
  useEffect(() => {
    if (gameMode !== 'vs-cpu' || activePlayer !== 'p2' || winner !== null) return;
    if (turnPhase === 'firing' || projectile.active) return;

    // Clear any previous CPU timer
    if (cpuActionTimeoutRef.current) {
      clearTimeout(cpuActionTimeoutRef.current);
    }

    if (turnPhase === 'moving') {
      cpuActionTimeoutRef.current = window.setTimeout(() => {
        // CPU decides to make a tactical lateral move or stay
        const targetX = tanks.p1.x;
        const dist = tanks.p2.x - targetX;

        // If distance is far, move closer; if too close to barrier, pull back slightly
        if (dist > 520 && tanks.p2.movesLeft > 0) {
          startMove(-1); // Move left closer to target
          setTimeout(() => {
            stopMove();
            setTimeout(() => {
              proceedToAim();
            }, 600);
          }, 450);
        } else {
          proceedToAim();
        }
      }, 800);
    } else if (turnPhase === 'aiming') {
      cpuActionTimeoutRef.current = window.setTimeout(() => {
        // Calculate ballistic trajectory towards Player 1 with slight human-like jitter
        const originX = tanks.p2.x;
        const originY = GROUND_Y - 32;
        const targetX = tanks.p1.x;

        // Distance to target
        const dx = targetX - originX; // negative number since p1 is to the left
        // Angle elevation around 40-52 degrees with slight random variance
        const elevationDeg = 44 + (Math.random() * 8 - 4);

        // Desired horizontal range R = (v^2 * sin(2*theta)) / g
        // Solve for v: v = sqrt(|dx| * g / sin(2*theta))
        const sin2 = Math.sin((2 * elevationDeg * Math.PI) / 180);
        const requiredSpeed = Math.sqrt((Math.abs(dx) * GRAVITY) / Math.max(0.2, sin2)) * (0.96 + Math.random() * 0.08);

        const vx = -Math.cos((elevationDeg * Math.PI) / 180) * requiredSpeed;
        const vy = -Math.sin((elevationDeg * Math.PI) / 180) * requiredSpeed;

        fireShot(vx, vy, originX, originY);
      }, 1000);
    }

    return () => {
      if (cpuActionTimeoutRef.current) {
        clearTimeout(cpuActionTimeoutRef.current);
      }
    };
  }, [gameMode, activePlayer, turnPhase, winner, projectile.active, tanks.p1.x, tanks.p2.x, tanks.p2.movesLeft, startMove, stopMove, proceedToAim, fireShot]);

  // =========================================================================
  // Physics Simulation Loop (Projectile In-Flight & Explosion Particles)
  // =========================================================================
  useEffect(() => {
    if (!projectile.active) return;

    let lastTime = performance.now();

    const loop = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      setProjectile((prev) => {
        if (!prev.active) return prev;

        const nextX = prev.x + prev.vx * dt;
        const nextVy = prev.vy + GRAVITY * dt;
        const nextY = prev.y + nextVy * dt;

        // 1. Direct Hit Check on Opponent Tank during flight
        const isDirect = checkDirectHit(nextX, nextY, targetTank);
        if (isDirect) {
          handleHitResolved(nextX, nextY, true, false);
          return { ...prev, active: false };
        }

        // 2. Central Demarcation Barrier Collision
        if (
          nextX >= WALL_X - WALL_HALF_WIDTH &&
          nextX <= WALL_X + WALL_HALF_WIDTH &&
          nextY >= WALL_TOP_Y
        ) {
          handleHitResolved(nextX, nextY, false, true);
          return { ...prev, active: false };
        }

        // 3. Level Ground Impact Collision
        if (nextY >= GROUND_Y) {
          handleHitResolved(nextX, GROUND_Y, false, false);
          return { ...prev, active: false };
        }

        // 4. Off-Stage Boundary Exits
        if (nextX < -50 || nextX > STAGE_WIDTH + 50) {
          handleHitResolved(nextX, nextY, false, false, true);
          return { ...prev, active: false };
        }

        // Update trail particles
        const newTrail = [
          { x: nextX, y: nextY, age: 0 },
          ...prev.trail.slice(0, 14).map((pt) => ({ ...pt, age: pt.age + 1 })),
        ];

        return {
          ...prev,
          x: nextX,
          y: nextY,
          vy: nextVy,
          trail: newTrail,
        };
      });

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [projectile.active, targetTank]);

  // Handle impact detonation, damage evaluation and turn advancement
  const handleHitResolved = (
    hitX: number,
    hitY: number,
    isDirect: boolean,
    isWallHit: boolean,
    isOffscreen = false
  ) => {
    // Spawn Explosion State
    if (!isOffscreen) {
      const maxRad = isDirect ? 95 : isWallHit ? 65 : SPLASH_RADIUS;
      const explosionId = Date.now();

      // Generate spark particles
      const particles = Array.from({ length: isDirect ? 32 : 18 }).map(() => {
        const pAngle = Math.random() * Math.PI * 2;
        const pSpeed = 60 + Math.random() * 180;
        return {
          x: hitX,
          y: hitY,
          vx: Math.cos(pAngle) * pSpeed,
          vy: Math.sin(pAngle) * pSpeed - 40,
          size: 3 + Math.random() * 5,
          colour: ['#ef4444', '#f97316', '#facc15', '#ffffff'][Math.floor(Math.random() * 4)],
          life: 1,
        };
      });

      setExplosions((prev) => [
        ...prev,
        {
          id: explosionId,
          x: hitX,
          y: hitY,
          currentRadius: 10,
          maxRadius: maxRad,
          isDirectHit: isDirect,
          particles,
        },
      ]);

      // Add ground crater
      if (hitY >= GROUND_Y - 5) {
        setCraters((prev) => [...prev.slice(-8), { x: hitX, y: GROUND_Y, radius: isDirect ? 28 : 20 }]);
      }
    }

    // Evaluate points lost
    let pointsLost = 0;
    let message = '';

    if (isDirect) {
      pointsLost = 3;
      message = 'DIRECT HIT! 3 POINTS LOST! GAME OVER!';
      playSound('explosions/large-01');
      setDamageFlashTank(targetTank.id);
    } else if (isWallHit) {
      const splash = checkSplashHit(hitX, hitY, targetTank, SPLASH_RADIUS);
      if (splash) {
        pointsLost = 1;
        message = 'WALL DETONATION REACHED TARGET! -1 POINT';
        playSound('explosions/bomb-01');
        setDamageFlashTank(targetTank.id);
      } else {
        message = 'SHELL DETONATED AGAINST DEFENCE BARRIER';
        playSound('explosions/arcade-01');
      }
    } else if (!isOffscreen) {
      const splash = checkSplashHit(hitX, hitY, targetTank, SPLASH_RADIUS);
      if (splash) {
        pointsLost = 1;
        message = 'SPLASH HIT! BLAST DAMAGE TOUCHED TANK! -1 POINT';
        playSound('explosions/bomb-01');
        setDamageFlashTank(targetTank.id);
      } else {
        message = 'MISSED TARGET // NO BLAST DAMAGE';
        playSound('explosions/small-01');
      }
    } else {
      message = 'SHELL FLEW OUT OF BOUNDS';
      playSound('explosions/small-01');
    }

    setStatusMessage(message);

    // Apply points damage to target tank
    setTanks((prev) => {
      const currentTarget = prev[targetTank.id];
      const newPoints = Math.max(0, currentTarget.points - pointsLost);

      return {
        ...prev,
        [targetTank.id]: {
          ...currentTarget,
          points: newPoints,
        },
      };
    });

    // Determine Victory or Advance Turn
    const remainingPoints = targetTank.points - pointsLost;

    if (remainingPoints <= 0) {
      // Victory for active shooter!
      setTurnPhase('gameover');
      setWinner(activePlayer);
      setStatusMessage(`VICTORY! ${activeTank.name.toUpperCase()} HAS DESTROYED THE OPPONENT!`);
      playSound('jingles/win');
      if (onComplete) onComplete();
    } else {
      // Advance to next player after brief dramatic delay
      setTurnPhase('resolving');
      setTimeout(() => {
        setDamageFlashTank(null);
        const nextPlayer: PlayerId = activePlayer === 'p1' ? 'p2' : 'p1';
        setActivePlayer(nextPlayer);
        setTanks((prev) => ({
          ...prev,
          [nextPlayer]: {
            ...prev[nextPlayer],
            movesLeft: 2,
          },
        }));
        setTurnPhase('moving');
        setStatusMessage(`${tanks[nextPlayer].name.toUpperCase()}'S TURN // 2 LATERAL MOVES AVAILABLE`);
      }, 1600);
    }
  };

  // Explosions animation step
  useEffect(() => {
    if (explosions.length === 0) return;

    const interval = setInterval(() => {
      setExplosions((prev) =>
        prev
          .map((exp) => {
            const nextRadius = exp.currentRadius + (exp.maxRadius - exp.currentRadius) * 0.28;
            const updatedParticles = exp.particles
              .map((p) => ({
                ...p,
                x: p.x + p.vx * 0.03,
                y: p.y + p.vy * 0.03 + 1.2,
                life: p.life - 0.05,
              }))
              .filter((p) => p.life > 0);

            return {
              ...exp,
              currentRadius: nextRadius,
              particles: updatedParticles,
            };
          })
          .filter((exp) => exp.particles.length > 0 || exp.currentRadius < exp.maxRadius - 2)
      );
    }, 30);

    return () => clearInterval(interval);
  }, [explosions.length]);

  // Trajectory preview calculation
  let trajectoryArc: TrajectoryPoint[] = [];
  if (slingshot.isAiming && slingshot.power >= 5) {
    const { vx, vy } = calculateLaunchVelocity(
      slingshot.originX,
      slingshot.originY,
      slingshot.pullX,
      slingshot.pullY
    );
    trajectoryArc = calculateTrajectoryArc(slingshot.originX, slingshot.originY, vx, vy);
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: '#030712',
        userSelect: 'none',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* ============================================================ */}
      {/* Top HUD: Status Bar, Health Pips, Turn Banner, Mode Selector */}
      {/* ============================================================ */}
      <header
        style={{
          position: 'absolute',
          top: 10,
          left: 12,
          right: 12,
          zIndex: 30,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
          pointerEvents: 'none',
        }}
      >
        {/* Player 1 Stats Box with HomeBtn */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, pointerEvents: 'auto' }}>
          <HomeBtn
            size="sm"
            onClick={() => {
              if (onComplete) onComplete();
              else if (typeof window !== 'undefined') window.location.pathname = '/examples';
            }}
          />
          <div
            style={{
              background: activePlayer === 'p1' ? 'rgba(2, 132, 199, 0.25)' : 'rgba(15, 23, 42, 0.85)',
              border: activePlayer === 'p1' ? '2px solid #38bdf8' : '1px solid #1e293b',
              boxShadow: activePlayer === 'p1' ? '0 0 12px rgba(56, 189, 248, 0.4)' : 'none',
              borderRadius: 6,
              padding: '8px 14px',
              color: '#f8fafc',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 13, fontWeight: 800, color: '#38bdf8' }}>
                PLAYER 1 (LEFT)
              </span>
              <span style={{ fontSize: 10, fontFamily: 'monospace', color: '#94a3b8' }}>
                MOVES: {tanks.p1.movesLeft}/2
              </span>
            </div>
            {/* 3 Points Badges */}
            <div style={{ display: 'flex', gap: 5 }}>
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  style={{
                    width: 14,
                    height: 18,
                    borderRadius: 3,
                    background: idx < tanks.p1.points ? '#38bdf8' : '#334155',
                    border: '1px solid #0f172a',
                    boxShadow: idx < tanks.p1.points ? '0 0 6px #38bdf8' : 'none',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Central Tactical Banner */}
        <div
          style={{
            background: '#0f172a',
            border: '2px solid #2A2A2A',
            boxShadow: '3px 3px 0px 0px #2A2A2A',
            borderRadius: 6,
            padding: '6px 18px',
            textAlign: 'center',
            minWidth: 260,
          }}
        >
          <div
            style={{
              fontSize: 10,
              fontFamily: 'monospace',
              letterSpacing: '0.12em',
              color: '#38bdf8',
              fontWeight: 800,
            }}
          >
            BATTLETANK // COMBAT ENGAGEMENT
          </div>
          <div
            style={{
              fontSize: 12,
              fontWeight: 800,
              color: winner ? '#4ade80' : damageFlashTank ? '#f87171' : '#ffffff',
              letterSpacing: '0.04em',
              marginTop: 2,
            }}
          >
            {statusMessage}
          </div>
        </div>

        {/* Player 2 Stats Box */}
        <div
          style={{
            pointerEvents: 'auto',
            background: activePlayer === 'p2' ? 'rgba(220, 38, 38, 0.25)' : 'rgba(15, 23, 42, 0.85)',
            border: activePlayer === 'p2' ? '2px solid #f87171' : '1px solid #1e293b',
            boxShadow: activePlayer === 'p2' ? '0 0 12px rgba(248, 113, 113, 0.4)' : 'none',
            borderRadius: 6,
            padding: '8px 14px',
            color: '#f8fafc',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          {/* 3 Points Badges */}
          <div style={{ display: 'flex', gap: 5 }}>
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                style={{
                  width: 14,
                  height: 18,
                  borderRadius: 3,
                  background: idx < tanks.p2.points ? '#f87171' : '#334155',
                  border: '1px solid #0f172a',
                  boxShadow: idx < tanks.p2.points ? '0 0 6px #f87171' : 'none',
                }}
              />
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'right' }}>
            <span style={{ fontSize: 13, fontWeight: 800, color: '#f87171' }}>
              {tanks.p2.name.toUpperCase()} (RIGHT)
            </span>
            <span style={{ fontSize: 10, fontFamily: 'monospace', color: '#94a3b8' }}>
              MOVES: {tanks.p2.movesLeft}/2
            </span>
          </div>
        </div>
      </header>

      {/* ============================================================ */}
      {/* SVG Combat Stage Canvas: Level Ground, Tanks, Trajectory, Shell */}
      {/* ============================================================ */}
      <main
        style={{
          flex: 1,
          width: '100%',
          height: '100%',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          touchAction: 'none',
        }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`}
          preserveAspectRatio="xMidYMid meet"
          style={{
            width: '100%',
            height: '100%',
            maxHeight: '100vh',
            display: 'block',
            cursor: slingshot.isAiming ? 'crosshair' : 'default',
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {/* Battlefield Background & Central Demarcation Barrier */}
          <BattlefieldStage craters={craters} />

          {/* Tanks Artwork */}
          <TankArtwork
            tank={tanks.p1}
            isActive={activePlayer === 'p1'}
            isAiming={activePlayer === 'p1' && slingshot.isAiming}
            damageFlash={damageFlashTank === 'p1'}
          />
          <TankArtwork
            tank={tanks.p2}
            isActive={activePlayer === 'p2'}
            isAiming={activePlayer === 'p2' && slingshot.isAiming}
            damageFlash={damageFlashTank === 'p2'}
          />

          {/* Slingshot Pullback Band & Dotted Trajectory Prediction */}
          {slingshot.isAiming && (
            <g id="slingshot-assembly">
              {/* Elastic Pullback Rubber Band */}
              <line
                x1={slingshot.originX}
                y1={slingshot.originY}
                x2={slingshot.pullX}
                y2={slingshot.pullY}
                stroke={activePlayer === 'p1' ? '#38bdf8' : '#f87171'}
                strokeWidth="3.5"
                strokeDasharray="6 3"
              />
              <circle
                cx={slingshot.pullX}
                cy={slingshot.pullY}
                r="7"
                fill="#ffffff"
                stroke={activePlayer === 'p1' ? '#0284c7' : '#dc2626'}
                strokeWidth="2.5"
              />

              {/* Angle & Power Meter Readout */}
              <g transform={`translate(${slingshot.pullX}, ${slingshot.pullY - 18})`}>
                <rect
                  x="-32"
                  y="-12"
                  width="64"
                  height="16"
                  rx="3"
                  fill="#0f172a"
                  stroke="#38bdf8"
                  strokeWidth="1"
                  opacity="0.9"
                />
                <text
                  x="0"
                  y="0"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="9"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  PWR {slingshot.power}%
                </text>
              </g>

              {/* Dotted Physics Prediction Arc */}
              {trajectoryArc.map((pt, idx) => (
                <circle
                  key={`arc-${idx}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={Math.max(1.5, 4.5 - idx * 0.1)}
                  fill={activePlayer === 'p1' ? '#38bdf8' : '#f87171'}
                  opacity={Math.max(0.2, 0.9 - idx * 0.025)}
                />
              ))}
            </g>
          )}

          {/* Shell Projectile with Smoke Trail */}
          {projectile.active && (
            <g id="projectile-assembly">
              {/* Particle Trail */}
              {projectile.trail.map((t, idx) => (
                <circle
                  key={`trail-${idx}`}
                  cx={t.x}
                  cy={t.y}
                  r={Math.max(1, 4 - t.age * 0.3)}
                  fill={t.age < 3 ? '#facc15' : '#94a3b8'}
                  opacity={Math.max(0, 0.8 - t.age * 0.06)}
                />
              ))}

              {/* Glowing High-Explosive Shell */}
              <circle
                cx={projectile.x}
                cy={projectile.y}
                r={projectile.radius}
                fill="#ffffff"
                stroke="#f97316"
                strokeWidth="2"
                style={{ filter: 'drop-shadow(0 0 6px #facc15)' }}
              />
            </g>
          )}

          {/* Explosions & Particle Sparks */}
          {explosions.map((exp) => (
            <g key={exp.id} transform={`translate(${exp.x}, ${exp.y})`}>
              {/* Expanding Fiery Blast Shockwave */}
              <circle
                r={exp.currentRadius}
                fill={exp.isDirectHit ? 'rgba(239, 68, 68, 0.4)' : 'rgba(249, 115, 22, 0.3)'}
                stroke={exp.isDirectHit ? '#ef4444' : '#facc15'}
                strokeWidth="3"
                opacity={Math.max(0, 1 - exp.currentRadius / exp.maxRadius)}
              />
              <circle
                r={exp.currentRadius * 0.65}
                fill="rgba(250, 204, 21, 0.5)"
                opacity={Math.max(0, 1 - exp.currentRadius / exp.maxRadius)}
              />

              {/* Flying Sparks */}
              {exp.particles.map((p, i) => (
                <circle
                  key={i}
                  cx={p.x - exp.x}
                  cy={p.y - exp.y}
                  r={p.size * p.life}
                  fill={p.colour}
                  opacity={p.life}
                />
              ))}
            </g>
          ))}
        </svg>

        {/* Confetti Explosion Burst on Match Victory */}
        <ConfettiBurst active={winner !== null} count={140} durationMs={4500} />

        {/* Victory Overlay Modal */}
        {winner !== null && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 50,
              background: '#0d1527',
              border: '2px solid #2A2A2A',
              boxShadow: '6px 6px 0px 0px #2A2A2A',
              borderRadius: 8,
              padding: '24px 32px',
              textAlign: 'center',
              color: '#ffffff',
              maxWidth: 420,
            }}
          >
            <div style={{ fontSize: 24, fontWeight: 800, color: winner === 'p1' ? '#38bdf8' : '#f87171', marginBottom: 6 }}>
              {winner === 'p1' ? 'PLAYER 1 TRIUMPHS' : `${tanks.p2.name.toUpperCase()} TRIUMPHS`}
            </div>
            <p style={{ fontSize: 14, color: '#cbd5e1', margin: '0 0 18px 0', lineHeight: 1.5 }}>
              Opponent destroyed. All 3 defensive combat points depleted.
            </p>
            <button
              onClick={resetGame}
              style={{
                background: '#15868F',
                color: '#ffffff',
                border: '2px solid #2A2A2A',
                boxShadow: '3px 3px 0px 0px #2A2A2A',
                padding: '12px 24px',
                fontSize: 14,
                fontWeight: 800,
                borderRadius: 6,
                cursor: 'pointer',
                minHeight: 44,
              }}
              className="active:scale-95"
            >
              PLAY AGAIN
            </button>
          </div>
        )}
      </main>

      {/* ============================================================ */}
      {/* Bottom Tactical Controls: Lateral Move Buttons, Aim & Mode   */}
      {/* ============================================================ */}
      <footer
        style={{
          position: 'absolute',
          bottom: 12,
          left: 12,
          right: 12,
          zIndex: 30,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        {/* Mode Selector & Reset */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={handleToggleMode}
            style={{
              background: '#0f172a',
              color: '#38bdf8',
              border: '2px solid #2A2A2A',
              boxShadow: '2px 2px 0px 0px #2A2A2A',
              padding: '8px 14px',
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              minHeight: 44,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            MODE: {gameMode === 'pvp' ? '2-PLAYER (PASS & PLAY)' : '1-PLAYER (VS CPU)'}
          </button>

          <button
            onClick={resetGame}
            style={{
              background: '#0f172a',
              color: '#94a3b8',
              border: '2px solid #2A2A2A',
              boxShadow: '2px 2px 0px 0px #2A2A2A',
              padding: '8px 14px',
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              minHeight: 44,
            }}
          >
            ↺ RESTART MATCH
          </button>
        </div>

        {/* Active Player Lateral Movement Actions */}
        {turnPhase === 'moving' && !(gameMode === 'vs-cpu' && activePlayer === 'p2') && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              onPointerDown={() => startMove(-1)}
              onPointerUp={stopMove}
              onPointerLeave={stopMove}
              disabled={activeTank.movesLeft <= 0}
              style={{
                background: '#15868F',
                color: '#ffffff',
                border: '2px solid #2A2A2A',
                boxShadow: '3px 3px 0px 0px #2A2A2A',
                padding: '8px 16px',
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 800,
                cursor: activeTank.movesLeft > 0 ? 'pointer' : 'not-allowed',
                minHeight: 44,
                opacity: activeTank.movesLeft > 0 ? 1 : 0.4,
              }}
              className="active:scale-95"
            >
              ◀ MOVE LEFT (HOLD)
            </button>

            <button
              onPointerDown={() => startMove(1)}
              onPointerUp={stopMove}
              onPointerLeave={stopMove}
              disabled={activeTank.movesLeft <= 0}
              style={{
                background: '#15868F',
                color: '#ffffff',
                border: '2px solid #2A2A2A',
                boxShadow: '3px 3px 0px 0px #2A2A2A',
                padding: '8px 16px',
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 800,
                cursor: activeTank.movesLeft > 0 ? 'pointer' : 'not-allowed',
                minHeight: 44,
                opacity: activeTank.movesLeft > 0 ? 1 : 0.4,
              }}
              className="active:scale-95"
            >
              MOVE RIGHT ▶ (HOLD)
            </button>

            <button
              onClick={proceedToAim}
              style={{
                background: '#0284c7',
                color: '#ffffff',
                border: '2px solid #2A2A2A',
                boxShadow: '3px 3px 0px 0px #2A2A2A',
                padding: '8px 16px',
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 800,
                cursor: 'pointer',
                minHeight: 44,
              }}
              className="active:scale-95"
            >
              TAKE AIM 🎯
            </button>
          </div>
        )}

        {/* Aim & Fire Instruction Callout */}
        {turnPhase === 'aiming' && !(gameMode === 'vs-cpu' && activePlayer === 'p2') && (
          <div
            style={{
              background: '#0f172a',
              color: '#38bdf8',
              border: '2px solid #38bdf8',
              boxShadow: '0 0 10px rgba(56, 189, 248, 0.4)',
              padding: '8px 16px',
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 800,
              minHeight: 44,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <span>🎯</span>
            <span>PULL BACK TANK TO AIM // RELEASE TO FIRE OVER BARRIER</span>
          </div>
        )}
      </footer>
    </div>
  );
};
