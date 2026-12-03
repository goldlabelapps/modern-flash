import {
  useState,
  forwardRef,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import { LightningBolt } from '../../MovieClips/LightningBolt';
import { playSound } from '../../Sound';
import type { HomeBtnProps } from './types';

export function HomeIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

export function SoundOnIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

export function SoundOffIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="22" y1="9" x2="16" y2="15" />
      <line x1="16" y1="9" x2="22" y2="15" />
    </svg>
  );
}

export function GamepadIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="6" y1="11" x2="10" y2="11" />
      <line x1="8" y1="9" x2="8" y2="13" />
      <line x1="15" y1="12" x2="15.01" y2="12" />
      <line x1="18" y1="10" x2="18.01" y2="10" />
      <path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z" />
    </svg>
  );
}

export const HomeBtn = forwardRef<HTMLButtonElement, HomeBtnProps>(function HomeBtn(
  {
    label = 'Modern Flash',
    size = 'md',
    onClick,
    selected = false,
    disabled = false,
    className,
    style,
    ariaLabel,
    leadingIcon,
    iconOnly = false,
    soundEnabled = true,
    onMouseEnter,
    onMouseLeave,
    children,
    tone = 'light',
  },
  ref
) {
  const [isHovered, setIsHovered] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const isHighlighted = selected || isHovered || isActive;

  // Geometry calibration by size
  const sizeStyles: Record<
    'sm' | 'md' | 'lg' | 'fat',
    {
      minHeight: string;
      padding: string;
      fontSize: string;
      fontWeight: number;
      letterSpacing: string;
      gap: string;
      iconWidth: string;
      iconHeight: string;
    }
  > = {
    sm: {
      minHeight: '36px',
      padding: '6px 16px',
      fontSize: '13px',
      fontWeight: 600,
      letterSpacing: '-0.012em',
      gap: '6px',
      iconWidth: '14px',
      iconHeight: '24px',
    },
    md: {
      minHeight: '44px',
      padding: '10px 22px',
      fontSize: '15px',
      fontWeight: 600,
      letterSpacing: '-0.016em',
      gap: '8px',
      iconWidth: '16px',
      iconHeight: '28px',
    },
    lg: {
      minHeight: '50px',
      padding: '12px 26px',
      fontSize: '17px',
      fontWeight: 700,
      letterSpacing: '-0.020em',
      gap: '10px',
      iconWidth: '18px',
      iconHeight: '30px',
    },
    fat: {
      minHeight: '56px',
      padding: '14px 30px',
      fontSize: '18px',
      fontWeight: 700,
      letterSpacing: '-0.024em',
      gap: '12px',
      iconWidth: '20px',
      iconHeight: '34px',
    },
  };

  const currentSize = sizeStyles[size] ?? sizeStyles.md;

  // Colour contract:
  // iconOnly: Transparent on up state (icon only); Black pill (#000000) on rollover / selected
  // Default pill: Black background (#000000) -> White background (#FFFFFF) on rollover / selected
  const backgroundColor = iconOnly
    ? isHighlighted
      ? '#000000'
      : 'transparent'
    : isHighlighted
      ? '#FFFFFF'
      : '#000000';
  const iconRestColor = tone === 'dark' ? '#0F172A' : '#FFFFFF';
  const textColor = iconOnly
    ? isHighlighted
      ? '#FFFFFF'
      : iconRestColor
    : isHighlighted
      ? '#000000'
      : '#FFFFFF';
  const focusOutlineColor = iconOnly && tone === 'dark' ? '#0F172A' : '#FFFFFF';
  const borderColor = iconOnly
    ? isHighlighted
      ? 'rgba(255, 255, 255, 0.18)'
      : 'transparent'
    : isHighlighted
      ? 'rgba(0, 0, 0, 0.16)'
      : 'transparent';
  const boltFillColor = textColor;

  const defaultIcon = (
    <LightningBolt
      width={currentSize.iconWidth}
      height={currentSize.iconHeight}
      color={boltFillColor}
      frontColor={isHighlighted ? '#FFFFFF' : '#111827'}
      backColor={isHighlighted ? '#111827' : '#111827'}
      strokeColor={boltFillColor}
    />
  );

  const baseStyle: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: iconOnly ? currentSize.minHeight : 'auto',
    height: iconOnly ? currentSize.minHeight : 'auto',
    minWidth: iconOnly ? currentSize.minHeight : undefined,
    minHeight: currentSize.minHeight,
    padding: iconOnly ? 0 : currentSize.padding,
    fontSize: currentSize.fontSize,
    fontWeight: currentSize.fontWeight,
    letterSpacing: currentSize.letterSpacing,
    lineHeight: 1,
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif',
    borderRadius: '9999px',
    border: `1px solid ${borderColor}`,
    backgroundColor,
    color: textColor,
    boxShadow: isHighlighted
      ? iconOnly
        ? '0 4px 16px rgba(0, 0, 0, 0.45)'
        : '0 4px 18px rgba(255, 255, 255, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.8)'
      : 'none',
    transform: isActive ? 'scale(0.97)' : isHighlighted ? 'scale(1.02)' : 'scale(1)',
    transition:
      'background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease, transform 0.12s ease',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.4 : 1,
    outline: isFocused ? `2px solid ${focusOutlineColor}` : 'none',
    outlineOffset: '2px',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    boxSizing: 'border-box',
    textDecoration: 'none',
    ...style,
  };

  const handlePointerEnter = (e: MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    setIsHovered(true);
    if (soundEnabled) {
      try {
        playSound('ui/hover-02', { volume: 0.16 });
      } catch {}
    }
    onMouseEnter?.(e);
  };

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (soundEnabled) {
      try {
        if (iconOnly) {
          playSound('ui/click-02', { volume: 0.18 });
        } else {
          playSound('ui/click-01', { volume: 0.35 });
        }
      } catch {}
    }
    onClick?.(e);
  };

  const handlePointerLeave = (e: MouseEvent<HTMLButtonElement>) => {
    setIsHovered(false);
    setIsActive(false);
    onMouseLeave?.(e);
  };

  return (
    <button
      ref={ref}
      type="button"
      role="button"
      aria-label={ariaLabel || label}
      title={iconOnly ? ariaLabel || label : undefined}
      aria-pressed={selected}
      disabled={disabled}
      className={`flash-home-btn ${className ?? ''}`.trim()}
      style={baseStyle}
      onClick={disabled ? undefined : handleClick}
      onMouseEnter={handlePointerEnter}
      onMouseLeave={handlePointerLeave}
      onMouseDown={() => !disabled && setIsActive(true)}
      onMouseUp={() => !disabled && setIsActive(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={() => {
        setIsFocused(false);
        setIsActive(false);
      }}
    >
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          marginRight: iconOnly ? 0 : currentSize.gap,
        }}
        aria-hidden="true"
      >
        {leadingIcon !== undefined ? leadingIcon : defaultIcon}
      </span>
      {!iconOnly && <span>{children ?? label}</span>}
    </button>
  );
});

export default HomeBtn;
