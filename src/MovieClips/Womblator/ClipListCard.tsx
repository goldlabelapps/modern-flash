import { useEffect, useRef, useState, type FC } from 'react';
import { gsap } from 'gsap';
import {
  playSproingActivate,
  playSproingHover,
  playSproingPress,
  playSproingRest,
} from '../../themes/apple/sproing';
import type { WomblatorClip, WomblatorMode } from './types';

export interface ClipListCardProps {
  clip: WomblatorClip;
  mode?: WomblatorMode;
  selected?: boolean;
  onSelect: (clip: WomblatorClip) => void;
}

/**
 * Thumbnail-free clickable clip card for the clips list.
 */
export const ClipListCard: FC<ClipListCardProps> = ({
  clip,
  mode = 'light',
  selected = false,
  onSelect,
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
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
  const surface = selected
    ? isDark
      ? '#134e4a'
      : '#ecfeff'
    : isDark
      ? '#0f172a'
      : '#ffffff';
  const border = selected ? '#15868F' : isDark ? '#334155' : '#2A2A2A';
  const text = isDark ? '#f8fafc' : '#0f172a';
  const shadowColor = isDark ? '#020617' : '#2A2A2A';

  const handleClick = () => {
    playSproingActivate(buttonRef.current);
    onSelect(clip);
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleClick}
      onPointerEnter={() => playSproingHover(buttonRef.current)}
      onPointerLeave={() => playSproingRest(buttonRef.current)}
      onPointerDown={() => playSproingPress(buttonRef.current)}
      onFocus={(e) => {
        if (e.currentTarget.matches(':focus-visible')) {
          setIsFocused(true);
        }
        playSproingHover(buttonRef.current);
      }}
      onBlur={() => {
        setIsFocused(false);
        playSproingRest(buttonRef.current);
      }}
      aria-label={`Select ${clip.title}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 8,
        width: '100%',
        minHeight: 44,
        padding: '12px 14px',
        margin: 0,
        boxSizing: 'border-box',
        background: surface,
        color: text,
        border: `2px solid ${border}`,
        borderRadius: 12,
        cursor: 'pointer',
        textAlign: 'left',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        boxShadow: `3px 3px 0px 0px ${shadowColor}`,
        outline: isFocused ? '3px solid #15868F' : 'none',
        outlineOffset: 3,
        willChange: 'transform',
      }}
    >
      <span
        style={{
          display: 'block',
          fontSize: 14,
          fontWeight: 700,
          lineHeight: 1.3,
          letterSpacing: '-0.01em',
        }}
      >
        {clip.title}
      </span>
    </button>
  );
};

export default ClipListCard;
