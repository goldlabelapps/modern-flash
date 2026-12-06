import { useEffect, useRef, useState, type CSSProperties, type FC } from 'react';
import { gsap } from 'gsap';
import {
  playSproingActivate,
  playSproingHover,
  playSproingPress,
  playSproingRest,
} from '../../themes/apple/sproing';

export interface GPXRouteIconProps {
  size?: number | string;
  decorative?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * GPXRouteIcon
 * Brand icon derived from src/MovieClips/GPXRoute/assets/favicon.svg.
 */
export const GPXRouteIcon: FC<GPXRouteIconProps> = ({
  size = 28,
  decorative = true,
  className,
  style,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden={decorative ? 'true' : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'GPXRoute icon'}
      className={className}
      style={{
        display: 'block',
        flexShrink: 0,
        borderRadius: '22%',
        ...style,
      }}
    >
      <rect width="512" height="512" rx="112" fill="#000000" />
      <g transform="translate(-8, 0)">
        <path
          d="M427,256 C427,201.813333 401.638125,153.386667 362.21,122.24 L341.75,0 L171.25,0 L151.003125,122.24 C111.361875,153.386667 86,201.6 86,256 C86,310.4 111.361875,358.613333 151.003125,389.76 L171.25,512 L341.75,512 L362.21,389.76 C401.638125,358.613333 427,310.186667 427,256 Z M128.625,256 C128.625,185.386667 185.955625,128 256.5,128 C327.044375,128 384.375,185.386667 384.375,256 C384.375,326.613333 327.044375,384 256.5,384 C185.955625,384 128.625,326.613333 128.625,256 Z"
          fill="#FFFFFF"
          fillRule="nonzero"
        />
      </g>
    </svg>
  );
};

export interface GPXRouteLogoProps {
  width?: number | string;
  height?: number | string;
  iconSize?: number;
  fontSize?: string;
  decorative?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * GPXRouteLogo
 * Brand lockup combining the GPXRoute watch mark and GpxRoute° wordmark.
 */
export const GPXRouteLogo: FC<GPXRouteLogoProps> = ({
  width = 'auto',
  height = 'auto',
  iconSize = 30,
  fontSize = 'clamp(1.25rem, 3vw, 1.65rem)',
  decorative = false,
  className = '',
  style,
}) => {
  return (
    <div
      className={`flash-gpxroute-logo ${className}`.trim()}
      aria-hidden={decorative || undefined}
      style={{
        width,
        height,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        boxSizing: 'border-box',
        userSelect: 'none',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif',
        ...style,
      }}
    >
      <GPXRouteIcon
        size={iconSize}
        decorative
        style={{
          border: '1px solid rgba(52, 211, 153, 0.4)',
          boxShadow: '0 4px 14px rgba(16, 185, 129, 0.25)',
        }}
      />
      <span
        style={{
          fontSize,
          fontWeight: 800,
          letterSpacing: '-0.025em',
          color: '#f8fafc',
          lineHeight: 1,
          whiteSpace: 'nowrap',
        }}
      >
        GpxRoute<span style={{ color: '#34d399' }}>°</span>
      </span>
    </div>
  );
};

export interface GPXRouteLogoButtonProps {
  href?: string;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * GPXRouteLogoButton
 * Interactive spoingy brand link button opening https://gpxroute.pro/ in a new tab.
 */
export const GPXRouteLogoButton: FC<GPXRouteLogoButtonProps> = ({
  href = 'https://gpxroute.pro/',
  ariaLabel = 'Visit GpxRoute (opens in a new tab)',
  className = '',
  style,
}) => {
  const linkRef = useRef<HTMLAnchorElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    const el = linkRef.current;
    return () => {
      if (el) {
        gsap.killTweensOf(el);
      }
    };
  }, []);

  return (
    <a
      ref={linkRef}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      title="Visit gpxroute.pro"
      className={`flash-gpxroute-logo-btn ${className}`.trim()}
      onPointerEnter={() => {
        setIsHovered(true);
        playSproingHover(linkRef.current);
      }}
      onPointerLeave={() => {
        setIsHovered(false);
        playSproingRest(linkRef.current);
      }}
      onPointerDown={() => {
        playSproingPress(linkRef.current);
      }}
      onPointerUp={() => {
        playSproingHover(linkRef.current);
      }}
      onClick={() => {
        playSproingActivate(linkRef.current);
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(':focus-visible')) {
          setIsFocused(true);
        }
        playSproingHover(linkRef.current);
      }}
      onBlur={() => {
        setIsFocused(false);
        playSproingRest(linkRef.current);
      }}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '44px',
        padding: '6px 14px 6px 8px',
        borderRadius: '9999px',
        textDecoration: 'none',
        backgroundColor: isHovered
          ? 'rgba(15, 23, 42, 0.92)'
          : 'rgba(15, 23, 42, 0.72)',
        border: isHovered
          ? '1px solid rgba(52, 211, 153, 0.7)'
          : '1px solid rgba(52, 211, 153, 0.35)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: isHovered
          ? '0 10px 28px rgba(0, 0, 0, 0.45), 0 0 20px rgba(16, 185, 129, 0.28)'
          : '0 6px 20px rgba(0, 0, 0, 0.35), 0 0 12px rgba(16, 185, 129, 0.14)',
        outline: isFocused ? '2px solid #34d399' : 'none',
        outlineOffset: '3px',
        cursor: 'pointer',
        WebkitTapHighlightColor: 'transparent',
        willChange: 'transform',
        ...style,
      }}
    >
      <GPXRouteLogo iconSize={26} fontSize="0.95rem" decorative />
    </a>
  );
};

export default GPXRouteLogo;
