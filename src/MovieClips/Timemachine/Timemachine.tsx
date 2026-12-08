import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { TimemachineVehicle } from './TimemachineVehicle';
import { TimemachineLogo } from './TimemachineLogo';
import { Moonscape } from './Moonscape';
import { ComedySignpost } from './ComedySignpost';
import { LandingPad } from './LandingPad';
import { GameCompleteCelebration } from './GameCompleteCelebration';
import { CrashExplosion, CRASH_SPARK_VECTORS } from './CrashExplosion';
import { TimemachineControls, type ControlState } from './TimemachineControls';
import { ShareBtn } from '../../components/ShareBtn';
import { playSound } from '../../Sound';
import { gsap } from 'gsap';
import type { TimemachineTheme, TimemachineTone, TimemachineColors } from './types';
import { pickRandomAvatar } from './avatars';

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
  /** Text on initial comedy guide signpost (default: "THIS WAY"). */
  signpostText?: string;
  /** Optional right offset for the Share button when a sound toggle sits to its right. */
  shareRightOffset?: string;
  /** Optional square avatar image URL (jpg, png, webp, gif, svg). */
  avatar?: string | null;
}

export type TimemachineFlashMovieProps = TimemachineProps;

// Physics Constants
const GRAVITY = 0.12;
const THRUST_ACCEL = -0.32;
const MAX_VY = 6.0;
const MIN_VY = -6.0;
const MAX_SIDE_VELOCITY = 6.5;
const MIN_SIDE_VELOCITY = -6.5;
const SIDE_ACCEL = 0.32;
const SIDE_DECAY = 0.95;
const FUEL_BURN_RATE = 0.12;
const HORIZONTAL_FUEL_BURN_RATE = 0.03;
const SAFE_LANDING_MAX_VY = 5.0; // Highly forgiving vertical touchdown threshold (up to 5.0 m/s)
const SAFE_LANDING_MAX_VX = 4.2; // Highly forgiving lateral drift tolerance (up to 4.2 m/s)
const PAD_0_WORLD_FACTOR = 0.5; // Floating space pad anchored at 50% stage width (under start vehicle)
const PAD_1_WORLD_FACTOR = 1.35; // Pad 01 anchored at 135% stage width (Level 1 target)
const PAD_2_WORLD_FACTOR = -0.2; // Pad 02 anchored at -20% stage width (Level 2 target)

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
  // Scaled vehicle dimensions: clamp(240px, 31vw, 420px) with maxHeight: 35vh and 566/362 aspect ratio
  const shipWidth = Math.min(420, Math.max(240, stageWidth * 0.31));
  const shipHeight = Math.min(stageHeight * 0.35, shipWidth * (362 / 566));
  // Distance from vehicle box centre (Y=181) to landing skid contact (Y=242.4) is (242.4 - 181)/362 = 0.1696
  const shipSkidOffset = shipHeight * 0.1696;
  // Elevated ground baseline (+25px clearance above controls)
  return Math.max(minY, stageHeight - lunarRidgeFromBottom - shipSkidOffset - 40);
}

/**
 * Computes the landing Y coordinate for the Timemachine vehicle centre
 * when touching down on the Spaceport LandingPad deck surface.
 */
export function getLandingPadGroundY(stageWidth: number, stageHeight: number): number {
  const minY = 50;
  // Matches LandingPad.tsx: bottom: clamp(73px, calc(1.8vh + 65px), 89px), width: clamp(240px, 30vw, 360px), aspectRatio: 340/90
  const padBottom = Math.min(24, Math.max(8, stageHeight * 0.018)) + 65;
  const padWidth = Math.min(360, Math.max(240, stageWidth * 0.30));
  const padHeight = padWidth * (90 / 340);
  // Top deck surface is at y=24 in the 90-tall viewBox (73.3% up from bottom of pad)
  const padDeckFromBottom = padBottom + padHeight * 0.733;
  const shipWidth = Math.min(420, Math.max(240, stageWidth * 0.31));
  const shipHeight = Math.min(stageHeight * 0.35, shipWidth * (362 / 566));
  const shipSkidOffset = shipHeight * 0.1696;
  return Math.max(minY, stageHeight - padDeckFromBottom - shipSkidOffset - 6);
}

/**
 * Computes the vertical landing coordinate and CSS top offset for the
 * floating space landing pad positioned directly under the start vehicle.
 */
export function getFloatingPadMetrics(stageWidth: number, stageHeight: number) {
  const shipWidth = Math.min(420, Math.max(240, stageWidth * 0.31));
  const shipHeight = Math.min(stageHeight * 0.35, shipWidth * (362 / 566));
  const shipSkidOffset = shipHeight * 0.1696;
  const padWidth = Math.min(360, Math.max(240, stageWidth * 0.30));
  const padHeight = padWidth * (90 / 340);
  // Vehicle floats at 32% stage height; place floating pad deck 6px below its skids
  const groundY = stageHeight * 0.32 + 6;
  const deckTopY = groundY + shipSkidOffset;
  const containerTop = deckTopY - padHeight * (24 / 90);
  return { groundY, deckTopY, containerTop };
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

const SMOKE_PUFFS = [
  { cx: 58, cy: 108, r: 9, driftX: -8, delay: 0, duration: 2.2 },
  { cx: 64, cy: 110, r: 11, driftX: 10, delay: 0.45, duration: 2.5 },
  { cx: 54, cy: 106, r: 8, driftX: -14, delay: 0.9, duration: 2.3 },
  { cx: 62, cy: 109, r: 12, driftX: 6, delay: 1.35, duration: 2.6 },
  { cx: 59, cy: 107, r: 10, driftX: -5, delay: 1.8, duration: 2.4 },
];

function CrashSmoke({
  puffsRef,
  offsetX,
  isDark,
}: {
  puffsRef: RefObject<SVGGElement | null>;
  offsetX: number;
  isDark: boolean;
}) {
  const smokePrimary = isDark ? '#CBD5E1' : '#64748B';
  const smokeHighlight = isDark ? '#E2E8F0' : '#94A3B8';

  return (
    <div
      data-testid="crash-smoke"
      style={{
        position: 'absolute',
        left: `calc(50% + ${offsetX}px)`,
        top: 'calc(50% + 22px)',
        transform: 'translate(-50%, -100%)',
        width: '120px',
        height: '120px',
        pointerEvents: 'none',
        zIndex: 22,
      }}
    >
      <svg
        viewBox="0 0 120 120"
        style={{ width: '100%', height: '100%', overflow: 'visible' }}
        aria-hidden="true"
      >
        <g ref={puffsRef}>
          {SMOKE_PUFFS.map((puff, idx) => (
            <circle
              key={idx}
              cx={puff.cx}
              cy={puff.cy}
              r={puff.r}
              fill={idx % 2 === 0 ? smokePrimary : smokeHighlight}
              opacity={0}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}

/**
 * Timemachine Movie & Lunar Lander Gameplay component.
 *
 * Architecture & Features:
 * - 3-Button Gameplay: Left, Right, Spacebar/Thrust.
 * - Horizontal Velocity: Clamped [-5, 5] with Option B inertial decay when unsteered.
 * - Parallax Camera: Seamless horizontal camera scrolling across multi-screen mission space.
 * Guided Waypoints: First signpost ("THIS WAY") on Screen 1; second signpost ("Land here") on adjacent Screen 2.
 * - Mission Objective: Spaceport Landing Pad anchored on adjacent Screen 2 (at 1.75x stage width).
 * - Finite Fuel Tank: 100 units with progressive burn; unpowered ballistic descent upon exhaustion.
 * - Touchdown Evaluation: Controlled soft touchdown onto Pad 01 before fuel depletion triggers victory celebration!
 * - Celebratory Showdown: Fireworks launched from the left and right edges of the landing pad upon achieving mission objective.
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
  signpostText = 'THIS WAY',
  shareRightOffset,
  avatar,
  onControlChange,
  onComplete,
  children,
}: TimemachineProps) {
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(avatar ?? null);

  useEffect(() => {
    if (avatar !== undefined) {
      setSelectedAvatar(avatar);
    }
  }, [avatar]);

  const handleVehicleClick = useCallback(() => {
    setSelectedAvatar((prev) => pickRandomAvatar(prev));
  }, []);
  const isLight =
    onDark === false ||
    inverted === false ||
    tone === 'dark' ||
    theme === 'light' ||
    mode === 'light' ||
    colors === 'light';
  const isDark = !isLight;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const startButtonRef = useRef<HTMLButtonElement | null>(null);
  const restartButtonRef = useRef<HTMLButtonElement | null>(null);
  const exitLinkRef = useRef<HTMLAnchorElement | null>(null);
  const [menuSelection, setMenuSelection] = useState<'primary' | 'exit'>('primary');
  const vehicleCrashRef = useRef<HTMLDivElement | null>(null);
  const crashTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const dustCloudRef = useRef<HTMLDivElement | null>(null);
  const dustLeftRef = useRef<SVGGElement | null>(null);
  const dustRightRef = useRef<SVGGElement | null>(null);
  const explosionRef = useRef<HTMLDivElement | null>(null);
  const explosionFlashRef = useRef<SVGCircleElement | null>(null);
  const explosionShockwaveRef = useRef<SVGCircleElement | null>(null);
  const fireballOuterRef = useRef<SVGPathElement | null>(null);
  const fireballInnerRef = useRef<SVGPathElement | null>(null);
  const sparksRef = useRef<SVGGElement | null>(null);
  const smokePuffsRef = useRef<SVGGElement | null>(null);
  const crashOffsetXRef = useRef<number>(0);
  const isExitingRef = useRef<boolean>(false);

  const triggerExit = useCallback(() => {
    if (isExitingRef.current) return;
    isExitingRef.current = true;

    const targetUrl = '/';
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stageEl = stageRef.current;

    if (!stageEl || prefersReducedMotion) {
      window.location.assign(targetUrl);
      return;
    }

    gsap.killTweensOf(stageEl);
    gsap.to(stageEl, {
      opacity: 0,
      duration: 0.35,
      ease: 'power2.out',
      onComplete: () => {
        window.location.assign(targetUrl);
      },
    });
  }, []);

  const handleExit = useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();
      triggerExit();
    },
    [triggerExit]
  );

  const initialStatus = interactive ? 'ready' : 'flying';

  // High-frequency physics state (avoids closure staleness in animation loop)
  const physicsRef = useRef({
    shipX: 0,
    shipY: 0,
    sideVelocity: 0,
    verticalVelocity: 0,
    worldScrollX: 0,
    fuel: initialFuel,
    level: 1 as 1 | 2 | 3,
    status: initialStatus as 'ready' | 'flying' | 'crashing' | 'landed' | 'crashed' | 'won',
    controls: { left: false, right: false, thrust: false } as ControlState,
    stageWidth: 800,
    stageHeight: 600,
    initialized: false,
    lastImpactVy: 0,
    lastImpactVx: 0,
    tumbling: false,
    tumbleAngle: 0,
    tumbleDirection: 1,
  });

  // UI state for reactive HUD & telemetry
  const [hudState, setHudState] = useState({
    sideVelocity: 0,
    verticalVelocity: 0,
    altitude: 100,
    fuel: initialFuel,
    level: 1 as 1 | 2 | 3,
    status: initialStatus as 'ready' | 'flying' | 'crashing' | 'landed' | 'crashed' | 'won',
    worldScrollX: 0,
    isThrusting: false,
    isSteeringLeft: false,
    isSteeringRight: false,
    isZoomingLeft: false,
    isZoomingRight: false,
    shipLeft: 50, // %
    shipTop: 32, // %
    rotation: 0,
  });

  const [controls, setControls] = useState<ControlState>({
    left: false,
    right: false,
    thrust: false,
  });

  const [pointerVisualControls, setPointerVisualControls] = useState<{
    left: boolean;
    right: boolean;
    thrust: boolean;
  }>({
    left: false,
    right: false,
    thrust: false,
  });

  const wasThrustingRef = useRef(false);
  const isThrusterActive = hudState.status === 'flying' && hudState.isThrusting;

  useEffect(() => {
    if (isThrusterActive && !wasThrustingRef.current) {
      try {
        playSound('explosions/small-01', { volume: 0.45 });
      } catch {
        // Audio context may require user interaction first
      }
    }
    wasThrustingRef.current = isThrusterActive;
  }, [isThrusterActive]);

  const wasSteeringLeftRef = useRef(false);
  const isSteeringLeftActive = hudState.status === 'flying' && hudState.isSteeringLeft;

  useEffect(() => {
    if (isSteeringLeftActive && !wasSteeringLeftRef.current) {
      try {
        playSound('impact/swing-01', { volume: 0.5 });
      } catch {
        // Audio context may require user interaction first
      }
    }
    wasSteeringLeftRef.current = isSteeringLeftActive;
  }, [isSteeringLeftActive]);

  const wasSteeringRightRef = useRef(false);
  const isSteeringRightActive = hudState.status === 'flying' && hudState.isSteeringRight;

  useEffect(() => {
    if (isSteeringRightActive && !wasSteeringRightRef.current) {
      try {
        playSound('impact/swing-01', { volume: 0.5 });
      } catch {
        // Audio context may require user interaction first
      }
    }
    wasSteeringRightRef.current = isSteeringRightActive;
  }, [isSteeringRightActive]);

  const stagePointerRef = useRef<{
    active: boolean;
    pointerId: number | null;
    x: number;
    y: number;
  }>({
    active: false,
    pointerId: null,
    x: 0,
    y: 0,
  });
  const lastPointerControlsRef = useRef<{
    left: boolean;
    right: boolean;
    thrust: boolean;
  }>({
    left: false,
    right: false,
    thrust: false,
  });
  const touchReticleRef = useRef<HTMLDivElement | null>(null);

  const clearStagePointer = useCallback(() => {
    stagePointerRef.current.active = false;
    stagePointerRef.current.pointerId = null;
    if (touchReticleRef.current) {
      touchReticleRef.current.style.opacity = '0';
    }
    if (
      lastPointerControlsRef.current.left ||
      lastPointerControlsRef.current.right ||
      lastPointerControlsRef.current.thrust
    ) {
      lastPointerControlsRef.current = { left: false, right: false, thrust: false };
      setPointerVisualControls({ left: false, right: false, thrust: false });
    }
  }, []);

  const updateStagePointerPosition = useCallback((clientX: number, clientY: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
    stagePointerRef.current.x = x;
    stagePointerRef.current.y = y;
    if (touchReticleRef.current) {
      touchReticleRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      touchReticleRef.current.style.opacity = '1';
    }
  }, []);

  const startGameRef = useRef<(initialControls?: Partial<ControlState>) => void>(() => {});

  const handleStagePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (physicsRef.current.status === 'ready') {
        if (!interactive) return;
        const target = e.target as HTMLElement | null;
        if (target?.closest('button, a')) return;
        startGameRef.current();
      } else if (physicsRef.current.status !== 'flying') {
        return;
      }
      e.preventDefault();
      stagePointerRef.current.active = true;
      stagePointerRef.current.pointerId = e.pointerId;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported in synthetic environments
      }
      updateStagePointerPosition(e.clientX, e.clientY);
    },
    [interactive, updateStagePointerPosition]
  );

  const handleStagePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!stagePointerRef.current.active) return;
      if (stagePointerRef.current.pointerId !== e.pointerId) return;
      updateStagePointerPosition(e.clientX, e.clientY);
    },
    [updateStagePointerPosition]
  );

  const handleStagePointerEnd = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (stagePointerRef.current.pointerId !== e.pointerId) return;
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if pointer capture is already released
      }
      clearStagePointer();
    },
    [clearStagePointer]
  );

  const [gameSessionId, setGameSessionId] = useState(0);
  const [floatingPadBounceKey, setFloatingPadBounceKey] = useState(0);
  const [stageSize, setStageSize] = useState({ width: 800, height: 600 });
  const wasNearFloatingPadRef = useRef(true);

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
    try {
      playSound('explosions/arcade-02');
    } catch {
      // Audio context may require user interaction first
    }
    const el = vehicleCrashRef.current;
    if (!el) {
      physicsRef.current.status = 'crashed';
      setHudState((prev) => ({ ...prev, status: 'crashed' }));
      return;
    }

    if (crashTimelineRef.current) {
      crashTimelineRef.current.kill();
    }

    const tl = gsap.timeline({
      onComplete: () => {
        // Short pause after crash settles, then display crashed modal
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

    // Impact Explosion Burst (flash, shockwave, fireball & sparks)
    if (explosionRef.current) {
      gsap.killTweensOf(explosionRef.current);
      gsap.set(explosionRef.current, { opacity: 1 });
      gsap.to(explosionRef.current, {
        opacity: 0,
        duration: 0.2,
        delay: 0.6,
        ease: 'power1.out',
      });

      if (explosionFlashRef.current) {
        gsap.killTweensOf(explosionFlashRef.current);
        gsap.set(explosionFlashRef.current, { scale: 0.4, opacity: 1 });
        gsap.to(explosionFlashRef.current, {
          scale: 1.9,
          opacity: 0,
          duration: 0.2,
          ease: 'power2.out',
        });
      }

      if (explosionShockwaveRef.current) {
        gsap.killTweensOf(explosionShockwaveRef.current);
        gsap.set(explosionShockwaveRef.current, {
          scale: 0.5,
          opacity: 0.95,
          transformOrigin: '140px 115px',
        });
        gsap.to(explosionShockwaveRef.current, {
          scale: 3.6,
          opacity: 0,
          duration: 0.55,
          ease: 'power2.out',
        });
      }

      if (fireballOuterRef.current) {
        gsap.killTweensOf(fireballOuterRef.current);
        gsap.set(fireballOuterRef.current, { scale: 0.25, opacity: 1, rotation: -12 });
        gsap
          .timeline()
          .to(fireballOuterRef.current, {
            scale: 1.35,
            rotation: 16,
            duration: 0.22,
            ease: 'back.out(1.4)',
          })
          .to(fireballOuterRef.current, {
            scale: 0.85,
            opacity: 0,
            duration: 0.42,
            ease: 'power2.in',
          });
      }

      if (fireballInnerRef.current) {
        gsap.killTweensOf(fireballInnerRef.current);
        gsap.set(fireballInnerRef.current, { scale: 0.2, opacity: 1, rotation: 8 });
        gsap
          .timeline()
          .to(fireballInnerRef.current, {
            scale: 1.2,
            rotation: -10,
            duration: 0.16,
            ease: 'power2.out',
          })
          .to(fireballInnerRef.current, {
            scale: 0.5,
            opacity: 0,
            duration: 0.36,
            ease: 'power2.in',
          });
      }

      if (sparksRef.current) {
        const sparkNodes = Array.from(sparksRef.current.children);
        sparkNodes.forEach((node, idx) => {
          const vec = CRASH_SPARK_VECTORS[idx];
          if (!vec) return;
          gsap.killTweensOf(node);
          gsap.set(node, { x: 0, y: 0, scale: 1.2, opacity: 1 });
          gsap.to(node, {
            x: vec.dx,
            y: vec.dy,
            scale: 0,
            opacity: 0,
            duration: 0.52 + (idx % 3) * 0.1,
            ease: 'power2.out',
          });
        });
      }
    }

    // Brief stage impact shudder
    if (stageRef.current) {
      gsap.killTweensOf(stageRef.current);
      gsap
        .timeline()
        .to(stageRef.current, { x: -6, y: 4, duration: 0.04, ease: 'none' })
        .to(stageRef.current, { x: 6, y: -4, duration: 0.05, ease: 'none' })
        .to(stageRef.current, { x: -4, y: 2, duration: 0.05, ease: 'none' })
        .to(stageRef.current, { x: 0, y: 0, duration: 0.08, ease: 'power1.out' });
    }

    const isSideways = Math.abs(impactVx) > 0.6;
    const crashDir = isSideways
      ? impactVx >= 0
        ? 1
        : -1
      : Math.abs(impactVx) > 0.1
      ? impactVx >= 0
        ? 1
        : -1
      : 1;
    crashOffsetXRef.current = isSideways ? crashDir * 118 : crashDir * 42;

    if (isSideways) {
      const dir = crashDir;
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

  // Looping GSAP smoke plume rising from the wreckage once the vehicle has crashed on its side
  useEffect(() => {
    if (hudState.status !== 'crashed') return;
    const group = smokePuffsRef.current;
    if (!group) return;

    const puffs = Array.from(group.children);
    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      puffs.forEach((node, idx) => {
        const cfg = SMOKE_PUFFS[idx];
        if (!cfg) return;
        gsap.set(node, { y: -14 - idx * 10, x: cfg.driftX * 0.4, scale: 0.9, opacity: 0.32 - idx * 0.04 });
      });
      return () => {
        puffs.forEach((node) => gsap.killTweensOf(node));
      };
    }

    const timelines = puffs.map((node, idx) => {
      const cfg = SMOKE_PUFFS[idx] ?? SMOKE_PUFFS[0];
      const tl = gsap.timeline({ repeat: -1, delay: cfg.delay });
      tl.fromTo(
        node,
        { x: 0, y: 0, scale: 0.45, opacity: 0, transformOrigin: '50% 50%' },
        {
          x: cfg.driftX * 0.4,
          y: -26,
          scale: 0.95,
          opacity: 0.48,
          duration: cfg.duration * 0.35,
          ease: 'power1.out',
        }
      ).to(node, {
        x: cfg.driftX,
        y: -78,
        scale: 1.55,
        opacity: 0,
        duration: cfg.duration * 0.65,
        ease: 'power1.inOut',
      });
      return tl;
    });

    return () => {
      timelines.forEach((tl) => tl.kill());
      puffs.forEach((node) => gsap.killTweensOf(node));
    };
  }, [hudState.status]);

  // Initialize stage measurements and restart mission
  const resetGame = useCallback((targetLevel: 1 | 2 | 3 = 1) => {
    crashOffsetXRef.current = 0;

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
    if (explosionRef.current) {
      gsap.killTweensOf(explosionRef.current);
      gsap.set(explosionRef.current, { opacity: 0 });
    }
    if (explosionFlashRef.current) {
      gsap.killTweensOf(explosionFlashRef.current);
    }
    if (explosionShockwaveRef.current) {
      gsap.killTweensOf(explosionShockwaveRef.current);
    }
    if (fireballOuterRef.current) {
      gsap.killTweensOf(fireballOuterRef.current);
    }
    if (fireballInnerRef.current) {
      gsap.killTweensOf(fireballInnerRef.current);
    }
    if (sparksRef.current) {
      Array.from(sparksRef.current.children).forEach((node) => gsap.killTweensOf(node));
    }
    if (stageRef.current) {
      gsap.killTweensOf(stageRef.current);
      gsap.set(stageRef.current, { x: 0, y: 0 });
    }

    const stage = stageRef.current;
    const width = stage ? stage.clientWidth : 800;
    const height = stage ? stage.clientHeight : 600;
    const groundY = getLunarSurfaceGroundY(width, height);
    const padGroundY = getLandingPadGroundY(width, height);
    const isLevel2 = targetLevel === 2;
    const isLevel3 = targetLevel === 3;
    const startX = isLevel2 ? width * 0.68 : isLevel3 ? width * 0.32 : width * 0.5;
    const startY = isLevel2 || isLevel3 ? padGroundY : height * 0.32;
    const startScrollX = isLevel2
      ? (PAD_1_WORLD_FACTOR * width - width * 0.68) / 0.8
      : isLevel3
        ? (PAD_2_WORLD_FACTOR * width - width * 0.32) / 0.8
        : 0;
    wasNearFloatingPadRef.current = targetLevel === 1;

    physicsRef.current = {
      shipX: startX,
      shipY: startY,
      sideVelocity: 0,
      verticalVelocity: 0,
      worldScrollX: startScrollX,
      fuel: initialFuel,
      level: targetLevel,
      status: 'flying',
      controls: { left: false, right: false, thrust: false },
      stageWidth: width,
      stageHeight: height,
      initialized: true,
      lastImpactVy: 0,
      lastImpactVx: 0,
      tumbling: false,
      tumbleAngle: 0,
      tumbleDirection: 1,
    };

    setControls({ left: false, right: false, thrust: false });
    clearStagePointer();

    setHudState({
      sideVelocity: 0,
      verticalVelocity: 0,
      altitude: isLevel2 || isLevel3 ? 0 : Math.max(0, Math.round(groundY - startY)),
      fuel: initialFuel,
      level: targetLevel,
      status: 'flying',
      worldScrollX: startScrollX,
      isThrusting: false,
      isSteeringLeft: false,
      isSteeringRight: false,
      isZoomingLeft: false,
      isZoomingRight: false,
      shipLeft: (startX / Math.max(1, width)) * 100,
      shipTop: (startY / Math.max(1, height)) * 100,
      rotation: 0,
    });
    setGameSessionId((prev) => prev + 1);
  }, [initialFuel, clearStagePointer]);

  // Advance from Level 1 touchdown on Pad 01 to Level 2 takeoff with full fuel
  const startLevel2 = useCallback(() => {
    const p = physicsRef.current;
    p.fuel = initialFuel;
    p.level = 2;
    p.status = 'flying';
    p.sideVelocity = 0;
    p.verticalVelocity = 0;
    p.tumbling = false;
    p.tumbleAngle = 0;
    p.tumbleDirection = 1;
    p.controls = { left: false, right: false, thrust: false };
    wasNearFloatingPadRef.current = false;

    setControls({ left: false, right: false, thrust: false });
    clearStagePointer();

    setHudState((prev) => ({
      ...prev,
      sideVelocity: 0,
      verticalVelocity: 0,
      altitude: 0,
      fuel: initialFuel,
      level: 2,
      status: 'flying',
      isThrusting: false,
      isSteeringLeft: false,
      isSteeringRight: false,
      isZoomingLeft: false,
      isZoomingRight: false,
      rotation: 0,
    }));
    setGameSessionId((prev) => prev + 1);
  }, [initialFuel, clearStagePointer]);

  // Advance from Level 2 touchdown on Pad 02 to Level 3 takeoff with full fuel
  const startLevel3 = useCallback(() => {
    const p = physicsRef.current;
    p.fuel = initialFuel;
    p.level = 3;
    p.status = 'flying';
    p.sideVelocity = 0;
    p.verticalVelocity = 0;
    p.tumbling = false;
    p.tumbleAngle = 0;
    p.tumbleDirection = 1;
    p.controls = { left: false, right: false, thrust: false };
    wasNearFloatingPadRef.current = false;

    setControls({ left: false, right: false, thrust: false });
    clearStagePointer();

    setHudState((prev) => ({
      ...prev,
      sideVelocity: 0,
      verticalVelocity: 0,
      altitude: 0,
      fuel: initialFuel,
      level: 3,
      status: 'flying',
      isThrusting: false,
      isSteeringLeft: false,
      isSteeringRight: false,
      isZoomingLeft: false,
      isZoomingRight: false,
      rotation: 0,
    }));
    setGameSessionId((prev) => prev + 1);
  }, [initialFuel, clearStagePointer]);

  const startGame = useCallback(
    (initialControls?: Partial<ControlState>) => {
      if (physicsRef.current.status !== 'ready') return;

      const stage = stageRef.current;
      const width = stage ? stage.clientWidth : 800;
      const height = stage ? stage.clientHeight : 600;
      const groundY = getLunarSurfaceGroundY(width, height);
      const startY = height * 0.32;
      const nextControls: ControlState = {
        left: Boolean(initialControls?.left),
        right: Boolean(initialControls?.right),
        thrust: Boolean(initialControls?.thrust),
        up: Boolean(initialControls?.up ?? initialControls?.thrust),
        down: false,
      };

      physicsRef.current.shipX = width * 0.5;
      physicsRef.current.shipY = startY;
      physicsRef.current.sideVelocity = 0;
      physicsRef.current.verticalVelocity = 0;
      physicsRef.current.worldScrollX = 0;
      physicsRef.current.fuel = initialFuel;
      physicsRef.current.status = 'flying';
      physicsRef.current.controls = nextControls;
      physicsRef.current.stageWidth = width;
      physicsRef.current.stageHeight = height;
      physicsRef.current.initialized = true;
      physicsRef.current.tumbling = false;
      physicsRef.current.tumbleAngle = 0;
      physicsRef.current.tumbleDirection = 1;
      wasNearFloatingPadRef.current = true;

      setControls(nextControls);
      clearStagePointer();

      setHudState((prev) => ({
        ...prev,
        sideVelocity: 0,
        verticalVelocity: 0,
        altitude: Math.max(0, Math.round(groundY - startY)),
        fuel: initialFuel,
        status: 'flying',
        worldScrollX: 0,
        isThrusting: nextControls.thrust,
        isSteeringLeft: nextControls.left,
        isSteeringRight: nextControls.right,
        isZoomingLeft: false,
        isZoomingRight: false,
        shipLeft: 50,
        shipTop: 32,
        rotation: 0,
      }));
      setGameSessionId((prev) => prev + 1);
    },
    [initialFuel, clearStagePointer]
  );
  startGameRef.current = startGame;

  // Reset menu selection to primary button whenever ready, won, or crashed modal opens
  useEffect(() => {
    if (
      hudState.status === 'ready' ||
      hudState.status === 'won' ||
      hudState.status === 'crashed'
    ) {
      setMenuSelection('primary');
    }
  }, [hudState.status]);

  // Track stage dimensions so the floating space pad aligns pixel-for-pixel with physics
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const syncSize = () => {
      const w = el.clientWidth || 800;
      const h = el.clientHeight || 600;
      setStageSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
    };
    syncSize();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Keyboard navigation for ready (PLAY / EXIT), won (LEVEL 2 / LEVEL 3 / EXIT), and crashed (RETRY? / EXIT) modals
  useEffect(() => {
    if (
      hudState.status !== 'ready' &&
      hudState.status !== 'landed' &&
      hudState.status !== 'crashed' &&
      hudState.status !== 'won'
    ) {
      return;
    }

    const hasExitMenu =
      hudState.status === 'ready' ||
      (hudState.status === 'won' && hudState.level === 3) ||
      hudState.status === 'crashed';

    if (hudState.status === 'won' && hudState.level < 3) {
      return;
    }
    if (hasExitMenu && menuSelection === 'exit') {
      exitLinkRef.current?.focus({ preventScroll: true });
    } else if (hudState.status === 'ready') {
      startButtonRef.current?.focus({ preventScroll: true });
    } else {
      restartButtonRef.current?.focus({ preventScroll: true });
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (hudState.status === 'ready') {
        const targetTag = (e.target as HTMLElement | null)?.tagName;
        if (!targetTag || !['INPUT', 'TEXTAREA'].includes(targetTag)) {
          if (
            e.key === ' ' ||
            e.key === 'Space' ||
            e.key === 'ArrowUp' ||
            e.key === 'KeyW' ||
            e.key === 'w' ||
            e.key === 'W'
          ) {
            e.preventDefault();
            startGame({ thrust: true, up: true });
            return;
          }
          if (e.key === 'ArrowLeft' || e.key === 'KeyA' || e.key === 'a' || e.key === 'A') {
            e.preventDefault();
            startGame({ left: true });
            return;
          }
          if (e.key === 'ArrowRight' || e.key === 'KeyD' || e.key === 'd' || e.key === 'D') {
            e.preventDefault();
            startGame({ right: true });
            return;
          }
        }
      }

      if (
        hasExitMenu &&
        (e.key === 'ArrowUp' ||
          e.key === 'ArrowDown' ||
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight')
      ) {
        e.preventDefault();
        setMenuSelection((prev) => (prev === 'primary' ? 'exit' : 'primary'));
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (hasExitMenu && menuSelection === 'exit') {
          triggerExit();
        } else if (hudState.status === 'ready') {
          startGame();
        } else if (hudState.status === 'won' && hudState.level === 1) {
          startLevel2();
        } else if (hudState.status === 'won' && hudState.level === 2) {
          startLevel3();
        } else {
          resetGame(1);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onComplete?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    hudState.status,
    hudState.level,
    menuSelection,
    startGame,
    startLevel2,
    startLevel3,
    resetGame,
    triggerExit,
    onComplete,
  ]);

  // Auto-progress from Level 1 -> Level 2 and Level 2 -> Level 3 without requiring a click
  useEffect(() => {
    if (hudState.status !== 'won' || hudState.level >= 3) return;

    const timer = window.setTimeout(() => {
      if (hudState.level === 1) {
        startLevel2();
      } else if (hudState.level === 2) {
        startLevel3();
      }
    }, 1350);

    return () => window.clearTimeout(timer);
  }, [hudState.status, hudState.level, startLevel2, startLevel3]);

  // Clear active stage pointer whenever flight ends
  useEffect(() => {
    if (hudState.status !== 'flying') {
      clearStagePointer();
    }
  }, [hudState.status, clearStagePointer]);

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
        const ptr = stagePointerRef.current;

        // Evaluate continuous stage tap-and-hold vector relative to vehicle centre
        let pointerLeft = false;
        let pointerRight = false;
        let pointerThrust = false;

        if (ptr.active && !p.tumbling) {
          const dx = ptr.x - p.shipX;
          const dy = ptr.y - p.shipY;
          const horizontalDeadzone = Math.max(24, p.stageWidth * 0.035);
          if (dx < -horizontalDeadzone) {
            pointerLeft = true;
          } else if (dx > horizontalDeadzone) {
            pointerRight = true;
          }
          if (dy < 12) {
            pointerThrust = true;
          }
        }

        if (
          lastPointerControlsRef.current.left !== pointerLeft ||
          lastPointerControlsRef.current.right !== pointerRight ||
          lastPointerControlsRef.current.thrust !== pointerThrust
        ) {
          lastPointerControlsRef.current = {
            left: pointerLeft,
            right: pointerRight,
            thrust: pointerThrust,
          };
          setPointerVisualControls({
            left: pointerLeft,
            right: pointerRight,
            thrust: pointerThrust,
          });
        }

        const effectiveLeft = ctrl.left || pointerLeft;
        const effectiveRight = ctrl.right || pointerRight;
        const effectiveThrust = ctrl.thrust || (ctrl.up ?? false) || pointerThrust;

        // 1. Horizontal Acceleration & Option B Velocity Decay (Requires fuel & control)
        const hasFuel = p.fuel > 0;
        const canControl = !p.tumbling;
        if (canControl && effectiveLeft && hasFuel) {
          p.sideVelocity = Math.max(MIN_SIDE_VELOCITY, p.sideVelocity - SIDE_ACCEL);
          p.fuel = Math.max(0, p.fuel - HORIZONTAL_FUEL_BURN_RATE);
        } else if (canControl && effectiveRight && hasFuel) {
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

        const wantsThrust = effectiveThrust;
        let thrusting = false;

        if (canControl && wantsThrust && hasFuel) {
          p.verticalVelocity += THRUST_ACCEL;
          p.fuel = Math.max(0, p.fuel - FUEL_BURN_RATE);
          thrusting = true;
        }

        p.verticalVelocity = Math.max(MIN_VY, Math.min(MAX_VY, p.verticalVelocity));

        // 3. Horizontal Travel & Parallax Camera Boundary Tracking
        const leftBoundary = p.stageWidth * 0.32;
        const rightBoundary = p.stageWidth * 0.68;
        // Bounded mission space: Pad 01 is at 1.35x; Level 2 Pad 02 is at -0.2x; Floating Pad 00 is at 0.5x
        const maxWorldScroll = ((PAD_1_WORLD_FACTOR + 0.4) * p.stageWidth) / 0.8;
        const minWorldScroll = p.level >= 2 ? ((PAD_2_WORLD_FACTOR - 0.5) * p.stageWidth) / 0.8 : 0;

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
          if (p.worldScrollX > minWorldScroll) {
            p.worldScrollX = Math.max(minWorldScroll, p.worldScrollX + p.sideVelocity);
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
        const pad0ScreenX = PAD_0_WORLD_FACTOR * p.stageWidth - p.worldScrollX * 0.8;
        const pad1ScreenX = PAD_1_WORLD_FACTOR * p.stageWidth - p.worldScrollX * 0.8;
        const pad2ScreenX = PAD_2_WORLD_FACTOR * p.stageWidth - p.worldScrollX * 0.8;
        const padWidth = Math.min(360, Math.max(240, p.stageWidth * 0.30));
        // Generous landing bullseye tolerance across the pad deck
        const padTolerance = padWidth * 0.65;
        const floatingPadGroundY = getFloatingPadMetrics(p.stageWidth, p.stageHeight).groundY;
        const isOnFloatingPadX = Math.abs(p.shipX - pad0ScreenX) <= padTolerance;
        const isOnPad1 = Math.abs(p.shipX - pad1ScreenX) <= padTolerance;
        const isOnPad2 = p.level >= 2 && Math.abs(p.shipX - pad2ScreenX) <= padTolerance;
        const isOnAnyLunarPad = isOnPad1 || isOnPad2;
        const isOnTargetLunarPad =
          (p.level === 1 && isOnPad1) || (p.level === 2 && isOnPad2);
        const surfaceY = isOnAnyLunarPad
          ? getLandingPadGroundY(p.stageWidth, p.stageHeight)
          : groundY;

        const nextY = p.shipY + p.verticalVelocity;
        const recoveryY = Math.min(p.stageHeight * 0.5, surfaceY - 1);

        // Bounce the floating space pad when the vehicle leaves its vicinity
        const isNearFloatingPad =
          isOnFloatingPadX && Math.abs(p.shipY - floatingPadGroundY) <= 56;
        if (wasNearFloatingPadRef.current && !isNearFloatingPad) {
          wasNearFloatingPadRef.current = false;
          setFloatingPadBounceKey((k) => k + 1);
        } else if (isNearFloatingPad) {
          wasNearFloatingPadRef.current = true;
        }

        const wasAboveFloatingPad = p.shipY <= floatingPadGroundY + 8;
        const isLandingOnFloatingPad =
          isOnFloatingPadX &&
          wasAboveFloatingPad &&
          nextY >= floatingPadGroundY &&
          p.verticalVelocity >= 0;

        if (nextY < minY && !p.tumbling) {
          // Ceiling impact: lose control and tumble spinning down to halfway down the screen
          p.shipY = minY;
          p.tumbling = true;
          p.tumbleAngle = 0;
          p.tumbleDirection = p.sideVelocity < 0 ? -1 : 1;
          p.verticalVelocity = Math.max(2.2, Math.abs(p.verticalVelocity) * 0.5);
        } else if (p.tumbling && nextY >= recoveryY && nextY < surfaceY) {
          // Arrived halfway down: right the vehicle and restore normal control
          p.shipY = recoveryY;
          p.tumbling = false;
          p.tumbleAngle = 0;
          p.verticalVelocity = Math.min(p.verticalVelocity, 2.5);
        } else if (isLandingOnFloatingPad) {
          p.tumbling = false;
          p.tumbleAngle = 0;
          p.shipY = floatingPadGroundY;
          p.lastImpactVy = p.verticalVelocity;
          p.lastImpactVx = p.sideVelocity;

          const isSafeSpeed =
            p.verticalVelocity <= SAFE_LANDING_MAX_VY &&
            Math.abs(p.sideVelocity) <= SAFE_LANDING_MAX_VX;
          const hasLandingFuel = p.fuel > 0;

          if (p.level === 3 && isSafeSpeed && hasLandingFuel) {
            p.status = 'won';
            p.verticalVelocity = 0;
            p.sideVelocity = 0;
            thrusting = false;
            setHudState((prev) => ({
              ...prev,
              status: 'won',
              isThrusting: false,
              isSteeringLeft: false,
              isSteeringRight: false,
              isZoomingLeft: false,
              isZoomingRight: false,
            }));
          } else if (p.level < 3 && isSafeSpeed) {
            // Rest safely on the floating space pad before taking off
            p.verticalVelocity = 0;
            p.sideVelocity *= SIDE_DECAY;
            if (Math.abs(p.sideVelocity) < 0.04) {
              p.sideVelocity = 0;
            }
          } else {
            const impactVy = p.verticalVelocity;
            const impactVx = p.sideVelocity;
            p.status = 'crashing';
            p.verticalVelocity = 0;
            p.sideVelocity = 0;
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
        } else if (nextY >= surfaceY) {
          p.tumbling = false;
          p.tumbleAngle = 0;
          p.shipY = surfaceY;
          p.lastImpactVy = p.verticalVelocity;
          p.lastImpactVx = p.sideVelocity;

          const isSafeSpeed =
            p.verticalVelocity <= SAFE_LANDING_MAX_VY &&
            Math.abs(p.sideVelocity) <= SAFE_LANDING_MAX_VX;

          const hasLandingFuel = p.fuel > 0;

          // Goal of the level: Land safely on the target pad before fuel runs out!
          if (isOnTargetLunarPad && isSafeSpeed && hasLandingFuel) {
            p.status = 'won';
            p.verticalVelocity = 0;
            p.sideVelocity = 0;
            thrusting = false;
            playSound('jingles/levelup', { volume: 0.8 });
            // Instantly shut off all thrusters and steering on successful touchdown
            setHudState((prev) => ({
              ...prev,
              status: 'won',
              isThrusting: false,
              isSteeringLeft: false,
              isSteeringRight: false,
              isZoomingLeft: false,
              isZoomingRight: false,
            }));
          } else if (
            ((p.level === 2 && isOnPad1) || (p.level === 3 && isOnPad2)) &&
            isSafeSpeed
          ) {
            // Resting safely on the departure lunar pad before/after takeoff
            p.verticalVelocity = 0;
            p.sideVelocity *= SIDE_DECAY;
            if (Math.abs(p.sideVelocity) < 0.04) {
              p.sideVelocity = 0;
            }
          } else {
            // Unsafe touchdown (missed pad, excessive speed, or fuel exhaustion):
            // initiate programmatic crash animation sequence
            const impactVy = p.verticalVelocity;
            const impactVx = p.sideVelocity;
            p.status = 'crashing';
            p.verticalVelocity = 0;
            p.sideVelocity = 0;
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

        if (p.tumbling) {
          p.tumbleAngle = (p.tumbleAngle + p.tumbleDirection * 18) % 360;
        }

        // 5. Update UI HUD State
        const altitude = Math.max(0, Math.round(surfaceY - p.shipY));
        const rotation = p.tumbling
          ? p.tumbleAngle
          : (p.sideVelocity / MAX_SIDE_VELOCITY) * 12;
        const isSteeringLeft = Boolean(
          !p.tumbling && effectiveLeft && p.status === 'flying' && hasFuel
        );
        const isSteeringRight = Boolean(
          !p.tumbling && effectiveRight && p.status === 'flying' && hasFuel
        );
        // Swapped speed line indications per directive:
        const isZoomingRight = Boolean(
          !p.tumbling && p.status === 'flying' && p.sideVelocity >= MAX_SIDE_VELOCITY - 0.1
        );
        const isZoomingLeft = Boolean(
          !p.tumbling && p.status === 'flying' && p.sideVelocity <= MIN_SIDE_VELOCITY + 0.1
        );

        setHudState({
          sideVelocity: Math.round(p.sideVelocity * 10) / 10,
          verticalVelocity: Math.round(p.verticalVelocity * 10) / 10,
          altitude,
          fuel: Math.round(p.fuel),
          level: p.level,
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
    };
  }, [interactive]);

  const fuelPercent = hudState.fuel;
  const isLowFuel = fuelPercent > 0 && fuelPercent < 20;
  const floatingPadMetrics = getFloatingPadMetrics(stageSize.width, stageSize.height);
  const floatingPadTop = floatingPadMetrics.containerTop;
  const level3SignpostDx = (PAD_0_WORLD_FACTOR - 0.05) * stageSize.width;
  const level3SignpostBoardY = stageSize.height - 40 - 137;
  const level3SignpostDy = floatingPadMetrics.deckTopY - level3SignpostBoardY;
  const level3SignpostAngle =
    Math.round(Math.atan2(level3SignpostDy, level3SignpostDx) * (180 / Math.PI) * 10) / 10;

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
          {/* Guide Signpost 1: Sproings up on Screen 1 pointing right (Level 1 only) */}
          {showSignpost && hudState.level === 1 && (
            <ComedySignpost
              text={signpostText}
              direction="right"
              left="72%"
              scrollOffset={hudState.worldScrollX}
              playAnimationInTest={playAnimationInTest}
              triggerKey={gameSessionId}
            />
          )}

          {/* Guide Signpost 2: To the left of Pad 01 (Level 2 points left to Pad 02) */}
          {showSignpost && hudState.level === 2 && (
            <ComedySignpost
              text="THIS WAY"
              direction="left"
              left="100%"
              scrollOffset={hudState.worldScrollX}
              playAnimationInTest={playAnimationInTest}
              triggerKey={gameSessionId}
            />
          )}
          {/* Level 2 Guide Signpost: Pointing left towards Pad 02 at -20% */}
          {showSignpost && hudState.level === 2 && (
            <ComedySignpost
              text="Fly left"
              direction="left"
              left="55%"
              scrollOffset={hudState.worldScrollX}
              playAnimationInTest={playAnimationInTest}
              triggerKey={gameSessionId}
            />
          )}
          {/* Level 3 Guide Signpost: Pointing up-right towards Floating Space Pad at 50% */}
          {showSignpost && hudState.level === 3 && (
            <ComedySignpost
              text="Back to base"
              direction="right"
              boardAngle={level3SignpostAngle}
              left="5%"
              scrollOffset={hudState.worldScrollX}
              playAnimationInTest={playAnimationInTest}
              triggerKey={gameSessionId}
            />
          )}
        </Moonscape>

        {/* Original Floating Space Landing Pad: Anchored under the start vehicle (at 50%); final target in Level 3 */}
        <LandingPad
          left={`${PAD_0_WORLD_FACTOR * 100}%`}
          top={`${floatingPadTop}px`}
          floating
          bounceKey={floatingPadBounceKey}
          padNumber="00"
          label="HOME PAD"
          scrollOffset={hudState.worldScrollX}
          isWon={hudState.status === 'won' && hudState.level === 3}
        />

        {/* Spaceport Landing Pad 01: Anchored on adjacent Screen 2 (at 135%) */}
        <LandingPad
          left={`${PAD_1_WORLD_FACTOR * 100}%`}
          padNumber="01"
          label="PAD 1"
          scrollOffset={hudState.worldScrollX}
          isWon={hudState.status === 'won' && hudState.level === 1}
        />

        {/* Level 2 Spaceport Landing Pad 02: Anchored to the left past Screen 1 (at -20%) */}
        {hudState.level >= 2 && (
          <LandingPad
            left={`${PAD_2_WORLD_FACTOR * 100}%`}
            padNumber="02"
            label="PAD 2"
            scrollOffset={hudState.worldScrollX}
            isWon={hudState.status === 'won' && hudState.level === 2}
          />
        )}

        {/* Stage Vector Tap-and-Hold Control Surface (zIndex 25: above moonscape/vehicle, below HUD buttons) */}
        {interactive && hudState.status === 'flying' && (
          <>
            <div
              data-testid="timemachine-touch-surface"
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerEnd}
              onPointerCancel={handleStagePointerEnd}
              onLostPointerCapture={handleStagePointerEnd}
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 25,
                touchAction: 'none',
                userSelect: 'none',
                WebkitUserSelect: 'none',
                cursor: 'crosshair',
              }}
            />
            <div
              ref={touchReticleRef}
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: '44px',
                height: '44px',
                borderRadius: '9999px',
                border: '2px solid rgba(74, 222, 128, 0.78)',
                backgroundColor: 'rgba(74, 222, 128, 0.14)',
                boxShadow: '0 0 16px rgba(74, 222, 128, 0.35)',
                pointerEvents: 'none',
                zIndex: 26,
                opacity: 0,
                transform: 'translate3d(-999px, -999px, 0) translate(-50%, -50%)',
                transition: 'opacity 0.1s ease',
              }}
            />
          </>
        )}

        {/* Share Button: Bottom-right (left of sound toggle when hosted in GameMenu) */}
        <div
          style={{
            position: 'absolute',
            bottom: 'clamp(12px, 2vh, 20px)',
            right: shareRightOffset ?? 'clamp(12px, 2vw, 24px)',
            zIndex: 36,
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <ShareBtn
            size="fat"
            tone="dark"
            title="Time Machine"
            description="Interactive lunar lander stage with vector graphics, physics, and retro audio."
            image="/timemachine-og.png"
          />
        </div>

        {/* Time Machine Logo Crest: Positioned at the top of the stage */}
        <div
          data-testid="timemachine-logo-header"
          style={{
            position: 'absolute',
            top: 'clamp(16px, 3vh, 28px)',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'clamp(210px, 36vw, 300px)',
            zIndex: 35,
            pointerEvents: 'none',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <TimemachineLogo width="100%" height="auto" />
        </div>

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
            transition: 'none',
          }}
        >
          {/* Impact Dust Cloud (triggers on crash impact) */}
          <CrashDustCloud
            cloudRef={dustCloudRef}
            leftRef={dustLeftRef}
            rightRef={dustRightRef}
            isDark={isDark}
          />

          {/* Impact Explosion Burst (triggers on crash impact) */}
          <CrashExplosion
            explosionRef={explosionRef}
            flashRef={explosionFlashRef}
            shockwaveRef={explosionShockwaveRef}
            fireballOuterRef={fireballOuterRef}
            fireballInnerRef={fireballInnerRef}
            sparksRef={sparksRef}
          />

          {/* Subtle rising smoke plume once crashed and lying on its side */}
          {hudState.status === 'crashed' && (
            <CrashSmoke
              puffsRef={smokePuffsRef}
              offsetX={crashOffsetXRef.current}
              isDark={isDark}
            />
          )}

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
                  hudState.status === 'flying' && hudState.isThrusting
                }
                isSteeringLeft={
                  hudState.status === 'flying' && hudState.isSteeringLeft
                }
                isSteeringRight={
                  hudState.status === 'flying' && hudState.isSteeringRight
                }
                isZoomingLeft={
                  hudState.status === 'flying' && hudState.isZoomingLeft
                }
                isZoomingRight={
                  hudState.status === 'flying' && hudState.isZoomingRight
                }
                isLanded={hudState.status === 'landed' || hudState.status === 'won'}
                theme={theme}
                mode={mode}
                colors={colors}
                onDark={onDark}
                inverted={inverted}
                tone={tone}
                avatar={selectedAvatar}
                onVehicleClick={handleVehicleClick}
              />
            </svg>
          </div>
        </div>

        {/* 3.5. Ready / Start Gate: Green PLAY & EXIT Modal */}
        {interactive && hudState.status === 'ready' && (
          <div
            role="dialog"
            aria-label="Start Mission"
            style={{
              position: 'absolute',
              top: '62%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 40,
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '8px',
              padding: '20px 28px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
              textAlign: 'center',
            }}
          >
            <button
              ref={startButtonRef}
              type="button"
              autoFocus
              data-testid="timemachine-start-message"
              aria-label="Play"
              onClick={() => startGame()}
              onMouseEnter={() => setMenuSelection('primary')}
              onFocus={() => setMenuSelection('primary')}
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
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxSizing: 'border-box',
                cursor: 'pointer',
                outline: menuSelection === 'primary' ? '2px solid #FFFFFF' : 'none',
                outlineOffset: '3px',
                boxShadow: '2px 2px 0px 0px #2A2A2A',
              }}
            >
              PLAY
            </button>
            <a
              ref={exitLinkRef}
              href="/"
              target="_self"
              onClick={handleExit}
              onMouseEnter={() => setMenuSelection('exit')}
              onFocus={() => setMenuSelection('exit')}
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
              }}
            >
              EXIT
            </a>
          </div>
        )}

        {/* 4. Touchdown Victory Modal (Level 1 & 2) or Full Game Complete Celebration (Level 3) */}
        {hudState.status === 'won' && hudState.level === 3 && (
          <GameCompleteCelebration
            fuelPercent={hudState.fuel}
            menuSelection={menuSelection}
            onMenuSelectionChange={setMenuSelection}
            onPlayAgain={() => resetGame(1)}
            onExit={handleExit}
            restartButtonRef={restartButtonRef}
            exitLinkRef={exitLinkRef}
          />
        )}

        {hudState.status === 'won' && hudState.level < 3 && (
          <div
            data-testid="timemachine-level-complete-banner"
            role="status"
            aria-live="polite"
            style={{
              position: 'absolute',
              top: '28%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 40,
              backgroundColor: 'rgba(2, 6, 23, 0.88)',
              border: '2px solid #22C55E',
              borderRadius: '10px',
              padding: '14px 24px',
              boxShadow: '0 0 24px rgba(34, 197, 94, 0.35), 0 12px 32px rgba(0, 0, 0, 0.7)',
              textAlign: 'center',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                color: '#FCFF20',
                fontWeight: 900,
                fontSize: '18px',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              {hudState.level === 1 ? 'LEVEL 1 COMPLETE' : 'LEVEL 2 COMPLETE'}
            </div>
            <div
              style={{
                marginTop: '4px',
                color: '#86EFAC',
                fontWeight: 700,
                fontSize: '12px',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
              }}
            >
              {hudState.level === 1 ? 'NEXT: PAD 02' : 'NEXT: HOME PAD'}
            </div>
          </div>
        )}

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
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '8px',
              padding: '20px 28px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
              textAlign: 'center',
            }}
          >
            <button
              ref={restartButtonRef}
              type="button"
              autoFocus
              onClick={() => resetGame(1)}
              onMouseEnter={() => setMenuSelection('primary')}
              onFocus={() => setMenuSelection('primary')}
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
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxSizing: 'border-box',
                cursor: 'pointer',
                outline: menuSelection === 'primary' ? '2px solid #FFFFFF' : 'none',
                outlineOffset: '3px',
                boxShadow: '2px 2px 0px 0px #2A2A2A',
              }}
            >
              RETRY?
            </button>
            <a
              ref={exitLinkRef}
              href="/"
              target="_self"
              onClick={handleExit}
              onMouseEnter={() => setMenuSelection('exit')}
              onFocus={() => setMenuSelection('exit')}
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
              }}
            >
              EXIT
            </a>
          </div>
        )}

        {/* 5. Minimalist On-Screen Control Cluster (3-Button cluster directly above Fuel Gauge, bottom-centre) */}
        {interactive && hudState.status === 'flying' && (
          <div
            style={{
              position: 'absolute',
              bottom: 'clamp(8px, 1.2vh, 14px)',
              left: '50%',
              transform: 'translateX(-50%) scale(0.8)',
              transformOrigin: 'bottom center',
              zIndex: 35,
              pointerEvents: 'auto',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              width: 'auto',
              maxWidth: 'calc(100% - 32px)',
            }}
          >
            <TimemachineControls
              controls={{
                left: controls.left || pointerVisualControls.left,
                right: controls.right || pointerVisualControls.right,
                thrust: controls.thrust || pointerVisualControls.thrust,
                up: (controls.up ?? false) || pointerVisualControls.thrust,
                down: controls.down,
              }}
              onControlChange={handleControlChange}
              fuel={hudState.fuel}
              disabled={false}
            />

            {/* Centered Fuel Tank Gauge at the bottom */}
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
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  color: '#4ADE80',
                  paddingRight: '6px',
                  borderRight: '1px solid rgba(255, 255, 255, 0.2)',
                }}
              >
                LVL {hudState.level}
              </span>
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
