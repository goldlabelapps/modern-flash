import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { TimemachineVehicle } from './TimemachineVehicle';
import { Moonscape } from './Moonscape';
import { TimemachineControls, type ControlState } from './TimemachineControls';
import type { TimemachineTheme, TimemachineTone, TimemachineColors } from './types';

export interface TimemachineProps {
  title?: string;
  description?: string;
  className?: string;
  style?: CSSProperties;
  playAnimationInTest?: boolean;
  onControlChange?: (state: ControlState) => void;
  loop?: boolean;
  autoPlay?: boolean;
  speed?: number;
  onComplete?: () => void;
  children?: ReactNode;
  /**
   * Theme mode ('light' | 'dark') or custom color palette object.
   * When 'dark', automatically inverts vehicle colors for high contrast.
   */
  theme?: TimemachineTheme | TimemachineColors;
  /** Explicit mode shortcut ('light' | 'dark'). */
  mode?: TimemachineTheme;
  /** Custom color variables override or theme name. */
  colors?: TimemachineColors | TimemachineTheme;
  /** Semantic background flag: true when rendered on a dark background (produces a light vehicle). */
  onDark?: boolean;
  /** Semantic inversion flag: true to invert default black-on-white line art into white. */
  inverted?: boolean;
  /** Literal graphic ink tone: 'light' (white line art) or 'dark' (black line art). */
  tone?: TimemachineTone;
  /** Initial fuel capacity (0 - 100, default: 100). */
  initialFuel?: number;
  /** Enable interactive 3-button flight gameplay (default: true). */
  interactive?: boolean;
}

export type TimemachineFlashMovieProps = TimemachineProps;

// Physics Constants
const GRAVITY = 0.12;
const THRUST_ACCEL = -0.32;
const MAX_VY = 6.0;
const MIN_VY = -6.0;
const MAX_SIDE_VELOCITY = 5.0;
const MIN_SIDE_VELOCITY = -5.0;
const SIDE_ACCEL = 0.25;
const SIDE_DECAY = 0.95;
const FUEL_BURN_RATE = 0.22;
const SAFE_LANDING_MAX_VY = 1.8;
const SAFE_LANDING_MAX_VX = 1.2;

/**
 * Timemachine Movie & Lunar Lander Gameplay component.
 *
 * Architecture & Features:
 * - 3-Button Gameplay: Left, Right, Spacebar/Thrust.
 * - Horizontal Velocity: Clamped [-5, 5] with Option B inertial decay when unsteered.
 * - Parallax Camera: Soft screen boundary clamp; background scrolls seamlessly once the boundary is reached.
 * - Finite Fuel Tank: 100 units with progressive burn; unpowered ballistic descent upon exhaustion.
 * - Dual Input Autonomy: 100% playable via keyboard or on-screen touch buttons with bidirectional active sync.
 * - Scaled Vehicle: Proportioned sensibly (clamp 140px - 220px) to provide ample airspace and lunar terrain.
 */
export function Timemachine({
  className = '',
  style,
  playAnimationInTest = false,
  speed = 1,
  theme,
  mode,
  colors,
  onDark,
  inverted,
  tone,
  initialFuel = 100,
  interactive = true,
  onControlChange,
  children,
}: TimemachineProps) {
  const isLight =
    onDark === false ||
    inverted === false ||
    tone === 'dark' ||
    theme === 'light' ||
    mode === 'light' ||
    colors === 'light';
  const isDark = !isLight;

  const stageRef = useRef<HTMLDivElement | null>(null);

  // High-frequency physics state (avoids closure staleness in animation loop)
  const physicsRef = useRef({
    shipX: 0,
    shipY: 0,
    sideVelocity: 0,
    verticalVelocity: 0,
    worldScrollX: 0,
    fuel: initialFuel,
    status: 'flying' as 'flying' | 'landed' | 'crashed',
    controls: { left: false, right: false, thrust: false } as ControlState,
    stageWidth: 800,
    stageHeight: 600,
    initialized: false,
    lastImpactVy: 0,
    lastImpactVx: 0,
  });

  // UI state for reactive HUD & telemetry
  const [hudState, setHudState] = useState({
    sideVelocity: 0,
    verticalVelocity: 0,
    altitude: 100,
    fuel: initialFuel,
    status: 'flying' as 'flying' | 'landed' | 'crashed',
    worldScrollX: 0,
    isThrusting: false,
    isSteeringLeft: false,
    isSteeringRight: false,
    shipLeft: 50, // %
    shipTop: 35, // %
    rotation: 0,
  });

  const [controls, setControls] = useState<ControlState>({
    left: false,
    right: false,
    thrust: false,
  });

  const handleControlChange = useCallback(
    (nextControls: ControlState) => {
      physicsRef.current.controls = nextControls;
      setControls(nextControls);
      if (onControlChange) {
        onControlChange(nextControls);
      }
    },
    [onControlChange]
  );

  // Initialize stage measurements
  const resetGame = useCallback(() => {
    const stage = stageRef.current;
    const width = stage ? stage.clientWidth : 800;
    const height = stage ? stage.clientHeight : 600;

    physicsRef.current = {
      shipX: width * 0.5,
      shipY: height * 0.32,
      sideVelocity: 0,
      verticalVelocity: 0,
      worldScrollX: 0,
      fuel: initialFuel,
      status: 'flying',
      controls: { left: false, right: false, thrust: false },
      stageWidth: width,
      stageHeight: height,
      initialized: true,
      lastImpactVy: 0,
      lastImpactVx: 0,
    };

    setHudState({
      sideVelocity: 0,
      verticalVelocity: 0,
      altitude: Math.round(height * 0.58),
      fuel: initialFuel,
      status: 'flying',
      worldScrollX: 0,
      isThrusting: false,
      isSteeringLeft: false,
      isSteeringRight: false,
      shipLeft: 50,
      shipTop: 32,
      rotation: 0,
    });
  }, [initialFuel]);

  // Main 60 FPS physics loop
  useEffect(() => {
    if (!interactive) return;

    let animationFrameId: number;

    const tick = () => {
      const p = physicsRef.current;
      const stage = stageRef.current;

      if (stage) {
        p.stageWidth = stage.clientWidth || 800;
        p.stageHeight = stage.clientHeight || 600;
      }

      if (!p.initialized) {
        p.shipX = p.stageWidth * 0.5;
        p.shipY = p.stageHeight * 0.32;
        p.initialized = true;
      }

      if (p.status === 'flying') {
        const ctrl = p.controls;

        // 1. Horizontal Acceleration & Option B Velocity Decay
        if (ctrl.left) {
          p.sideVelocity = Math.max(MIN_SIDE_VELOCITY, p.sideVelocity - SIDE_ACCEL);
        } else if (ctrl.right) {
          p.sideVelocity = Math.min(MAX_SIDE_VELOCITY, p.sideVelocity + SIDE_ACCEL);
        } else {
          // Decay horizontal velocity over time
          p.sideVelocity *= SIDE_DECAY;
          if (Math.abs(p.sideVelocity) < 0.04) {
            p.sideVelocity = 0;
          }
        }

        // 2. Vertical Dynamics (Gravity & Finite Fuel Thrust)
        p.verticalVelocity += GRAVITY;

        const wantsThrust = ctrl.thrust || (ctrl.up ?? false);
        let thrusting = false;

        if (wantsThrust && p.fuel > 0) {
          p.verticalVelocity += THRUST_ACCEL;
          p.fuel = Math.max(0, p.fuel - FUEL_BURN_RATE);
          thrusting = true;
        }

        p.verticalVelocity = Math.max(MIN_VY, Math.min(MAX_VY, p.verticalVelocity));

        // 3. Horizontal Travel & Parallax Camera Boundary Tracking
        const leftBoundary = p.stageWidth * 0.32;
        const rightBoundary = p.stageWidth * 0.68;

        if (p.sideVelocity > 0) {
          if (p.shipX < rightBoundary) {
            p.shipX += p.sideVelocity;
          } else {
            p.shipX = rightBoundary;
            p.worldScrollX += p.sideVelocity;
          }
        } else if (p.sideVelocity < 0) {
          if (p.shipX > leftBoundary) {
            p.shipX += p.sideVelocity;
          } else {
            p.shipX = leftBoundary;
            p.worldScrollX += p.sideVelocity;
          }
        }

        // 4. Vertical Position & Landing / Crash Surface Gate
        const minY = 50; // Ceiling
        const groundY = Math.max(minY, p.stageHeight - 92); // Lunar surface baseline

        const nextY = p.shipY + p.verticalVelocity;

        if (nextY < minY) {
          p.shipY = minY;
          p.verticalVelocity = Math.max(0, p.verticalVelocity);
        } else if (nextY >= groundY) {
          p.shipY = groundY;
          p.lastImpactVy = p.verticalVelocity;
          p.lastImpactVx = p.sideVelocity;

          // Safe Landing Threshold Evaluation
          if (
            p.verticalVelocity <= SAFE_LANDING_MAX_VY &&
            Math.abs(p.sideVelocity) <= SAFE_LANDING_MAX_VX
          ) {
            p.status = 'landed';
          } else {
            p.status = 'crashed';
          }
          p.verticalVelocity = 0;
          p.sideVelocity = 0;
        } else {
          p.shipY = nextY;
        }

        // 5. Update UI HUD State
        const altitude = Math.max(0, Math.round(groundY - p.shipY));
        const rotation = (p.sideVelocity / MAX_SIDE_VELOCITY) * 12;
        const isSteeringLeft = Boolean(ctrl.left && p.status === 'flying');
        const isSteeringRight = Boolean(ctrl.right && p.status === 'flying');

        setHudState({
          sideVelocity: Math.round(p.sideVelocity * 10) / 10,
          verticalVelocity: Math.round(p.verticalVelocity * 10) / 10,
          altitude,
          fuel: Math.round(p.fuel),
          status: p.status,
          worldScrollX: p.worldScrollX,
          isThrusting: thrusting,
          isSteeringLeft,
          isSteeringRight,
          shipLeft: (p.shipX / p.stageWidth) * 100,
          shipTop: (p.shipY / p.stageHeight) * 100,
          rotation,
        });
      }

      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [interactive]);

  const fuelPercent = hudState.fuel;
  const isLowFuel = fuelPercent > 0 && fuelPercent < 20;

  return (
    <section
      data-testid="timemachine-flash-movie-section"
      aria-label="Timemachine on the Moon"
      className={className}
      style={{
        borderRadius: 0,
        backgroundColor: '#04070E',
        width: '100%',
        height: '100%',
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        userSelect: 'none',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        justifyContent: 'flex-start',
        ...style,
      }}
    >
      <div
        ref={stageRef}
        data-testid="timemachine-game-stage"
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          flex: 1,
          overflow: 'hidden',
        }}
      >
        {/* 1. Ground & Sky: Parallax Starfield and Seamless Moonscape */}
        <Moonscape
          timeSpeed={speed}
          playAnimationInTest={playAnimationInTest}
          scrollOffset={hudState.worldScrollX}
        />

        {/* 2. Top Telemetry Dashboard (Fuel, Velocity, Altitude) */}
        <header
          data-testid="timemachine-telemetry-hud"
          aria-label="Flight Telemetry"
          style={{
            position: 'absolute',
            top: '12px',
            left: '16px',
            right: '16px',
            zIndex: 30,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            pointerEvents: 'none',
          }}
        >
          {/* Fuel Tank Gauge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(4, 7, 14, 0.75)',
              backdropFilter: 'blur(4px)',
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1.5px solid rgba(255, 255, 255, 0.15)',
              color: '#FFFFFF',
            }}
          >
            <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em' }}>
              FUEL
            </span>
            <div
              style={{
                width: '84px',
                height: '10px',
                backgroundColor: '#1E293B',
                borderRadius: '3px',
                overflow: 'hidden',
                border: '1px solid rgba(255, 255, 255, 0.2)',
              }}
            >
              <div
                style={{
                  width: `${fuelPercent}%`,
                  height: '100%',
                  backgroundColor:
                    fuelPercent > 45
                      ? '#10B981'
                      : fuelPercent > 18
                      ? '#F59E0B'
                      : '#EF4444',
                  transition: 'width 0.1s linear, background-color 0.2s ease',
                }}
              />
            </div>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                color: isLowFuel ? '#F87171' : '#F1F5F9',
                minWidth: '32px',
              }}
            >
              {fuelPercent}%
            </span>
          </div>

          {/* Velocity & Altitude Stats */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backgroundColor: 'rgba(4, 7, 14, 0.75)',
              backdropFilter: 'blur(4px)',
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1.5px solid rgba(255, 255, 255, 0.15)',
              color: '#F1F5F9',
              fontSize: '11px',
              fontFamily: 'monospace',
              letterSpacing: '0.04em',
            }}
          >
            <div>
              <span style={{ opacity: 0.6 }}>H-SPD: </span>
              <strong
                style={{
                  color:
                    Math.abs(hudState.sideVelocity) > SAFE_LANDING_MAX_VX
                      ? '#FBBF24'
                      : '#34D399',
                }}
              >
                {hudState.sideVelocity > 0 ? `+${hudState.sideVelocity}` : hudState.sideVelocity}
              </strong>
            </div>
            <div>
              <span style={{ opacity: 0.6 }}>V-SPD: </span>
              <strong
                style={{
                  color:
                    hudState.verticalVelocity > SAFE_LANDING_MAX_VY
                      ? '#F87171'
                      : '#34D399',
                }}
              >
                {hudState.verticalVelocity > 0
                  ? `+${hudState.verticalVelocity}`
                  : hudState.verticalVelocity}
              </strong>
            </div>
            <div>
              <span style={{ opacity: 0.6 }}>ALT: </span>
              <strong>{hudState.altitude}m</strong>
            </div>
          </div>
        </header>

        {/* 3. Scaled Time Machine Vehicle (Sensible Proportion: clamp 140px - 220px) */}
        <div
          data-testid="timemachine-sprite"
          style={{
            position: 'absolute',
            zIndex: 20,
            left: `${hudState.shipLeft}%`,
            top: `${hudState.shipTop}%`,
            transform: `translate(-50%, -50%) rotate(${hudState.rotation}deg)`,
            width: 'clamp(140px, 18vw, 220px)',
            maxHeight: '26vh',
            aspectRatio: '380 / 340',
            pointerEvents: 'none',
            willChange: 'transform, left, top',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'transform 0.05s linear',
          }}
        >
          <svg
            viewBox="0 0 380 340"
            style={{
              width: '100%',
              height: '100%',
              overflow: 'visible',
              filter: isDark
                ? 'drop-shadow(0px 0px 8px rgba(255, 255, 255, 0.25)) drop-shadow(0px 8px 24px rgba(0, 0, 0, 0.75))'
                : 'drop-shadow(0px 0px 4px rgba(255, 255, 255, 0.45)) drop-shadow(0px 8px 24px rgba(0, 0, 0, 0.75))',
            }}
            aria-hidden="true"
            data-testid="timemachine-svg-stage"
          >
            <g transform="translate(-40, -12)">
              <TimemachineVehicle
                playAnimationInTest={playAnimationInTest}
                isThrusting={hudState.isThrusting}
                isSteeringLeft={hudState.isSteeringLeft}
                isSteeringRight={hudState.isSteeringRight}
                theme={theme}
                mode={mode}
                colors={colors}
                onDark={onDark}
                inverted={inverted}
                tone={tone}
              />
            </g>
          </svg>
        </div>

        {/* 4. Touchdown & Impact Overlay Banner */}
        {hudState.status !== 'flying' && (
          <div
            data-testid="timemachine-mission-status"
            style={{
              position: 'absolute',
              top: '40%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 40,
              backgroundColor: 'rgba(2, 6, 23, 0.92)',
              border: `2px solid ${
                hudState.status === 'landed' ? '#10B981' : '#EF4444'
              }`,
              borderRadius: '8px',
              padding: '20px 28px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
              color: '#FFFFFF',
              boxShadow: '0px 12px 36px rgba(0, 0, 0, 0.8)',
              textAlign: 'center',
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: '18px',
                fontWeight: 800,
                letterSpacing: '0.06em',
                color: hudState.status === 'landed' ? '#34D399' : '#F87171',
              }}
            >
              {hudState.status === 'landed'
                ? 'TOUCHDOWN CONFIRMED'
                : 'HULL BREACH // IMPACT'}
            </h2>
            <p style={{ margin: 0, fontSize: '13px', color: '#CBD5E1', maxWidth: '300px' }}>
              {hudState.status === 'landed'
                ? 'Safe landing on the lunar regolith. Modular time displacement sequence initiated.'
                : 'Descent speed exceeded safe threshold. The time capsule sustained critical structural failure.'}
            </p>
            <button
              type="button"
              onClick={resetGame}
              style={{
                marginTop: '6px',
                padding: '8px 20px',
                minHeight: '44px',
                borderRadius: '6px',
                border: '2px solid #2A2A2A',
                backgroundColor: hudState.status === 'landed' ? '#10B981' : '#EF4444',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                boxShadow: '2px 2px 0px 0px #2A2A2A',
              }}
            >
              {hudState.status === 'landed' ? 'RELAUNCH CAPSULE' : 'RETRY MISSION'}
            </button>
          </div>
        )}

        {/* 5. Minimalist 3-Button On-Screen Control Cluster (Left, Spacebar, Right in single row) */}
        {interactive && (
          <div
            style={{
              position: 'absolute',
              bottom: '16px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 35,
              pointerEvents: 'auto',
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'center',
              width: 'auto',
              maxWidth: 'calc(100% - 32px)',
            }}
          >
            <TimemachineControls
              controls={controls}
              onControlChange={handleControlChange}
              fuel={hudState.fuel}
              disabled={hudState.status !== 'flying'}
            />
          </div>
        )}

        {/* 6. Accessible SEO Layer */}
        {children && (
          <div
            data-testid="timemachine-seo-content"
            style={{
              position: 'absolute',
              width: 1,
              height: 1,
              padding: 0,
              margin: -1,
              overflow: 'hidden',
              clip: 'rect(0, 0, 0, 0)',
              whiteSpace: 'nowrap',
              borderWidth: 0,
            }}
          >
            {children}
          </div>
        )}
      </div>
    </section>
  );
}

export const TimemachineFlashMovie = Timemachine;
export default Timemachine;
