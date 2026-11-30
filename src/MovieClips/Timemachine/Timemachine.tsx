import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';
import { TimemachineVehicle } from './TimemachineVehicle';
import { Moonscape } from './Moonscape';
import { ComedySignpost } from './ComedySignpost';
import { LandingPad } from './LandingPad';
import { ConfettiBurst } from '../PokerDice/ConfettiBurst';
import { TimemachineControls, type ControlState } from './TimemachineControls';
import { playSound, preloadSound, type ActiveSoundInstance } from '../../Sound';
import { gsap } from 'gsap';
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
  /** Display comedy guide signposts (default: true). */
  showSignpost?: boolean;
  /** Text on initial comedy guide signpost (default: "Fly this way"). */
  signpostText?: string;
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
const HORIZONTAL_FUEL_BURN_RATE = 0.08;
const SAFE_LANDING_MAX_VY = 5.0; // Highly forgiving vertical touchdown threshold (up to 5.0 m/s)
const SAFE_LANDING_MAX_VX = 4.2; // Highly forgiving lateral drift tolerance (up to 4.2 m/s)

/**
 * Computes the landing Y coordinate for the Timemachine vehicle centre,
 * ensuring the landing skids touch down with pixel precision on the lunar terrain ridge.
 */
export function getLunarSurfaceGroundY(stageWidth: number, stageHeight: number): number {
  const minY = 50;
  // Terrain height matches Moonscape: clamp(65px, 14vh, 130px)
  const terrainHeight = Math.min(130, Math.max(65, stageHeight * 0.14));
  // Ridge crest is at Y=32 in 120-tall SVG, with undulations dipping down to Y=48-50.
  const lunarRidgeFromBottom = terrainHeight * 0.56;
  // Scaled vehicle dimensions: clamp(240px, 31vw, 420px) with 566/362 aspect ratio
  const shipWidth = Math.min(420, Math.max(240, stageWidth * 0.31));
  const shipHeight = shipWidth * (362 / 566);
  // Distance from vehicle box centre (Y=181) to landing skid contact (Y=242.4) is (242.4 - 181)/362 = 0.1696
  const shipSkidOffset = shipHeight * 0.1696;
  // Elevated ground baseline by 15px per commander directive
  return Math.max(minY, stageHeight - lunarRidgeFromBottom - shipSkidOffset - 15);
}

function CrashDustCloud({
  cloudRef,
  leftRef,
  rightRef,
  isDark,
}: {
  cloudRef: RefObject<HTMLDivElement | null>;
  leftRef: RefObject<SVGGElement | null>;
  rightRef: RefObject<SVGGElement | null>;
  isDark: boolean;
}) {
  const dustColor = isDark ? '#94A3B8' : '#CBD5E1';
  const dustHighlight = isDark ? '#CBD5E1' : '#F1F5F9';

  return (
    <div
      ref={cloudRef}
      data-testid="crash-dust-cloud"
      style={{
        position: 'absolute',
        bottom: '2%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '130%',
        height: '60px',
        pointerEvents: 'none',
        opacity: 0,
        zIndex: 18,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg
        viewBox="0 0 400 60"
        style={{ width: '100%', height: '100%', overflow: 'visible' }}
        aria-hidden="true"
      >
        <g ref={leftRef} id="dust-left">
          <ellipse cx="160" cy="45" rx="36" ry="14" fill={dustColor} opacity="0.65" />
          <ellipse cx="130" cy="40" rx="28" ry="12" fill={dustHighlight} opacity="0.55" />
          <ellipse cx="105" cy="46" rx="20" ry="9" fill={dustColor} opacity="0.45" />
          <circle cx="145" cy="32" r="14" fill={dustHighlight} opacity="0.4" />
          <circle cx="120" cy="30" r="10" fill={dustColor} opacity="0.35" />
        </g>
        <g ref={rightRef} id="dust-right">
          <ellipse cx="240" cy="45" rx="36" ry="14" fill={dustColor} opacity="0.65" />
          <ellipse cx="270" cy="40" rx="28" ry="12" fill={dustHighlight} opacity="0.55" />
          <ellipse cx="295" cy="46" rx="20" ry="9" fill={dustColor} opacity="0.45" />
          <circle cx="255" cy="32" r="14" fill={dustHighlight} opacity="0.4" />
          <circle cx="280" cy="30" r="10" fill={dustColor} opacity="0.35" />
        </g>
      </svg>
    </div>
  );
}

function WarningIcon({
  size = 20,
  color = '#F87171',
  style,
}: {
  size?: number;
  color?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        flexShrink: 0,
        display: 'inline-block',
        ...style,
      }}
    >
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

/**
 * Timemachine Movie & Lunar Lander Gameplay component.
 *
 * Architecture & Features:
 * - 3-Button Gameplay: Left, Right, Spacebar/Thrust.
 * - Horizontal Velocity: Clamped [-5, 5] with Option B inertial decay when unsteered.
 * - Parallax Camera: Seamless horizontal camera scrolling across multi-screen mission space.
 * - Guided Waypoints: First signpost ("Fly this way") on Screen 1; second signpost ("Keep flying") on Screen 2.
 * - Mission Objective: Spaceport Landing Pad anchored half-way through Screen 3 (at 2.5x stage width).
 * - Finite Fuel Tank: 100 units with progressive burn; unpowered ballistic descent upon exhaustion.
 * - Touchdown Evaluation: Controlled soft touchdown onto Pad 01 before fuel depletion triggers victory celebration!
 * - Celebratory Showdown: Exploding confetti burst and "YOU WIN!" banner upon achieving mission objective.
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
  showSignpost = true,
  signpostText = 'Fly this way',
  onControlChange,
  onComplete,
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
  const restartButtonRef = useRef<HTMLButtonElement | null>(null);
  const vehicleCrashRef = useRef<HTMLDivElement | null>(null);
  const crashTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const dustCloudRef = useRef<HTMLDivElement | null>(null);
  const dustLeftRef = useRef<SVGGElement | null>(null);
  const dustRightRef = useRef<SVGGElement | null>(null);
  const thrusterSoundRef = useRef<ActiveSoundInstance | null>(null);

  // High-frequency physics state (avoids closure staleness in animation loop)
  const physicsRef = useRef({
    shipX: 0,
    shipY: 0,
    sideVelocity: 0,
    verticalVelocity: 0,
    worldScrollX: 0,
    fuel: initialFuel,
    status: 'flying' as 'flying' | 'crashing' | 'landed' | 'crashed' | 'won',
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
    status: 'flying' as 'flying' | 'crashing' | 'landed' | 'crashed' | 'won',
    worldScrollX: 0,
    isThrusting: false,
    isSteeringLeft: false,
    isSteeringRight: false,
    isZoomingLeft: false,
    isZoomingRight: false,
    shipLeft: 50, // %
    shipTop: 35, // %
    rotation: 0,
  });

  const [controls, setControls] = useState<ControlState>({
    left: false,
    right: false,
    thrust: false,
  });

  const [gameSessionId, setGameSessionId] = useState(0);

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

  // Programmatic GSAP Crash Animation Controller
  const triggerCrashAnimation = useCallback((impactVx: number, impactVy: number) => {
    // 1. Play immediate crash impact sound at the exact moment of collision
    try {
      playSound('impact/impact-01', { volume: 0.95 });
    } catch {
      // Audio error suppressed
    }

    const el = vehicleCrashRef.current;
    if (!el) {
      try {
        playSound('jingles/gameover', { volume: 0.8 });
      } catch {
        // Audio error suppressed
      }
      physicsRef.current.status = 'crashed';
      setHudState((prev) => ({ ...prev, status: 'crashed' }));
      return;
    }

    if (crashTimelineRef.current) {
      crashTimelineRef.current.kill();
    }

    const tl = gsap.timeline({
      onComplete: () => {
        // Short pause after crash settles, THEN play end of game sound and display crashed modal
        try {
          playSound('jingles/gameover', { volume: 0.8 });
        } catch {
          // Audio error suppressed
        }
        physicsRef.current.status = 'crashed';
        setHudState((prev) => ({ ...prev, status: 'crashed' }));
      },
    });
    crashTimelineRef.current = tl;

    // Dust Cloud bloom & expansion
    if (dustCloudRef.current) {
      gsap.killTweensOf(dustCloudRef.current);
      gsap.set(dustCloudRef.current, { opacity: 0.85, scale: 0.7, y: 0 });
      gsap.to(dustCloudRef.current, {
        opacity: 0,
        scale: 1.35,
        y: -14,
        duration: 1.0,
        ease: 'power2.out',
      });
      if (dustLeftRef.current) {
        gsap.killTweensOf(dustLeftRef.current);
        gsap.set(dustLeftRef.current, { x: 0, scale: 0.8 });
        gsap.to(dustLeftRef.current, {
          x: -45,
          scale: 1.25,
          duration: 0.9,
          ease: 'power1.out',
        });
      }
      if (dustRightRef.current) {
        gsap.killTweensOf(dustRightRef.current);
        gsap.set(dustRightRef.current, { x: 0, scale: 0.8 });
        gsap.to(dustRightRef.current, {
          x: 45,
          scale: 1.25,
          duration: 0.9,
          ease: 'power1.out',
        });
      }
    }

    const isSideways = Math.abs(impactVx) > 0.6;

    if (isSideways) {
      const dir = impactVx >= 0 ? 1 : -1;
      // Snappy, high-velocity cartwheel tumble ending resting firmly on its side in the lunar regolith (~0.94s total):
      // 1. Skid catch & violent pitch
      tl.to(el, {
        x: dir * 35,
        y: -12,
        rotation: dir * 105,
        scaleY: 0.95,
        scaleX: 1.05,
        duration: 0.22,
        ease: 'power2.out',
      })
      // 2. High airborne tumbling flip
      .to(el, {
        x: dir * 75,
        y: -16,
        rotation: dir * 240,
        scaleY: 1.0,
        scaleX: 1.0,
        duration: 0.26,
        ease: 'power1.inOut',
      })
      // 3. Heavy impact slam onto the surface
      .to(el, {
        x: dir * 108,
        y: 30,
        rotation: dir * 375,
        scaleY: 0.88,
        scaleX: 1.12,
        duration: 0.24,
        ease: 'power2.in',
      })
      // 4. Final scraping skid settling firmly onto its side embedded in regolith
      .to(el, {
        x: dir * 118,
        y: 38,
        rotation: dir * 448, // 360 + 88 = 88 degrees (firmly lying on its side)
        scaleY: 0.90,
        scaleX: 1.08,
        duration: 0.22,
        ease: 'bounce.out',
      })
      // 5. Short pause following the crash impact before game over jingle
      .to({}, { duration: 0.35 });
    } else {
      // Direct / vertical crash: struts buckle, capsule collapses and topples over onto its side (~0.92s total):
      const dir = Math.abs(impactVx) > 0.1 ? (impactVx >= 0 ? 1 : -1) : 1;
      const intensity = Math.min(1.4, Math.max(0.8, Math.abs(impactVy) / SAFE_LANDING_MAX_VY));
      // 1. Violent compression impact into the lunar crust
      tl.to(el, {
        y: 10 * intensity,
        scaleY: Math.max(0.70, 0.82 / intensity),
        scaleX: Math.min(1.30, 1.18 * intensity),
        duration: 0.08,
        ease: 'power2.out',
      })
      // 2. Upward rebound with strut snap, pitching sharply to one side
      .to(el, {
        y: -16,
        rotation: dir * 38,
        scaleY: 1.02,
        scaleX: 0.98,
        duration: 0.28,
        ease: 'power2.out',
      })
      // 3. Heavy collapse fall toppling over onto its side
      .to(el, {
        x: dir * 32,
        y: 30,
        rotation: dir * 82,
        scaleY: 0.88,
        scaleX: 1.12,
        duration: 0.32,
        ease: 'power2.in',
      })
      // 4. Shudder bounce settling firmly down into the lunar soil
      .to(el, {
        x: dir * 42,
        y: 38,
        rotation: dir * 88, // 88 degrees (obviously lying on its side)
        scaleY: 0.90,
        scaleX: 1.08,
        duration: 0.24,
        ease: 'bounce.out',
      })
      // 5. Short pause following the crash impact before game over jingle
      .to({}, { duration: 0.35 });
    }
  }, []);

  const triggerCrashRef = useRef(triggerCrashAnimation);
  triggerCrashRef.current = triggerCrashAnimation;

  // Initialize stage measurements and restart mission
  const resetGame = useCallback(() => {
    // Stop any lingering thruster audio
    if (thrusterSoundRef.current) {
      thrusterSoundRef.current.stop();
      thrusterSoundRef.current = null;
    }
    try {
      playSound('jingles/start', { volume: 0.75 });
    } catch {
      // Audio error suppressed
    }
    if (crashTimelineRef.current) {
      crashTimelineRef.current.kill();
      crashTimelineRef.current = null;
    }
    if (vehicleCrashRef.current) {
      gsap.set(vehicleCrashRef.current, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 });
    }
    if (dustCloudRef.current) {
      gsap.killTweensOf(dustCloudRef.current);
      gsap.set(dustCloudRef.current, { opacity: 0 });
    }
    if (dustLeftRef.current) {
      gsap.killTweensOf(dustLeftRef.current);
      gsap.set(dustLeftRef.current, { x: 0, scale: 1 });
    }
    if (dustRightRef.current) {
      gsap.killTweensOf(dustRightRef.current);
      gsap.set(dustRightRef.current, { x: 0, scale: 1 });
    }

    const stage = stageRef.current;
    const width = stage ? stage.clientWidth : 800;
    const height = stage ? stage.clientHeight : 600;
    const groundY = getLunarSurfaceGroundY(width, height);
    const startY = height * 0.32;

    physicsRef.current = {
      shipX: width * 0.5,
      shipY: startY,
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

    setControls({ left: false, right: false, thrust: false });

    setHudState({
      sideVelocity: 0,
      verticalVelocity: 0,
      altitude: Math.max(0, Math.round(groundY - startY)),
      fuel: initialFuel,
      status: 'flying',
      worldScrollX: 0,
      isThrusting: false,
      isSteeringLeft: false,
      isSteeringRight: false,
      isZoomingLeft: false,
      isZoomingRight: false,
      shipLeft: 50,
      shipTop: 32,
      rotation: 0,
    });
    setGameSessionId((prev) => prev + 1);
  }, [initialFuel]);

  // Restart game on Enter keypress when mission status modal is displayed
  useEffect(() => {
    if (hudState.status !== 'landed' && hudState.status !== 'crashed' && hudState.status !== 'won') return;

    restartButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        resetGame();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onComplete?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [hudState.status, resetGame, onComplete]);

  // Preload space audio assets for instantaneous zero-latency playback
  useEffect(() => {
    preloadSound('movement/rev-01').catch(() => {});
    preloadSound('impact/impact-01').catch(() => {});
    preloadSound('jingles/start').catch(() => {});
    preloadSound('jingles/gameover').catch(() => {});
    preloadSound('jingles/win').catch(() => {});
    preloadSound('arcade/kerching-01').catch(() => {});
  }, []);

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

        // 1. Horizontal Acceleration & Option B Velocity Decay (Requires fuel)
        const hasFuel = p.fuel > 0;
        if (ctrl.left && hasFuel) {
          p.sideVelocity = Math.max(MIN_SIDE_VELOCITY, p.sideVelocity - SIDE_ACCEL);
          p.fuel = Math.max(0, p.fuel - HORIZONTAL_FUEL_BURN_RATE);
        } else if (ctrl.right && hasFuel) {
          p.sideVelocity = Math.min(MAX_SIDE_VELOCITY, p.sideVelocity + SIDE_ACCEL);
          p.fuel = Math.max(0, p.fuel - HORIZONTAL_FUEL_BURN_RATE);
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

        if (wantsThrust && hasFuel) {
          p.verticalVelocity += THRUST_ACCEL;
          p.fuel = Math.max(0, p.fuel - FUEL_BURN_RATE);
          thrusting = true;
        }

        // Manage thruster engine sound instance
        if (thrusting) {
          if (!thrusterSoundRef.current) {
            playSound('movement/rev-01', { volume: 0.6, loop: true, playbackRate: 1.1 })
              .then((inst) => {
                // If thrust was released while fetching buffer, stop immediately
                if (!physicsRef.current.controls.thrust && !(physicsRef.current.controls.up ?? false)) {
                  inst?.stop();
                } else if (physicsRef.current.status !== 'flying') {
                  inst?.stop();
                } else {
                  thrusterSoundRef.current = inst;
                }
              })
              .catch(() => {});
          }
        } else {
          if (thrusterSoundRef.current) {
            thrusterSoundRef.current.stop();
            thrusterSoundRef.current = null;
          }
        }

        p.verticalVelocity = Math.max(MIN_VY, Math.min(MAX_VY, p.verticalVelocity));

        // 3. Horizontal Travel & Parallax Camera Boundary Tracking
        const leftBoundary = p.stageWidth * 0.32;
        const rightBoundary = p.stageWidth * 0.68;
        // Bounded mission space: Landing pad is at 2.5x stage width; limit overshooting beyond 2.9x
        const maxWorldScroll = (2.9 * p.stageWidth) / 0.8;

        if (p.sideVelocity > 0) {
          if (p.shipX < rightBoundary) {
            p.shipX += p.sideVelocity;
          } else if (p.worldScrollX < maxWorldScroll) {
            p.shipX = rightBoundary;
            p.worldScrollX += p.sideVelocity;
          } else {
            p.shipX = Math.min(p.stageWidth - 40, p.shipX + p.sideVelocity);
            if (p.shipX >= p.stageWidth - 40) {
              p.shipX = p.stageWidth - 40;
              p.sideVelocity = 0;
            }
          }
        } else if (p.sideVelocity < 0) {
          if (p.worldScrollX > 0) {
            p.worldScrollX = Math.max(0, p.worldScrollX + p.sideVelocity);
          } else if (p.shipX > leftBoundary) {
            p.shipX = Math.max(leftBoundary, p.shipX + p.sideVelocity);
          } else {
            p.shipX = Math.max(40, p.shipX + p.sideVelocity);
            if (p.shipX <= 40) {
              p.shipX = 40;
              p.sideVelocity = 0;
            }
          }
        }

        // 4. Vertical Position & Landing / Crash Surface Gate
        const minY = 50; // Ceiling
        const groundY = getLunarSurfaceGroundY(p.stageWidth, p.stageHeight); // Lunar surface baseline

        const nextY = p.shipY + p.verticalVelocity;

        if (nextY < minY) {
          p.shipY = minY;
          p.verticalVelocity = Math.max(0, p.verticalVelocity);
        } else if (nextY >= groundY) {
          p.shipY = groundY;
          p.lastImpactVy = p.verticalVelocity;
          p.lastImpactVx = p.sideVelocity;

          // Landing Pad Screen Position & Tolerance
          // The Spaceport Landing Pad is anchored at 2.5 * stageWidth in lunar regolith coordinates (parallax 0.8)
          const padScreenX = 2.5 * p.stageWidth - p.worldScrollX * 0.8;
          const padWidth = Math.min(360, Math.max(240, p.stageWidth * 0.30));
          // Generous landing bullseye tolerance across the pad deck
          const padTolerance = padWidth * 0.65;
          const isOnPad = Math.abs(p.shipX - padScreenX) <= padTolerance;

          const isSafeSpeed =
            p.verticalVelocity <= SAFE_LANDING_MAX_VY &&
            Math.abs(p.sideVelocity) <= SAFE_LANDING_MAX_VX;

          const hasLandingFuel = p.fuel > 0;

          // Goal of the game: Successfully landing the vehicle on the pad before fuel runs out!
          if (isOnPad && isSafeSpeed && hasLandingFuel) {
            p.status = 'won';
            p.verticalVelocity = 0;
            p.sideVelocity = 0;
            if (thrusterSoundRef.current) {
              thrusterSoundRef.current.stop();
              thrusterSoundRef.current = null;
            }
            try {
              playSound('jingles/win', { volume: 0.85 });
              playSound('arcade/kerching-01', { volume: 0.5 });
            } catch {
              // Audio error suppressed
            }
          } else {
            // Unsafe touchdown (missed pad, excessive speed, or fuel exhaustion):
            // initiate programmatic crash animation sequence
            const impactVy = p.verticalVelocity;
            const impactVx = p.sideVelocity;
            p.status = 'crashing';
            p.verticalVelocity = 0;
            p.sideVelocity = 0;
            // Stop continuous thruster engine audio immediately on impact
            if (thrusterSoundRef.current) {
              thrusterSoundRef.current.stop();
              thrusterSoundRef.current = null;
            }
            // Instantly shut off all thruster states upon crash impact
            setHudState((prev) => ({
              ...prev,
              status: 'crashing',
              isThrusting: false,
              isSteeringLeft: false,
              isSteeringRight: false,
              isZoomingLeft: false,
              isZoomingRight: false,
            }));
            triggerCrashRef.current(impactVx, impactVy);
          }
        } else {
          p.shipY = nextY;
        }

        // 5. Update UI HUD State
        const altitude = Math.max(0, Math.round(groundY - p.shipY));
        const rotation = (p.sideVelocity / MAX_SIDE_VELOCITY) * 12;
        const isSteeringLeft = Boolean(ctrl.left && p.status === 'flying' && hasFuel);
        const isSteeringRight = Boolean(ctrl.right && p.status === 'flying' && hasFuel);
        // Speed lines swapped over: rightward travel displays zooming-right; leftward travel displays zooming-left
        const isZoomingRight = Boolean(
          p.status === 'flying' && p.sideVelocity >= MAX_SIDE_VELOCITY - 0.1
        );
        const isZoomingLeft = Boolean(
          p.status === 'flying' && p.sideVelocity <= MIN_SIDE_VELOCITY + 0.1
        );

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
          isZoomingLeft,
          isZoomingRight,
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
      if (thrusterSoundRef.current) {
        thrusterSoundRef.current.stop();
        thrusterSoundRef.current = null;
      }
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
        >
          {/* Guide Signpost 1: Sproings up on Screen 1 pointing right */}
          {showSignpost && (
            <ComedySignpost
              text={signpostText}
              direction="right"
              left="72%"
              scrollOffset={hudState.worldScrollX}
              playAnimationInTest={playAnimationInTest}
              triggerKey={gameSessionId}
            />
          )}

          {/* Guide Signpost 2: Half way along the next screen (Screen 2 at 150%) */}
          {showSignpost && (
            <ComedySignpost
              text="Keep flying"
              direction="right"
              left="150%"
              scrollOffset={hudState.worldScrollX}
              playAnimationInTest={playAnimationInTest}
              triggerKey={gameSessionId}
            />
          )}
        </Moonscape>

        {/* Spaceport Landing Pad: Half way through the next screen (Screen 3 at 250%) */}
        <LandingPad
          left="250%"
          scrollOffset={hudState.worldScrollX}
          isWon={hudState.status === 'won'}
        />

        {/* 2. Scaled Time Machine Vehicle (viewBox: 0 0 566 362) */}
        <div
          data-testid="timemachine-sprite"
          style={{
            position: 'absolute',
            zIndex: 20,
            left: `${hudState.shipLeft}%`,
            top: `${hudState.shipTop}%`,
            transform: `translate(-50%, -50%) rotate(${
              hudState.status === 'crashing' || hudState.status === 'crashed'
                ? 0
                : hudState.rotation
            }deg)`,
            width: 'clamp(240px, 31vw, 420px)',
            maxHeight: '35vh',
            aspectRatio: '566 / 362',
            pointerEvents: 'none',
            willChange: 'transform, left, top',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition:
              hudState.status === 'crashing' || hudState.status === 'crashed'
                ? 'none'
                : 'transform 0.05s linear',
          }}
        >
          {/* Impact Dust Cloud (triggers on crash impact) */}
          <CrashDustCloud
            cloudRef={dustCloudRef}
            leftRef={dustLeftRef}
            rightRef={dustRightRef}
            isDark={isDark}
          />

          <div
            ref={vehicleCrashRef}
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transformOrigin: '50% 50%',
            }}
          >
            <svg
              viewBox="0 0 566 362"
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
              <TimemachineVehicle
                playAnimationInTest={playAnimationInTest}
                isThrusting={
                  hudState.status !== 'crashing' &&
                  hudState.status !== 'crashed' &&
                  hudState.isThrusting
                }
                isSteeringLeft={
                  hudState.status !== 'crashing' &&
                  hudState.status !== 'crashed' &&
                  hudState.isSteeringLeft
                }
                isSteeringRight={
                  hudState.status !== 'crashing' &&
                  hudState.status !== 'crashed' &&
                  hudState.isSteeringRight
                }
                isZoomingLeft={
                  hudState.status !== 'crashing' &&
                  hudState.status !== 'crashed' &&
                  hudState.isZoomingLeft
                }
                isZoomingRight={
                  hudState.status !== 'crashing' &&
                  hudState.status !== 'crashed' &&
                  hudState.isZoomingRight
                }
                isLanded={hudState.status === 'landed' || hudState.status === 'won'}
                theme={theme}
                mode={mode}
                colors={colors}
                onDark={onDark}
                inverted={inverted}
                tone={tone}
              />
            </svg>
          </div>
        </div>

        {/* 4. Touchdown Victory Banner (You Win with Celebratory Confetti) */}
        {hudState.status === 'won' && (
          <div
            data-testid="timemachine-victory-modal"
            role="dialog"
            aria-label="Mission Accomplished - You Win"
            style={{
              position: 'absolute',
              top: '40%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 40,
              backgroundColor: 'rgba(2, 6, 23, 0.94)',
              border: '2px solid #10B981',
              borderRadius: '12px',
              padding: '24px 32px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
              color: '#FFFFFF',
              boxShadow: '0px 16px 48px rgba(0, 0, 0, 0.9), 0px 0px 32px rgba(16, 185, 129, 0.35)',
              textAlign: 'center',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              maxWidth: '380px',
              width: '90%',
            }}
          >
            {/* Victory Laurel / Trophy Vector Icon */}
            <svg
              viewBox="0 0 48 48"
              width="50"
              height="50"
              style={{ overflow: 'visible', filter: 'drop-shadow(0px 0px 10px rgba(252, 255, 32, 0.6))' }}
              aria-hidden="true"
            >
              {/* Golden Trophy Cup */}
              <path
                d="M14 8h20v14c0 5.52-4.48 10-10 10s-10-4.48-10-10V8z"
                fill="#FCFF20"
                stroke="#2A2A2A"
                strokeWidth="2"
              />
              <path
                d="M14 12H8c0 5 3 9 8 9.8V12zM34 12h6c0 5-3 9-8 9.8V12z"
                fill="#F59E0B"
                stroke="#2A2A2A"
                strokeWidth="2"
              />
              <path
                d="M20 32h8v6h-8zM16 38h16v4H16z"
                fill="#F59E0B"
                stroke="#2A2A2A"
                strokeWidth="2"
              />
              {/* Star on trophy */}
              <polygon
                points="24,14 26,19 31,19 27,22 29,27 24,24 19,27 21,22 17,19 22,19"
                fill="#FFFFFF"
              />
            </svg>

            <h2
              style={{
                margin: 0,
                fontSize: '24px',
                fontWeight: 900,
                letterSpacing: '0.08em',
                color: '#FCFF20',
                textTransform: 'uppercase',
                textShadow: '0px 2px 8px rgba(0, 0, 0, 0.8)',
              }}
            >
              YOU WIN!
            </h2>

            <p style={{ margin: 0, fontSize: '13px', color: '#E2E8F0', lineHeight: 1.4 }}>
              Touchdown confirmed on Pad 01! Safe modular time displacement sequence initiated.
            </p>

            {/* Mission Stats Badge */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '16px',
                padding: '6px 14px',
                borderRadius: '6px',
                backgroundColor: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                fontSize: '11px',
                fontFamily: 'monospace',
                letterSpacing: '0.04em',
                color: '#94A3B8',
              }}
            >
              <div>
                FUEL: <strong style={{ color: '#34D399' }}>{hudState.fuel}%</strong>
              </div>
              <div>
                V-SPD: <strong style={{ color: '#34D399' }}>{hudState.verticalVelocity} m/s</strong>
              </div>
              <div>
                RATING: <strong style={{ color: '#FCFF20' }}>★★★</strong>
              </div>
            </div>

            <button
              ref={restartButtonRef}
              type="button"
              onClick={resetGame}
              style={{
                marginTop: '6px',
                padding: '10px 24px',
                minHeight: '44px',
                borderRadius: '6px',
                border: '2px solid #2A2A2A',
                backgroundColor: '#15868F',
                color: '#FFFFFF',
                fontWeight: 800,
                fontSize: '14px',
                letterSpacing: '0.04em',
                cursor: 'pointer',
                boxShadow: '3px 3px 0px 0px #2A2A2A',
                transition: 'background-color 0.15s ease, transform 0.1s ease',
              }}
              className="active:scale-95"
            >
              PLAY AGAIN
            </button>
          </div>
        )}

        {/* Confetti Explosion Burst on Victory (like in poker dice game) */}
        <ConfettiBurst active={hudState.status === 'won'} count={140} durationMs={4500} />

        {/* 5. Crashed Screen Modal */}
        {hudState.status === 'crashed' && (
          <div
            data-testid="timemachine-mission-status"
            style={{
              position: 'absolute',
              top: '40%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 40,
              backgroundColor: 'rgba(2, 6, 23, 0.92)',
              border: 'none',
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
                color: '#F87171',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              <WarningIcon size={20} color="#F87171" />
              <span>Crashed.</span>
            </h2>
            <p style={{ margin: 0, fontSize: '13px', color: '#CBD5E1', maxWidth: '300px' }}>
              Touchdown failed. Fly right to reach Pad 1 before fuel runs out.
            </p>
            <button
              ref={restartButtonRef}
              type="button"
              onClick={resetGame}
              style={{
                marginTop: '6px',
                padding: '8px 20px',
                minHeight: '44px',
                borderRadius: '6px',
                border: '2px solid #2A2A2A',
                backgroundColor: '#EF4444',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                boxShadow: '2px 2px 0px 0px #2A2A2A',
              }}
            >
              Restart
            </button>
          </div>
        )}

        {/* 5. Minimalist On-Screen Control Cluster (Centered Fuel Gauge directly above 3-Button cluster) */}
        {interactive && hudState.status === 'flying' && (
          <div
            style={{
              position: 'absolute',
              bottom: '16px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 35,
              pointerEvents: 'auto',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '10px',
              width: 'auto',
              maxWidth: 'calc(100% - 32px)',
            }}
          >
            {/* Centered Fuel Tank Gauge directly above buttons */}
            <div
              data-testid="timemachine-telemetry-hud"
              aria-label="Fuel Gauge"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: 'rgba(4, 7, 14, 0.82)',
                backdropFilter: 'blur(6px)',
                padding: '6px 14px',
                borderRadius: '6px',
                border: '1.5px solid rgba(255, 255, 255, 0.18)',
                color: '#FFFFFF',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)',
              }}
            >
              <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em' }}>
                FUEL
              </span>
              <div
                style={{
                  width: '96px',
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

            <TimemachineControls
              controls={controls}
              onControlChange={handleControlChange}
              fuel={hudState.fuel}
              disabled={false}
            />
          </div>
        )}

        {/* 7. Accessible SEO Layer */}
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
