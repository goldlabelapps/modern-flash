import { useEffect, useId, useRef, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { CogsMovieClip } from './CogsMovieClip';
import { ClocksMovieClip } from './ClocksMovieClip';
import { ZapsMovieClip } from './ZapsMovieClip';
import { PuffsMovieClip } from './PuffsMovieClip';
import {
  resolveTimemachineColors,
  type TimemachineTheme,
  type TimemachineTone,
  type TimemachineColors,
} from './types';

export interface TimemachineVehicleProps {
  playAnimationInTest?: boolean;
  className?: string;
  style?: CSSProperties;
  /**
   * Theme mode ('light' | 'dark') or custom color palette object.
   * When 'dark', automatically inverts vehicle colors for high contrast against dark backgrounds.
   * Default: 'light'.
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
  /** Active state for bottom vertical thrust clouds (Space / Up / Touch Thrust). */
  isThrusting?: boolean;
  /** Active state for leftward steering thruster puff (Left arrow / A / Touch Left). */
  isSteeringLeft?: boolean;
  /** Active state for rightward steering thruster puff (Right arrow / D / Touch Right). */
  isSteeringRight?: boolean;
  /** Active state for leftward zooming speed streaks (achieved max velocity to the right). */
  isZoomingLeft?: boolean;
  /** Active state for rightward zooming speed streaks (achieved max velocity to the left). */
  isZoomingRight?: boolean;
  /** Grounded landing state: sits firmly on lunar surface, settling hover bob. */
  isLanded?: boolean;
  /** Optional square avatar image URL (jpg, png, webp, gif, svg). Replaces pilot and controls when set. */
  avatar?: string | null;
  /** Optional click handler triggered when the time machine vehicle is clicked. */
  onVehicleClick?: () => void;
}

/**
 * Separated TimemachineVehicle component.
 *
 * Fully coordinated from Time Machine Animation.svg:
 * - Structural frame, struts, dish, and antenna.
 * - Pilot with micro-sway air response.
 * - Controls panel with levers and illuminated buttons.
 * - ClocksMovieClip (ticking temporal dials).
 * - CogsMovieClip (spinning meshed gear wheels).
 * - ZapsMovieClip (crackling electrical sparks around antenna).
 * - PuffsMovieClip (bottom bubble clouds, horizontal thrusters, speed zoom lines).
 * - Natural antigravity hovering and flight banking.
 */
export function TimemachineVehicle({
  playAnimationInTest = false,
  className = '',
  style,
  theme,
  mode,
  colors,
  onDark,
  inverted,
  tone,
  isThrusting = false,
  isSteeringLeft = false,
  isSteeringRight = false,
  isZoomingLeft = false,
  isZoomingRight = false,
  isLanded = false,
  avatar = null,
  onVehicleClick,
}: TimemachineVehicleProps) {
  const clipId = useId();
  const avatarClipId = `tm-avatar-clip-${clipId.replace(/:/g, '')}`;
  const resolved = resolveTimemachineColors({
    theme,
    mode,
    colors,
    onDark,
    inverted,
    tone,
  });
  const vehicleGroupRef = useRef<SVGGElement | null>(null);
  const pilotRef = useRef<SVGGElement | null>(null);

  const isTestEnv = process.env.NODE_ENV === 'test';
  const shouldAnimate = !isTestEnv || playAnimationInTest;

  useEffect(() => {
    if (!shouldAnimate || !vehicleGroupRef.current) return;

    if (isLanded) {
      gsap.to(vehicleGroupRef.current, {
        y: 0,
        rotation: 0,
        duration: 0.35,
        ease: 'power2.out',
      });
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Antigravity Hovering Bob: smooth vertical oscillation
      gsap.to(vehicleGroupRef.current, {
        y: '-=14',
        duration: 3.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // 2. Flight Banking Sway: gentle lateral tilt around center
      gsap.to(vehicleGroupRef.current, {
        rotation: 2.5,
        duration: 4.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        transformOrigin: '283px 181px',
      });

      // 3. Pilot micro-sway: natural response to inertial drift
      if (pilotRef.current) {
        gsap.to(pilotRef.current, {
          y: '+=2',
          duration: 1.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, vehicleGroupRef);

    return () => ctx.revert();
  }, [shouldAnimate, isLanded]);

  const isLight =
    onDark === false ||
    inverted === false ||
    tone === 'dark' ||
    theme === 'light' ||
    mode === 'light' ||
    colors === 'light';
  const activeThemeName = isLight ? 'light' : 'dark';

  return (
    <g
      ref={vehicleGroupRef}
      id="Time-Machine-Animation"
      data-testid="timemachine-vehicle"
      data-theme={activeThemeName}
      className={`will-change-transform ${className}`.trim()}
      style={{
        '--tm-primary': resolved.primary,
        '--tm-secondary': resolved.secondary,
        '--tm-tertiary': resolved.tertiary,
        '--tm-zap': resolved.zap,
        '--tm-puff': resolved.puff,
        '--tm-zoom': resolved.zoom,
        '--tm-accent': resolved.accent,
        '--tm-button-alt': resolved.buttonAlt,
        ...style,
      } as CSSProperties}
    >
      {/* 1. Bottom Bubble Clouds (Thrust Exhaust: Spacebar - rendered under vehicle chassis) */}
      <PuffsMovieClip
        layer="under"
        playAnimationInTest={playAnimationInTest}
        colors={resolved}
        isThrusting={isThrusting}
      />

      {/* 2. Main Time Machine Vehicle */}
      <g
        id="timemachine"
        data-testid="timemachine-assembly"
        transform="translate(-57, 0)"
        onClick={
          onVehicleClick
            ? (e) => {
                e.stopPropagation();
                onVehicleClick();
              }
            : undefined
        }
        onPointerDown={
          onVehicleClick
            ? (e) => {
                e.stopPropagation();
              }
            : undefined
        }
        style={
          onVehicleClick
            ? { pointerEvents: 'auto', cursor: 'pointer' }
            : undefined
        }
      >
        <g
          id="TimeMachine"
          data-testid="timemachine-core"
          transform="translate(315.982, 148.8539) rotate(-20) translate(-315.982, -148.8539)translate(222.1676, 25)"
        >
          {!avatar && (
            <>
              {/* Pilot Figure with micro-sway */}
              <g
                ref={pilotRef}
                id="man"
                data-testid="pilot-figure"
                transform="translate(89.191, 95)"
              >
        <path id="Fill-128" fill={resolved.primary} d="M28.2365799,8.31905073 C28.4157384,3.54981884 32.3953423,-0.171702898 37.1296988,0.00611594264 C41.8640552,0.184318841 45.5577681,4.19465217 45.3786097,8.96388406 C45.2032631,13.7331159 41.2236592,17.4550217 36.4893027,17.2768188 C31.7549463,17.0986159 28.0612334,13.0882826 28.2365799,8.31905073" fillRule="nonzero" />
        <path id="Fill-129" fill={resolved.secondary} d="M43.1295998,11.4437464 C39.0966295,12.6093623 33.9620255,9.95628986 33.9620255,9.95628986 C37.4918275,17.728471 43.1295998,11.4437464 43.1295998,11.4437464" fillRule="nonzero" />
        <path id="Fill-3" fill={resolved.primary} d="M44.8945007,18.6886159 L69.9309364,12.3362971 C70.8915304,12.0931884 70.7733621,9.93631884 70.1787087,8.28218116 L75.7631146,6.86577536 C76.3692037,6.71176812 76.7389562,6.09074638 76.5864809,5.47894203 C76.4301938,4.86713768 75.8164809,4.49575362 75.2065799,4.65014493 L65.4062334,7.13730435 L65.3109364,7.17225362 L45.5882631,12.1749928 C44.3532136,15.3131304 41.5209859,17.6339928 38.0293027,18.0879493 C37.5108869,18.1551594 36.9810354,18.178971 36.4549958,18.1593841 C33.9315304,18.0645217 31.5986592,16.9853188 29.8795007,15.1203333 C29.357273,14.5530797 28.9112829,13.9335942 28.5453423,13.2749348 L27.8630156,13.1896739 C27.5466295,13.1128623 27.207372,13.0848261 26.8643027,13.1190072 C24.8401938,13.316029 22.52257,14.6064638 20.3955403,16.1688116 C18.5010354,17.562942 16.7513819,19.1736812 15.4934611,20.418029 C10.6409364,18.5979783 4.99172846,17.1086014 2.18237203,18.6344638 C1.05786708,19.2458841 0.303114603,20.2605652 0.0591542073,21.4922391 C-0.268667575,23.1559783 0.798659158,24.7747826 2.45301559,25.1077609 C3.56989678,25.3320507 4.66390668,24.9122754 5.36148094,24.101913 C7.09588688,24.141087 11.3308869,25.3224493 15.1237087,26.864058 C15.4934611,27.0146087 15.8784611,27.0879638 16.2634611,27.0879638 C17.0906394,27.0879638 17.8987582,26.7496087 18.4857879,26.1193696 C19.4578176,25.0762681 20.59757,23.9836232 21.7449463,22.9808478 C22.4348968,22.3744203 23.1286592,21.8044783 23.7919265,21.2979058 L21.2608374,41.8231159 C21.2303423,42.0742899 21.2379661,42.3212391 21.2646493,42.5616594 C21.2760849,43.1196957 21.3790057,43.685413 21.6000948,44.2342319 L25.0041047,52.7799058 L41.7916295,43.8290507 L44.8945007,18.6886159" fillRule="nonzero" />
        <path id="Fill-4" fill={resolved.secondary} d="M34.2441047,23.2984638 L34.3889562,23.2055217 L34.8311344,20.7921014 L33.7447483,20.2882174 L32.6583621,19.7839493 L31.1259859,21.6934855 L31.1488572,21.8651594 C31.4233126,22.4481594 31.8883621,22.8902101 32.437273,23.1463768 C32.9899958,23.4017754 33.6227681,23.4674493 34.2441047,23.2984638" fillRule="nonzero" />
        <path id="Fill-5" fill={resolved.secondary} d="M30.4970255,23.0518986 C30.4665304,23.2562174 30.4436592,23.8672536 30.416976,24.0708043 C26.1057384,28.8146884 22.6559859,31.1946957 18.6077681,34.1949565 C18.6153918,36.1893696 17.4908869,40.0387826 17.4908869,40.0387826 C17.4908869,40.0387826 21.5695998,39.1377826 23.6203918,38.7203116 C26.566976,34.4972101 29.8566295,30.7699275 32.7612829,25.029413 C32.9671245,24.8796304 33.1729661,24.724471 33.3749958,24.565087 C32.3610354,24.5282174 31.0535601,24.0784855 30.4970255,23.0518986" fillRule="nonzero" />
          </g>

          {/* Controls, Levers & Buttons */}
          <g
            id="controls"
            data-testid="controls-panel"
            transform="translate(68.9963, 114.0877)"
          >
            <g
              id="buttons"
              data-testid="controls-buttons"
              transform="translate(68.7886, 26.0386)"
            >
            <polygon id="Fill-120" fill={resolved.buttonAlt} fillRule="nonzero" points="0 2.12985437 2.1447619 2.12985437 2.1447619 0 0 0" />
            <polygon id="Fill-121" fill={resolved.accent} fillRule="nonzero" points="4.0152381 2.12985437 6.15619048 2.12985437 6.15619048 0 4.0152381 0" />
            <polygon id="Fill-122" fill={resolved.buttonAlt} fillRule="nonzero" points="8.02666667 2.12985437 10.1714286 2.12985437 10.1714286 0 8.02666667 0" />
            <polygon id="Fill-123" fill={resolved.accent} fillRule="nonzero" points="12.0419048 2.12985437 14.1828571 2.12985437 14.1828571 0 12.0419048 0" />
            <polygon id="Fill-124" fill={resolved.accent} fillRule="nonzero" points="16.0533333 2.12985437 18.1980952 2.12985437 18.1980952 0 16.0533333 0" />
            <polygon id="Fill-125" fill={resolved.buttonAlt} fillRule="nonzero" points="20.0685714 2.12985437 22.2095238 2.12985437 22.2095238 0 20.0685714 0" />
            <polygon id="Fill-126" fill={resolved.buttonAlt} fillRule="nonzero" points="24.0838095 2.12985437 26.2247619 2.12985437 26.2247619 0 24.0838095 0" />
            <polygon id="Fill-127" fill={resolved.accent} fillRule="nonzero" points="28.0952381 2.12985437 30.24 2.12985437 30.24 0 28.0952381 0" />
            </g>
            <g
              id="levers"
              data-testid="controls-levers"
              transform="translate(8.9943, 0)"
              fill={resolved.primary}
            >
            <path id="Fill-88" d="M85.4285714,14.404439 C85.4285714,13.0102837 84.2895238,11.8804196 82.887619,11.8804196 C81.4857143,11.8804196 80.3504762,13.0102837 80.3504762,14.404439 C80.3504762,15.5346817 81.0971429,16.4911283 82.1257143,16.812973 L82.1257143,28.035507 L83.6495238,28.035507 L83.6495238,16.812973 C84.6819048,16.4911283 85.4285714,15.5346817 85.4285714,14.404439" />
            <path id="Fill-89" d="M76.1904762,14.404439 C76.1904762,13.0102837 75.0514286,11.8804196 73.6495238,11.8804196 C72.247619,11.8804196 71.112381,13.0102837 71.112381,14.404439 C71.112381,15.5346817 71.8590476,16.4911283 72.887619,16.812973 L72.887619,28.035507 L74.4114286,28.035507 L74.4114286,16.812973 C75.4438095,16.4911283 76.1904762,15.5346817 76.1904762,14.404439" />
            <path id="Fill-90" d="M17.9733333,6.86153609 C18.0380952,5.46927395 16.9561905,4.28715745 15.5580952,4.22165259 C14.1561905,4.15614774 12.967619,5.23224482 12.8990476,6.62450696 C12.8457143,7.75361376 13.5466667,8.74375939 14.5638095,9.11331279 L14.0304762,20.3237303 L15.5542857,20.3949147 L16.0838095,9.18449725 C17.127619,8.91111861 17.92,7.99064288 17.9733333,6.86153609" />
            <path id="Fill-91" d="M8.79238095,3.59197298 C9.38285714,2.32844871 8.83428571,0.826380746 7.56190476,0.237215698 C6.29333333,-0.351949351 4.78095238,0.194050649 4.18666667,1.45757492 C3.70666667,2.48179822 3.97714286,3.6627788 4.77333333,4.38711861 L0,14.5577885 L1.38285714,15.1976914 L6.15619048,5.02740016 C7.22666667,5.16901181 8.30857143,4.61619628 8.79238095,3.59197298" />
            </g>
        <path id="Fill-9" d="M2.45333333,4.78090502 L0,6.73241958 C6.93333333,14.2650992 18.8419048,21.5789244 32.0952381,27.2570215 L31.2152381,21.4410992 L2.45333333,4.78090502" fill={resolved.primary} />
        <path id="Fill-10" d="M48.4228571,33.2016817 C72.6628571,40.5287594 97.0552381,41.3678273 101.615238,28.9768079 C102.350476,26.9745555 102.96381,24.9567788 103.459048,22.9321866 L67.4057143,23.1449827 L48.4228571,33.2016817" fill={resolved.primary} />
          </g>
            </>
          )}

          {/* Main Chassis Frame, Dish, Antenna, Struts */}
          <g
            id="machine"
            data-testid="machine-chassis"
            transform="translate(0, 24)"
          >
        <path id="Fill-84" fill={resolved.secondary} d="M88.7283411,123.893388 C87.9046495,126.147102 85.4068807,127.305578 83.1531687,126.481197 C80.8956434,125.656816 79.7363736,123.162721 80.5600653,120.909007 C81.3875703,118.656054 83.8815257,117.497578 86.1390511,118.321578 C88.392763,119.145959 89.5520328,121.640435 88.7283411,123.893388" fillRule="nonzero" />
        <path id="Fill-85" fill={resolved.secondary} d="M131.262864,139.43434 C130.435359,141.687292 127.937591,142.845769 125.683879,142.021769 C123.430167,141.197769 122.267084,138.702911 123.094589,136.449959 C123.91828,134.196626 126.416049,133.03815 128.669761,133.86215 C130.927286,134.686531 132.086556,137.181007 131.262864,139.43434" fillRule="nonzero" />
        <path id="antenna" fill={resolved.primary} d="M151.874223,18.06634 C152.236495,18.1981496 152.640714,18.011102 152.77037,17.65034 C152.903838,17.2899591 152.716982,16.8872924 152.35471,16.7554829 L149.349761,15.6564353 L150.577672,12.2922448 C153.323311,12.5760543 156.015562,10.9901496 157.007043,8.28386386 C158.177753,5.08614957 156.53037,1.5459591 153.330937,0.37681624 C150.131505,-0.79270757 146.585055,0.851101954 145.414345,4.04881624 C144.422864,6.75510195 145.456292,9.70176862 147.736698,11.2537686 L146.504974,14.6179591 L143.496211,13.5192924 C143.137753,13.387102 142.733534,13.5745305 142.600065,13.9349115 C142.47041,14.2952924 142.657266,14.6979591 143.019538,14.8297686 L146.024487,15.9288162 L145.288503,17.9429115 L142.279741,16.8442448 C141.921282,16.7120543 141.517063,16.899102 141.383595,17.2598639 C141.25394,17.6202448 141.440795,18.0229115 141.799254,18.154721 L144.808017,19.2537686 L144.072033,21.2674829 L141.06327,20.1688162 C140.700998,20.0370067 140.300593,20.2240543 140.167124,20.5844353 C140.033656,20.9451972 140.220512,21.3478639 140.582783,21.4796734 L143.591546,22.57834 L142.851749,24.5924353 L139.8468,23.4937686 C139.484528,23.3619591 139.080309,23.5490067 138.950654,23.9093877 C138.817185,24.2701496 139.004041,24.6728162 139.366313,24.8046258 L142.371262,25.9032924 L141.635278,27.9173877 L138.626516,26.818721 C138.268057,26.6869115 137.863838,26.8739591 137.734183,27.23434 C137.600714,27.594721 137.78757,27.9977686 138.149842,28.1295781 L141.154791,29.2282448 L137.921039,38.0644353 L140.762013,39.1032924 L143.999578,30.267102 L147.004528,31.3657686 C147.3668,31.4975781 147.771019,31.3105305 147.900674,30.9501496 C148.034142,30.5897686 147.847286,30.186721 147.485015,30.0549115 L144.480065,28.9562448 L145.216049,26.9421496 L148.220998,28.0408162 C148.58327,28.1726258 148.987489,27.9855781 149.117144,27.6251972 C149.250613,27.2648162 149.063757,26.8617686 148.701485,26.7299591 L145.696536,25.6312924 L146.43252,23.6171972 L149.441282,24.7158639 C149.799741,24.8476734 150.20396,24.6610067 150.337428,24.3002448 C150.467084,23.9398639 150.280228,23.5368162 149.921769,23.4050067 L146.913006,22.30634 L147.64899,20.2922448 L150.657753,21.3912924 C151.020025,21.523102 151.42043,21.3360543 151.553899,20.9752924 C151.687368,20.6149115 151.496698,20.2122448 151.13824,20.0804353 L148.129477,18.9813877 L148.869274,16.9676734 L151.874223,18.06634" fillRule="nonzero" />
        <path id="Fill-87" fill={resolved.secondary} d="M148.041769,5.00767338 L146.72615,4.52805434 C147.633737,2.05910195 150.379376,0.784435288 152.850451,1.68767338 L152.369964,2.99853053 C150.623432,2.35967338 148.678605,3.26100672 148.041769,5.00767338" fillRule="nonzero" />
        <path id="Fill-11" fill={resolved.primary} d="M82.3332904,194.289578 L82.3332904,194.289578 C80.5600653,193.641578 79.6410389,191.662531 80.2893148,189.891864 L94.4369821,151.252245 C95.085258,149.481197 97.064406,148.56234 98.8376312,149.21034 C100.610856,149.857959 101.529883,151.836626 100.881607,153.607673 L86.7377529,192.246911 C86.089477,194.01834 84.1065156,194.937197 82.3332904,194.289578" fillRule="nonzero" />
        <path id="Fill-12" fill={resolved.primary} d="M1.90894965,164.934911 L1.90894965,164.934911 C4.02156629,166.529578 7.05702268,166.107483 8.65101862,163.996626 L40.8627022,121.408054 C42.4605115,119.296816 42.0372255,116.264435 39.9246089,114.669388 C37.8119922,113.07434 34.7765359,113.496054 33.1787265,115.607292 L0.96704296,158.195864 C-0.626952983,160.307102 -0.207480367,163.339483 1.90894965,164.934911" fillRule="nonzero" />
        <polyline id="Fill-13" fill={resolved.primary} points="35.4324385 121.479292 59.8228645 118.415673 59.159335 113.14215 34.7689091 116.205769 35.4324385 121.479292" fillRule="nonzero" />
        {onVehicleClick && (
          <circle
            cx="117.0904"
            cy="99.3609"
            r="70.5"
            fill="transparent"
            data-testid="timemachine-avatar-hit-target"
          />
        )}
        {avatar && (
          <g data-testid="timemachine-avatar-layer">
            <defs>
              <clipPath id={avatarClipId}>
                <circle cx="117.0904" cy="99.3609" r="59.5" />
              </clipPath>
            </defs>
            <circle
              cx="117.0904"
              cy="99.3609"
              r="59.5"
              fill={resolved.secondary}
            />
            <g
              clipPath={`url(#${avatarClipId})`}
              transform="rotate(20 117.0904 99.3609)"
            >
              <image
                href={avatar}
                x={117.0904 - 59.5}
                y={99.3609 - 59.5}
                width={119}
                height={119}
                preserveAspectRatio="xMidYMid slice"
                data-testid="timemachine-avatar"
              />
            </g>
          </g>
        )}
        <path id="Fill-20" fill={resolved.primary} d="M61.6075298,79.0876734 C72.7960085,48.5246258 106.788544,32.75434 137.383351,43.9326258 C167.978159,55.1112924 183.765583,89.0705305 172.57329,119.633959 C161.384812,150.196626 50.4152377,109.651102 61.6075298,79.0876734 Z M141.314954,33.1996734 C104.736942,19.835102 64.2387671,38.6225305 50.861404,75.16234 C37.4840409,111.70215 56.2878543,152.157388 92.8658665,165.521959 C129.443879,178.886531 169.942053,160.099483 183.319416,123.559673 C196.696779,87.0198639 177.889152,46.5642448 141.314954,33.1996734 L141.314954,33.1996734 Z" fillRule="nonzero" />
        <path id="Fill-16" fill={resolved.primary} d="M162.742378,223.700626 L162.742378,223.700626 C160.095887,223.557388 158.048098,221.27815 158.193006,218.636245 L161.087368,165.336435 C161.232276,162.69415 163.512682,160.649578 166.159173,160.793197 C168.80185,160.936435 170.849639,163.215292 170.704731,165.857578 L167.81037,219.157388 C167.665461,221.799673 165.385055,223.844245 162.742378,223.700626" fillRule="nonzero" />
        <polyline id="Fill-17" fill={resolved.primary} points="165.194386 168.891483 148.537509 150.829388 152.450045 147.227864 169.106921 165.289959 165.194386 168.891483" fillRule="nonzero" />
        <path id="Fill-14" fill={resolved.secondary} d="M37.2171038,121.369959 C36.8357651,122.407673 35.6879355,122.940626 34.6468807,122.561197 C33.6096393,122.18215 33.0757651,121.033578 33.4571038,119.996245 C33.8346292,118.958531 34.9862722,118.425578 36.0235135,118.805007 C37.0607549,119.184435 37.5946292,120.333007 37.2171038,121.369959" fillRule="nonzero" />
        <path id="Fill-15" fill={resolved.primary} d="M36.0807144,120.955864 C35.9319922,121.367673 35.4743858,121.579102 35.0625399,121.428626 C34.6506941,121.277769 34.4409578,120.82215 34.5896799,120.410721 C34.7422154,119.998911 35.1960085,119.787102 35.6078543,119.937959 C36.0197002,120.088435 36.2332499,120.544054 36.0807144,120.955864" fillRule="nonzero" />
        <path id="Fill-18" fill={resolved.secondary} d="M163.901647,167.65834 C163.520309,168.695673 164.054183,169.844626 165.091424,170.223673 C166.132479,170.603102 167.280309,170.069769 167.661647,169.032435 C168.039173,167.995102 167.505299,166.846531 166.468057,166.467102 C165.430816,166.087673 164.279173,166.621007 163.901647,167.65834" fillRule="nonzero" />
        <path id="Fill-19" fill={resolved.primary} d="M165.034223,168.072816 C164.881688,168.484245 165.095238,168.940245 165.507084,169.090721 C165.918929,169.241578 166.376536,169.029769 166.525258,168.617959 C166.677793,168.206531 166.464244,167.750531 166.052398,167.600054 C165.640552,167.449197 165.186759,167.661007 165.034223,168.072816" fillRule="nonzero" />
          </g>

          {/* Clocks Layer (middle, left, right faces) */}
          <ClocksMovieClip colors={resolved} />

          {/* Cogs Layer (left & right meshed spinning gears) */}
          <CogsMovieClip playAnimationInTest={playAnimationInTest} colors={resolved} />

          {/* Zaps Layer (antenna crackling lightning discharge) */}
          <ZapsMovieClip playAnimationInTest={playAnimationInTest} colors={resolved} />
        </g>
      </g>

      {/* 3. Horizontal Thrusters & Zoom Lines (rendered over/around vehicle) */}
      <PuffsMovieClip
        layer="over"
        playAnimationInTest={playAnimationInTest}
        colors={resolved}
        isSteeringLeft={isSteeringLeft}
        isSteeringRight={isSteeringRight}
        isZoomingLeft={isZoomingLeft}
        isZoomingRight={isZoomingRight}
      />
    </g>
  );
}

export default TimemachineVehicle;
