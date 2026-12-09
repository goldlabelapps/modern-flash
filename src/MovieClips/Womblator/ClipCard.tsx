/// <reference types="vite/client" />
import { useEffect, useRef, useState, type FC } from 'react';
import { gsap } from 'gsap';
import {
  playSproingActivate,
  playSproingHover,
  playSproingPress,
  playSproingRest,
} from '../../themes/apple/sproing';
import type { ClipCardProps } from './types';

const THUMBNAIL_MODULES = import.meta.glob<string>('./assets/jpg/thumbs/**/*.jpg', {
  eager: true,
  import: 'default',
});

export function resolveThumbnailUrl(thumbnailPath: string): string {
  const normalized = thumbnailPath.startsWith('./')
    ? thumbnailPath
    : `./${thumbnailPath}`;
  return THUMBNAIL_MODULES[normalized] ?? thumbnailPath;
}

export const ClipCard: FC<ClipCardProps> = ({
  clip,
  mode = 'light',
  onClick,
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
  const surface = isDark ? '#0f172a' : '#ffffff';
  const border = isDark ? '#334155' : '#2A2A2A';
  const text = isDark ? '#f8fafc' : '#0f172a';
  const shadowColor = isDark ? '#020617' : '#2A2A2A';
  const thumbnailUrl = resolveThumbnailUrl(clip.thumbnail);

  const handleClick = () => {
    playSproingActivate(buttonRef.current);
    onClick?.(clip);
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
      aria-label={clip.title}
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: 'min(1000px, 92vw)',
        minHeight: 44,
        padding: 0,
        margin: 0,
        background: surface,
        color: text,
        border: `2px solid ${border}`,
        borderRadius: 14,
        overflow: 'hidden',
        cursor: 'pointer',
        textAlign: 'left',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        boxShadow: `4px 4px 0px 0px ${shadowColor}`,
        outline: isFocused ? '3px solid #15868F' : 'none',
        outlineOffset: 3,
        willChange: 'transform',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '4 / 3',
          background: isDark ? '#1e293b' : '#e2e8f0',
          overflow: 'hidden',
        }}
      >
        <img
          src={thumbnailUrl}
          alt={clip.title}
          draggable={false}
          style={{
            display: 'block',
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
          }}
        />

        {clip.wombles.length > 0 && (
          <div
            style={{
              position: 'absolute',
              left: 10,
              right: 10,
              bottom: 10,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 6,
              pointerEvents: 'none',
            }}
          >
            {clip.wombles.map((womble) => (
              <span
                key={womble}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '3px 9px',
                  borderRadius: 9999,
                  background: 'rgba(15, 23, 42, 0.82)',
                  color: '#ffffff',
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                  fontSize: 11,
                  fontWeight: 600,
                  lineHeight: 1.2,
                  letterSpacing: '0.01em',
                  backdropFilter: 'blur(4px)',
                }}
              >
                {womble}
              </span>
            ))}
          </div>
        )}
      </div>

      <div
        style={{
          padding: '14px 16px',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <span
          style={{
            display: 'block',
            fontSize: 16,
            fontWeight: 700,
            lineHeight: 1.3,
            letterSpacing: '-0.01em',
          }}
        >
          {clip.title}
        </span>
      </div>
    </button>
  );
};

export default ClipCard;
