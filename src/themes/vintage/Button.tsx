import {
  useState,
  useRef,
  useEffect,
  useCallback,
  forwardRef,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../apple/sproing';
import type { ThemedButtonProps } from '../types';
import { vintageTheme } from './theme';

/**
 * Old-fashioned 1970s mechanical push-button component.
 *
 * Uses warm cream/brass/espresso card-stock tones, classic serif typography,
 * bevelled borders with offset drop shadows, and GSAP mechanical press physics.
 */
export const Button = forwardRef<HTMLButtonElement, ThemedButtonProps>(
  function VintageButton(
    {
      variant = 'primary',
      size = 'md',
      label,
      children,
      onClick,
      className,
      style,
      disabled = false,
      ariaLabel,
      leadingIcon,
      trailingIcon,
      selected = false,
      onMouseEnter,
      onMouseLeave,
    },
    ref
  ) {
    const [isHovered, setIsHovered] = useState(false);
    const [isActive, setIsActive] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const internalRef = useRef<HTMLButtonElement | null>(null);

    const setButtonRef = useCallback(
      (node: HTMLButtonElement | null) => {
        internalRef.current = node;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref]
    );

    useEffect(() => {
      const el = internalRef.current;
      return () => {
        if (el) {
          gsap.killTweensOf(el);
        }
      };
    }, []);

    const animatePress = (pressed: boolean) => {
      const el = internalRef.current;
      if (!el || disabled) return;
      gsap.killTweensOf(el);
      if (prefersReducedMotion()) {
        gsap.set(el, { x: 0, y: 0 });
        return;
      }
      gsap.to(el, {
        x: pressed ? 2 : 0,
        y: pressed ? 2 : 0,
        duration: pressed ? 0.06 : 0.14,
        ease: 'power2.out',
      });
    };

    const sizeStyles: Record<
      'sm' | 'md' | 'lg' | 'fat',
      {
        minHeight: string;
        padding: string;
        fontSize: string;
        fontWeight: number;
        gap: string;
      }
    > = {
      sm: {
        minHeight: '44px',
        padding: '6px 14px',
        fontSize: '13px',
        fontWeight: 700,
        gap: '6px',
      },
      md: {
        minHeight: '44px',
        padding: '10px 18px',
        fontSize: '15px',
        fontWeight: 700,
        gap: '8px',
      },
      lg: {
        minHeight: '50px',
        padding: '12px 24px',
        fontSize: '17px',
        fontWeight: 700,
        gap: '10px',
      },
      fat: {
        minHeight: '54px',
        padding: '14px 28px',
        fontSize: '18px',
        fontWeight: 700,
        gap: '10px',
      },
    };

    const currentSize = sizeStyles[size] ?? sizeStyles.md;
    const { palette, typography } = vintageTheme;

    const getPalette = (): {
      background: string;
      color: string;
      borderColor: string;
    } => {
      if (selected) {
        return {
          background: palette.primary,
          color: '#fffdf7',
          borderColor: palette.border,
        };
      }
      if (variant === 'secondary') {
        return {
          background: isHovered ? palette.secondaryHover : palette.secondary,
          color: palette.textPrimary,
          borderColor: palette.border,
        };
      }
      if (variant === 'outline') {
        return {
          background: isHovered ? 'rgba(42, 33, 27, 0.85)' : '#1c1612',
          color: palette.textPrimary,
          borderColor: palette.border,
        };
      }
      return {
        background: isHovered ? palette.primaryHover : palette.primary,
        color: '#fffdf7',
        borderColor: palette.border,
      };
    };

    const colors = getPalette();

    const computedStyle: CSSProperties = {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: currentSize.gap,
      minHeight: currentSize.minHeight,
      padding: currentSize.padding,
      margin: 0,
      boxSizing: 'border-box',
      borderRadius: vintageTheme.radii.md,
      border: `2px solid ${colors.borderColor}`,
      background: colors.background,
      color: colors.color,
      fontFamily: typography.fontFamily,
      fontSize: currentSize.fontSize,
      fontWeight: currentSize.fontWeight,
      lineHeight: 1.25,
      letterSpacing: '0.01em',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.5 : 1,
      boxShadow: isActive
        ? 'inset 0 2px 3px rgba(35, 26, 20, 0.35), 1px 1px 0px 0px #2b2118'
        : `${vintageTheme.shadows.insetBevel}, ${vintageTheme.shadows.subtle}`,
      outline: isFocused ? `3px solid ${palette.focusRing}` : 'none',
      outlineOffset: 3,
      userSelect: 'none',
      ...style,
    };

    const handleMouseEnter = (e: MouseEvent<HTMLButtonElement>) => {
      if (!disabled) setIsHovered(true);
      onMouseEnter?.(e);
    };

    const handleMouseLeave = (e: MouseEvent<HTMLButtonElement>) => {
      setIsHovered(false);
      if (isActive) {
        setIsActive(false);
        animatePress(false);
      }
      onMouseLeave?.(e);
    };

    const handlePointerDown = () => {
      if (disabled) return;
      setIsActive(true);
      animatePress(true);
    };

    const handlePointerUp = () => {
      if (!isActive) return;
      setIsActive(false);
      animatePress(false);
    };

    const handleFocus = (e: FocusEvent<HTMLButtonElement>) => {
      if (e.currentTarget.matches(':focus-visible')) {
        setIsFocused(true);
      }
    };

    const handleBlur = () => {
      setIsFocused(false);
      if (isActive) {
        setIsActive(false);
        animatePress(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
      if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
        setIsActive(true);
        animatePress(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        setIsActive(false);
        animatePress(false);
      }
    };

    return (
      <button
        ref={setButtonRef}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-pressed={selected || undefined}
        className={className}
        style={computedStyle}
        onClick={disabled ? undefined : onClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
      >
        {leadingIcon}
        {children ?? label}
        {trailingIcon}
      </button>
    );
  }
);

export default Button;
