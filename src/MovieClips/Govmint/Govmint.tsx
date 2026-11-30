import { useEffect, useRef, type CSSProperties, type FC } from 'react';
import { gsap } from 'gsap';
import { Crown } from './Crown';
import { prefersReducedMotion } from '../../themes/apple/sproing';
import type { GovmintProps } from './types';

/**
 * Govmint Flash MovieClip
 *
 * Vector-orchestrated government clearance portal ident with Tudor Crown heraldry,
 * high-contrast GDS tokens, and GSAP timeline choreography.
 */
export const Govmint: FC<GovmintProps> = ({
  width = '100%',
  height = '100%',
  headline = 'Government Standard',
  tagline = 'Architectural specification and open-source standards powering this site.',
  badgeText = 'OPEN SPECIFICATION',
  statusText = 'WCAG 2.2 AA Verified • Open Source',
  ctaLabel = 'View Repository',
  href = 'https://github.com/goldlabelapps/government-standard',
  target = '_blank',
  autoPlay = true,
  loop = true,
  speed = 1,
  onComplete,
  className,
  style,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const crownRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const scanlineRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const crown = crownRef.current;
    const badge = badgeRef.current;
    const text = textRef.current;
    const cta = ctaRef.current;
    const scanline = scanlineRef.current;

    if (!container || !crown || !badge || !text || !cta) {
      return;
    }

    if (prefersReducedMotion()) {
      gsap.set([crown, badge, text, cta], { opacity: 1, scale: 1, y: 0 });
      if (scanline) {
        gsap.set(scanline, { opacity: 0 });
      }
      onComplete?.();
      return;
    }

    // Master GSAP timeline
    const tl = gsap.timeline({
      paused: !autoPlay,
      repeat: loop ? -1 : 0,
      repeatDelay: 4.5,
      onComplete: () => {
        onComplete?.();
      },
    });

    tl.timeScale(speed);

    // Initial state
    gsap.set(crown, { opacity: 0, scale: 0.72, y: -12 });
    gsap.set(badge, { opacity: 0, y: -8 });
    gsap.set(text, { opacity: 0, y: 14 });
    gsap.set(cta, { opacity: 0, scale: 0.95 });

    if (scanline) {
      gsap.set(scanline, { left: '-15%', opacity: 0 });
    }

    // Sequence Choreography
    tl.to(crown, {
      opacity: 1,
      scale: 1,
      y: 0,
      duration: 0.85,
      ease: 'back.out(1.4)',
    })
      .to(
        badge,
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: 'power2.out',
        },
        '-=0.45',
      )
      .to(
        text,
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: 'power2.out',
        },
        '-=0.35',
      )
      .to(
        cta,
        {
          opacity: 1,
          scale: 1,
          duration: 0.45,
          ease: 'back.out(1.2)',
        },
        '-=0.25',
      );

    // Subtle scanline sweep across the viewport
    if (scanline) {
      tl.to(
        scanline,
        {
          left: '115%',
          opacity: 0.65,
          duration: 1.4,
          ease: 'power1.inOut',
        },
        '+=0.2',
      ).to(
        scanline,
        {
          opacity: 0,
          duration: 0.2,
        },
        '-=0.2',
      );
    }

    // Idle pulse on crown heraldry
    tl.to(
      crown,
      {
        scale: 1.04,
        duration: 0.4,
        yoyo: true,
        repeat: 1,
        ease: 'sine.inOut',
      },
      '+=0.8',
    );

    timelineRef.current = tl;

    return () => {
      tl.kill();
      timelineRef.current = null;
    };
  }, [autoPlay, loop, speed, onComplete]);

  const containerStyle: CSSProperties = {
    position: 'relative',
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
    minHeight: '220px',
    backgroundColor: '#FFFFFF',
    color: '#0B0C0C',
    fontFamily: '"GDS Transport", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    overflow: 'hidden',
    boxSizing: 'border-box',
    border: 'none',
    boxShadow: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '1.5rem 2rem',
    gap: '1.5rem',
    ...style,
  };

  return (
    <div
      ref={containerRef}
      className={`flash-govmint ${className || ''}`}
      style={containerStyle}
      data-movieclip="govmint"
    >
      {/* Background subtle vector grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          backgroundImage:
            'linear-gradient(90deg, rgba(11, 12, 12, 0.03) 1px, transparent 1px), linear-gradient(rgba(11, 12, 12, 0.03) 1px, transparent 1px)',
          backgroundSize: '24px 24px, 24px 24px',
          zIndex: 1,
        }}
        aria-hidden="true"
      />

      {/* GSAP Ambient scanline bar */}
      <div
        ref={scanlineRef}
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          width: '60px',
          background: 'linear-gradient(90deg, transparent 0%, rgba(29, 112, 184, 0.12) 50%, transparent 100%)',
          pointerEvents: 'none',
          zIndex: 2,
        }}
        aria-hidden="true"
      />

      {/* Main Content Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1.5rem',
          zIndex: 3,
          minWidth: 0,
        }}
      >
        {/* Heraldic Crown */}
        <div ref={crownRef} style={{ flexShrink: 0 }}>
          <Crown size={64} color="#1D70B8" />
        </div>

        {/* Text Block */}
        <div ref={textRef} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', minWidth: 0 }}>
          {/* Classification Pill */}
          <div ref={badgeRef} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                backgroundColor: '#0B0C0C',
                color: '#FFFFFF',
                padding: '0.2rem 0.55rem',
                borderRadius: '2px',
                lineHeight: 1.2,
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: '#FFDD00',
                  display: 'inline-block',
                }}
              />
              {badgeText}
            </span>

            {statusText ? (
              <span
                style={{
                  fontSize: '0.8rem',
                  color: '#505A5F',
                  letterSpacing: '0.04em',
                }}
              >
                {statusText}
              </span>
            ) : null}
          </div>

          {/* Headline */}
          <h2
            style={{
              margin: 0,
              fontSize: '1.85rem',
              fontWeight: 700,
              color: '#0B0C0C',
              letterSpacing: '-0.02em',
              lineHeight: 1.15,
            }}
          >
            {headline}
          </h2>

          {/* Supporting Tagline */}
          <p
            style={{
              margin: 0,
              fontSize: '0.95rem',
              color: '#505A5F',
              lineHeight: 1.35,
              maxWidth: '540px',
            }}
          >
            {tagline}
          </p>
        </div>
      </div>

      {/* Action CTA */}
      <div style={{ zIndex: 3, flexShrink: 0 }}>
        <a
          ref={ctaRef}
          href={href}
          target={target}
          rel={target === '_blank' ? 'noopener noreferrer' : undefined}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.6rem',
            padding: '0.75rem 1.35rem',
            backgroundColor: '#00703C',
            color: '#FFFFFF',
            fontSize: '1rem',
            fontWeight: 700,
            textDecoration: 'none',
            borderRadius: '2px',
            border: 'none',
            boxShadow: '0 2px 0 #002D18',
            cursor: 'pointer',
            transition: 'background-color 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#005A30';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#00703C';
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
            style={{ flexShrink: 0 }}
          >
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
          </svg>
          <span>{ctaLabel}</span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            style={{ flexShrink: 0 }}
          >
            <path
              d="M6 3L11 8L6 13"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      </div>
    </div>
  );
};

export default Govmint;
