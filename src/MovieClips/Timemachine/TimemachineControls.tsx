import { useState, useEffect, useCallback, type CSSProperties, type PointerEvent } from 'react';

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

function ArrowUpIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </svg>
  );
}

function ArrowLeftIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}

function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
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

  const updateControl = useCallback(
    (key: 'left' | 'right' | 'thrust', active: boolean) => {
      if (disabled) return;
      setInternalControls((prev) => {
        if (prev[key] === active) return prev;
        const next: ControlState = {
          ...prev,
          [key]: active,
          up: key === 'thrust' ? active : prev.up,
        };
        if (onControlChange) {
          onControlChange(next);
        }
        return next;
      });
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

  // Pointer event handlers for click-and-hold touch / mouse activation
  const createPointerHandlers = (key: 'left' | 'right' | 'thrust') => ({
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
    onPointerCancel: () => updateControl(key, false),
    onPointerLeave: () => updateControl(key, false),
  });

  const isLeftActive = activeControls.left;
  const isRightActive = activeControls.right;
  const isThrustActive = activeControls.thrust || (activeControls.up ?? false);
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
        gap: '10px',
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
        disabled={disabled}
        style={{
          width: '56px',
          height: '48px',
          minWidth: '44px',
          minHeight: '44px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '2px',
          borderRadius: '6px',
          border: '2px solid #2A2A2A',
          backgroundColor: isLeftActive ? '#15868F' : '#FFFFFF',
          color: isLeftActive ? '#FFFFFF' : '#111827',
          boxShadow: isLeftActive ? '0px 0px 0px 0px #2A2A2A' : '3px 3px 0px 0px #2A2A2A',
          transform: isLeftActive ? 'translate(2px, 2px)' : 'translate(0px, 0px)',
          transition: 'transform 0.06s ease, box-shadow 0.06s ease, background-color 0.06s ease',
          cursor: disabled ? 'not-allowed' : 'pointer',
          outline: 'none',
          flexShrink: 0,
        }}
        {...createPointerHandlers('left')}
      >
        <ArrowLeftIcon className="w-5 h-5 stroke-[2.5]" />
        <span style={{ fontSize: '9px', fontWeight: 800, letterSpacing: '0.05em' }}>LEFT</span>
      </button>

      {/* 2. Centre Spacebar / Thrust Key (Elongated Keycap in Middle) */}
      <button
        type="button"
        aria-label="Vertical Thrust"
        data-testid="control-btn-thrust"
        data-active={isThrustActive}
        disabled={disabled}
        style={{
          height: '48px',
          minHeight: '44px',
          width: 'clamp(180px, 36vw, 260px)',
          minWidth: '180px',
          padding: '0 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          borderRadius: '6px',
          border: '2px solid #2A2A2A',
          backgroundColor: isThrustActive
            ? isOutOfFuel
              ? '#DC2626'
              : '#F59E0B'
            : '#FFFFFF',
          color: isThrustActive ? '#000000' : '#111827',
          boxShadow: isThrustActive ? '0px 0px 0px 0px #2A2A2A' : '3px 3px 0px 0px #2A2A2A',
          transform: isThrustActive ? 'translate(2px, 2px)' : 'translate(0px, 0px)',
          transition: 'transform 0.06s ease, box-shadow 0.06s ease, background-color 0.06s ease',
          cursor: disabled ? 'not-allowed' : 'pointer',
          outline: 'none',
          flexShrink: 0,
        }}
        {...createPointerHandlers('thrust')}
      >
        <ArrowUpIcon className="w-4 h-4 stroke-[2.5] flex-shrink-0" />
        <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.08em' }}>
          {isOutOfFuel ? 'NO FUEL' : 'THRUST'}
        </span>
        <span
          style={{
            fontSize: '9px',
            fontWeight: 700,
            letterSpacing: '0.06em',
            padding: '2px 8px',
            borderRadius: '4px',
            border: '1.5px solid #2A2A2A',
            backgroundColor: isThrustActive ? 'rgba(0, 0, 0, 0.15)' : '#F1F5F9',
            color: isThrustActive ? 'inherit' : '#334155',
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
        disabled={disabled}
        style={{
          width: '56px',
          height: '48px',
          minWidth: '44px',
          minHeight: '44px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '2px',
          borderRadius: '6px',
          border: '2px solid #2A2A2A',
          backgroundColor: isRightActive ? '#15868F' : '#FFFFFF',
          color: isRightActive ? '#FFFFFF' : '#111827',
          boxShadow: isRightActive ? '0px 0px 0px 0px #2A2A2A' : '3px 3px 0px 0px #2A2A2A',
          transform: isRightActive ? 'translate(2px, 2px)' : 'translate(0px, 0px)',
          transition: 'transform 0.06s ease, box-shadow 0.06s ease, background-color 0.06s ease',
          cursor: disabled ? 'not-allowed' : 'pointer',
          outline: 'none',
          flexShrink: 0,
        }}
        {...createPointerHandlers('right')}
      >
        <ArrowRightIcon className="w-5 h-5 stroke-[2.5]" />
        <span style={{ fontSize: '9px', fontWeight: 800, letterSpacing: '0.05em' }}>RIGHT</span>
      </button>
    </nav>
  );
}

export default TimemachineControls;
