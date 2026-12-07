import { useEffect, useRef, useState, type FC, type ReactNode } from 'react';
import { gsap } from 'gsap';
import {
  playSproingHover,
  playSproingPress,
  playSproingActivate,
  playSproingRest,
} from '../../themes/apple/sproing';
import type { WomblatorMode } from './types';

export interface IconButtonProps {
  label: string;
  icon?: ReactNode;
  text?: string;
  mode?: WomblatorMode;
  size?: number;
  disabled?: boolean;
  onClick: () => void;
}

/**
 * Accessible square or pill-aligned button with GSAP sproing physics.
 */
export const IconButton: FC<IconButtonProps> = ({
  label,
  icon,
  text,
  mode = 'light',
  size = 48,
  disabled = false,
  onClick,
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    const el = buttonRef.current;
    return () => {
      if (el) {
        gsap.killTweensOf(el);
      }
    };
  }, []);

  const isDark = mode === 'dark';
  const bg = isHovered
    ? isDark
      ? '#1e293b'
      : '#f1f5f9'
    : isDark
      ? '#0f172a'
      : '#ffffff';
  const border = isDark ? '#334155' : '#2A2A2A';
  const fg = isDark ? '#f8fafc' : '#0f172a';
  const shadowColor = isDark ? '#020617' : '#2A2A2A';

  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={disabled}
      aria-label={label}
      title={label}
      onClick={() => {
        if (disabled) return;
        playSproingActivate(buttonRef.current);
        onClick();
      }}
      onPointerEnter={() => {
        if (disabled) return;
        setIsHovered(true);
        playSproingHover(buttonRef.current);
      }}
      onPointerLeave={() => {
        setIsHovered(false);
        playSproingRest(buttonRef.current);
      }}
      onPointerDown={() => {
        if (!disabled) playSproingPress(buttonRef.current);
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(':focus-visible')) {
          setIsFocused(true);
        }
        if (!disabled) playSproingHover(buttonRef.current);
      }}
      onBlur={() => {
        setIsFocused(false);
        playSproingRest(buttonRef.current);
      }}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: icon && text ? 8 : 0,
        width: text ? 'auto' : size,
        height: size,
        minWidth: 44,
        minHeight: 44,
        padding: text ? '0 18px' : 0,
        margin: 0,
        borderRadius: Math.round(size * 0.25),
        background: bg,
        color: fg,
        border: `2px solid ${border}`,
        boxShadow: `3px 3px 0px 0px ${shadowColor}`,
        fontSize: 16,
        fontWeight: 700,
        lineHeight: 1,
        whiteSpace: 'nowrap',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        outline: isFocused ? '3px solid #15868F' : 'none',
        outlineOffset: 3,
        willChange: 'transform',
      }}
    >
      {icon}
      {text && <span>{text}</span>}
    </button>
  );
};

export default IconButton;
