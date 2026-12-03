import { useState, useEffect, useCallback, useRef, type CSSProperties, type PointerEvent } from 'react';

export type DirectionKey = 'up' | 'down' | 'left' | 'right' | 'thrust';

export interface ControlState {
  left: boolean;
  right: boolean;
  thrust: boolean;
  up?: boolean;
  down?: boolean;
}

export interface TimemachineControlsProps {
  onControlChange?: (state: ControlState) => void;
  controls?: ControlState;
  fuel?: number;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
}

function ArrowUpIcon({
  size = 18,
  className,
  style,
}: {
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        flexShrink: 0,
        display: 'inline-block',
        ...style,
      }}
      aria-hidden="true"
    >
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </svg>
  );
}

function ArrowLeftIcon({
  size = 18,
  className,
  style,
}: {
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        flexShrink: 0,
        display: 'inline-block',
        ...style,
      }}
      aria-hidden="true"
    >
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}

function ArrowRightIcon({
  size = 18,
  className,
  style,
}: {
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        flexShrink: 0,
        display: 'inline-block',
        ...style,
      }}
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

/**
 * TimemachineControls component.
 *
 * Minimalist 3-Button Architecture:
 * - 3 Buttons: Left [ ◄ ], Thrust [ ▲ THRUST / SPACE ], Right [ ► ]
 * - Full Touch & Pointer Autonomy: 100% playable without a physical keyboard
 * - Bidirectional Keyboard Sync: physical keys visually depress and highlight on-screen buttons
 * - High-Assurance Accessibility: touch targets >= 44x44 CSS px
 * - Tactile Neo-Brutalist styling with active displacement and high contrast
 */
export function TimemachineControls({
  onControlChange,
  controls: externalControls,
  fuel = 100,
  disabled = false,
  className = '',
  style,
}: TimemachineControlsProps) {
  const [internalControls, setInternalControls] = useState<ControlState>({
    left: false,
    right: false,
    thrust: false,
    up: false,
    down: false,
  });

  const activeControls = externalControls ?? internalControls;
  const controlsRef = useRef<ControlState>(activeControls);
  controlsRef.current = activeControls;

  const updateControl = useCallback(
    (key: 'left' | 'right' | 'thrust', active: boolean) => {
      if (disabled) return;
      const current = controlsRef.current;
      if (current[key] === active) return;

      const next: ControlState = {
        ...current,
        [key]: active,
        up: key === 'thrust' ? active : current.up,
      };

      setInternalControls(next);
      if (onControlChange) {
        onControlChange(next);
      }
    },
    [disabled, onControlChange]
  );

  useEffect(() => {
    if (disabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key) &&
        !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)
      ) {
        e.preventDefault();
      }

      switch (e.key) {
        case ' ':
        case 'Space':
        case 'ArrowUp':
        case 'KeyW':
        case 'w':
        case 'W':
          updateControl('thrust', true);
          break;
        case 'ArrowLeft':
        case 'KeyA':
        case 'a':
        case 'A':
          updateControl('left', true);
          break;
        case 'ArrowRight':
        case 'KeyD':
        case 'd':
        case 'D':
          updateControl('right', true);
          break;
        default:
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.key) {
        case ' ':
        case 'Space':
        case 'ArrowUp':
        case 'KeyW':
        case 'w':
        case 'W':
          updateControl('thrust', false);
          break;
        case 'ArrowLeft':
        case 'KeyA':
        case 'a':
        case 'A':
          updateControl('left', false);
          break;
        case 'ArrowRight':
        case 'KeyD':
        case 'd':
        case 'D':
          updateControl('right', false);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [disabled, updateControl]);

  const [hoveredKey, setHoveredKey] = useState<'left' | 'right' | 'thrust' | null>(null);

  // Pointer event handlers for click-and-hold touch / mouse activation
  const createPointerHandlers = (key: 'left' | 'right' | 'thrust') => ({
    onPointerEnter: () => {
      if (!disabled) setHoveredKey(key);
    },
    onPointerDown: (e: PointerEvent) => {
      e.preventDefault();
      if (typeof (e.currentTarget as HTMLElement).setPointerCapture === 'function') {
        try {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {
          // pointer capture unsupported or already active
        }
      }
      updateControl(key, true);
    },
    onPointerUp: (e: PointerEvent) => {
      if (typeof (e.currentTarget as HTMLElement).releasePointerCapture === 'function') {
        try {
          (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
        } catch {
          // ignore if already released
        }
      }
      updateControl(key, false);
    },
    onPointerCancel: () => {
      setHoveredKey(null);
      updateControl(key, false);
    },
    onPointerLeave: () => {
      setHoveredKey(null);
      updateControl(key, false);
    },
  });

  const isLeftActive = activeControls.left;
  const isRightActive = activeControls.right;
  const isThrustActive = activeControls.thrust || (activeControls.up ?? false);
  const isLeftHighlighted = isLeftActive || hoveredKey === 'left';
  const isRightHighlighted = isRightActive || hoveredKey === 'right';
  const isThrustHighlighted = isThrustActive || hoveredKey === 'thrust';
  const isOutOfFuel = fuel <= 0;

  return (
    <nav
      aria-label="Timemachine 3-button controls"
      data-testid="timemachine-controls"
      className={`inline-flex flex-row items-center justify-center flex-nowrap select-none touch-none ${className}`.trim()}
      style={{
        userSelect: 'none',
        touchAction: 'none',
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        maxWidth: '100%',
        ...style,
      }}
    >
      {/* 1. Left Key */}
      <button
        type="button"
        aria-label="Accelerate Left"
        data-testid="control-btn-left"
        data-active={isLeftActive}
        disabled={disabled || isOutOfFuel}
        style={{
          width: '46px',
          height: '44px',
          minWidth: '44px',
          minHeight: '44px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1px',
          borderRadius: '6px',
          border: '2px solid #2A2A2A',
          backgroundColor: isOutOfFuel
            ? '#E2E8F0'
            : isLeftHighlighted
            ? '#15803D'
            : '#FFFFFF',
          color: isOutOfFuel ? '#94A3B8' : isLeftHighlighted ? '#FFFFFF' : '#111827',
          boxShadow: isLeftActive ? '0px 0px 0px 0px #2A2A2A' : '2px 2px 0px 0px #2A2A2A',
          transform: isLeftActive ? 'translate(2px, 2px)' : 'translate(0px, 0px)',
          transition: 'transform 0.06s ease, box-shadow 0.06s ease, background-color 0.06s ease',
          cursor: disabled || isOutOfFuel ? 'not-allowed' : 'pointer',
          outline: 'none',
          flexShrink: 0,
          opacity: isOutOfFuel ? 0.7 : 1,
        }}
        {...createPointerHandlers('left')}
      >
        <ArrowLeftIcon size={15} />
        <span style={{ fontSize: '8px', fontWeight: 800, letterSpacing: '0.05em' }}>LEFT</span>
      </button>

      {/* 2. Centre Spacebar / Thrust Key (Elongated Keycap in Middle) */}
      <button
        type="button"
        aria-label="Vertical Thrust"
        data-testid="control-btn-thrust"
        data-active={isThrustActive}
        disabled={disabled || isOutOfFuel}
        style={{
          height: '44px',
          minHeight: '44px',
          width: 'clamp(144px, 28vw, 200px)',
          minWidth: '144px',
          padding: '0 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          borderRadius: '6px',
          border: '2px solid #2A2A2A',
          backgroundColor: isOutOfFuel
            ? '#E2E8F0'
            : isThrustHighlighted
            ? '#15803D'
            : '#FFFFFF',
          color: isOutOfFuel ? '#94A3B8' : isThrustHighlighted ? '#FFFFFF' : '#111827',
          boxShadow: isThrustActive ? '0px 0px 0px 0px #2A2A2A' : '2px 2px 0px 0px #2A2A2A',
          transform: isThrustActive ? 'translate(2px, 2px)' : 'translate(0px, 0px)',
          transition: 'transform 0.06s ease, box-shadow 0.06s ease, background-color 0.06s ease',
          cursor: disabled || isOutOfFuel ? 'not-allowed' : 'pointer',
          outline: 'none',
          flexShrink: 0,
          opacity: isOutOfFuel ? 0.7 : 1,
        }}
        {...createPointerHandlers('thrust')}
      >
        <ArrowUpIcon size={15} />
        <span style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '0.08em' }}>
          {isOutOfFuel ? 'NO FUEL' : 'THRUST'}
        </span>
        <span
          style={{
            fontSize: '8px',
            fontWeight: 700,
            letterSpacing: '0.06em',
            padding: '1px 6px',
            borderRadius: '4px',
            border: isThrustHighlighted
              ? '1.5px solid rgba(255, 255, 255, 0.55)'
              : '1.5px solid #2A2A2A',
            backgroundColor: isOutOfFuel
              ? 'rgba(0, 0, 0, 0.08)'
              : isThrustHighlighted
              ? 'rgba(0, 0, 0, 0.22)'
              : '#F1F5F9',
            color: isOutOfFuel ? '#94A3B8' : isThrustHighlighted ? 'inherit' : '#334155',
          }}
        >
          SPACE
        </span>
      </button>

      {/* 3. Right Key */}
      <button
        type="button"
        aria-label="Accelerate Right"
        data-testid="control-btn-right"
        data-active={isRightActive}
        disabled={disabled || isOutOfFuel}
        style={{
          width: '46px',
          height: '44px',
          minWidth: '44px',
          minHeight: '44px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1px',
          borderRadius: '6px',
          border: '2px solid #2A2A2A',
          backgroundColor: isOutOfFuel
            ? '#E2E8F0'
            : isRightHighlighted
            ? '#15803D'
            : '#FFFFFF',
          color: isOutOfFuel ? '#94A3B8' : isRightHighlighted ? '#FFFFFF' : '#111827',
          boxShadow: isRightActive ? '0px 0px 0px 0px #2A2A2A' : '2px 2px 0px 0px #2A2A2A',
          transform: isRightActive ? 'translate(2px, 2px)' : 'translate(0px, 0px)',
          transition: 'transform 0.06s ease, box-shadow 0.06s ease, background-color 0.06s ease',
          cursor: disabled || isOutOfFuel ? 'not-allowed' : 'pointer',
          outline: 'none',
          flexShrink: 0,
          opacity: isOutOfFuel ? 0.7 : 1,
        }}
        {...createPointerHandlers('right')}
      >
        <ArrowRightIcon size={15} />
        <span style={{ fontSize: '8px', fontWeight: 800, letterSpacing: '0.05em' }}>RIGHT</span>
      </button>
    </nav>
  );
}

export default TimemachineControls;
