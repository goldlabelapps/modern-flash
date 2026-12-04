import {
  useState,
  forwardRef,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import { playSound } from '../../Sound';
import { ShareDialog } from './ShareDialog';

export interface ShareBtnProps {
  /** Button sizing geometry ('sm' | 'md' | 'lg' | 'fat'). Default: 'md'. */
  size?: 'sm' | 'md' | 'lg' | 'fat';
  /** Optional custom click handler. When omitted, clicking opens the built-in ShareDialog. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Accessible label & tooltip. Default: 'Share'. */
  ariaLabel?: string;
  /** Disabled state. */
  disabled?: boolean;
  /** Custom CSS classes. */
  className?: string;
  /** Inline style overrides. */
  style?: CSSProperties;
  /** Whether rollover/click acoustic micro-ticks are enabled (default: true). */
  soundEnabled?: boolean;
  /** Share URL passed to built-in ShareDialog. */
  url?: string;
  /** Share title passed to built-in ShareDialog. */
  title?: string;
  /** Share description passed to built-in ShareDialog. */
  description?: string;
  /** Share preview image passed to built-in ShareDialog. */
  image?: string;
  /** Icon colour tone on rest state ('light' for dark backdrops, 'dark' for light backdrops). Default: 'light'. */
  tone?: 'light' | 'dark';
}

export function ShareIcon({ size = 20 }: { size?: number }) {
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
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  );
}

const SIZE_MAP: Record<
  'sm' | 'md' | 'lg' | 'fat',
  { dimension: string; iconSize: number }
> = {
  sm: { dimension: '36px', iconSize: 16 },
  md: { dimension: '44px', iconSize: 19 },
  lg: { dimension: '50px', iconSize: 22 },
  fat: { dimension: '56px', iconSize: 24 },
};

export const ShareBtn = forwardRef<HTMLButtonElement, ShareBtnProps>(function ShareBtn(
  {
    size = 'md',
    onClick,
    ariaLabel = 'Share',
    disabled = false,
    className,
    style,
    soundEnabled = true,
    url,
    title,
    description,
    image,
    tone = 'light',
  },
  ref
) {
  const [isHovered, setIsHovered] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const currentSize = SIZE_MAP[size] ?? SIZE_MAP.md;
  const isHighlighted = isHovered || isActive;
  const restColor = tone === 'dark' ? '#0F172A' : '#FFFFFF';
  const focusOutlineColor = tone === 'dark' ? '#0F172A' : '#FFFFFF';

  const baseStyle: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: currentSize.dimension,
    height: currentSize.dimension,
    minWidth: currentSize.dimension,
    minHeight: currentSize.dimension,
    padding: 0,
    borderRadius: '9999px',
    border: isHighlighted ? '1px solid rgba(255, 255, 255, 0.18)' : '1px solid transparent',
    backgroundColor: isHighlighted ? '#000000' : 'transparent',
    color: isHighlighted ? '#FFFFFF' : restColor,
    boxShadow: isHighlighted
      ? '0 4px 16px rgba(0, 0, 0, 0.45)'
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
    flexShrink: 0,
    ...style,
  };

  const handlePointerEnter = () => {
    if (disabled) return;
    setIsHovered(true);
    if (soundEnabled) {
      try {
        playSound('ui/hover-02', { volume: 0.16 });
      } catch {}
    }
  };

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (soundEnabled) {
      try {
        playSound('ui/click-01', { volume: 0.35 });
      } catch {}
    }
    if (onClick) {
      onClick(e);
    } else {
      setDialogOpen(true);
    }
  };

  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-label={ariaLabel}
        title={ariaLabel}
        disabled={disabled}
        className={`flash-share-btn ${className ?? ''}`.trim()}
        style={baseStyle}
        onClick={disabled ? undefined : handleClick}
        onMouseEnter={handlePointerEnter}
        onMouseLeave={() => {
          setIsHovered(false);
          setIsActive(false);
        }}
        onMouseDown={() => !disabled && setIsActive(true)}
        onMouseUp={() => !disabled && setIsActive(false)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => {
          setIsFocused(false);
          setIsActive(false);
        }}
      >
        <ShareIcon size={currentSize.iconSize} />
      </button>

      {!onClick && (
        <ShareDialog
          isOpen={dialogOpen}
          onClose={() => setDialogOpen(false)}
          url={url}
          title={title}
          description={description}
          image={image}
        />
      )}
    </>
  );
});

export default ShareBtn;
