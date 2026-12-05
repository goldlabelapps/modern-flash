import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { BlingText } from './BlingText';

export interface AdvertOverlayProps {
  /**
   * When true, the Cesium layer has loaded and started orbiting,
   * triggering this overlay to fade out.
   */
  isReady: boolean;
  /** Optional title of the route currently loading */
  routeTitle?: string;
}

/**
 * AdvertOverlay
 * GSAP-driven Flash loading/intro layer that conceals Cesium initialisation
 * and fades out cleanly once orbiting starts.
 */
export function AdvertOverlay({ isReady, routeTitle }: AdvertOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const [dismissed, setDismissed] = useState(isReady);

  const displayTitle = routeTitle && routeTitle.trim() ? routeTitle.trim() : 'GPX Route';

  // Run GSAP intro vector animation while loading
  useEffect(() => {
    const root = contentRef.current;
    if (!root || dismissed) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const badge = root.querySelector<HTMLElement>('[data-flash-badge="true"]');
    const rings = root.querySelectorAll<HTMLElement>('[data-flash-radar="true"]');
    const title = root.querySelector<HTMLElement>('[data-flash-title="true"]');
    const routePath = root.querySelector<SVGPathElement>('[data-flash-route-path="true"]');
    const trackerPoint = root.querySelector<SVGCircleElement>('[data-flash-tracker="true"]');
    const blingTitle = root.querySelector<HTMLElement>('[data-flash-bling="true"]');

    if (prefersReducedMotion) {
      if (badge) gsap.set(badge, { scale: 1, opacity: 1, rotation: 0 });
      if (title) gsap.set(title, { y: 0, opacity: 1 });
      if (blingTitle) gsap.set(blingTitle, { scale: 1, opacity: 1 });
      if (trackerPoint) gsap.set(trackerPoint, { opacity: 1, scale: 1 });
      return;
    }

    const pathLength =
      typeof routePath?.getTotalLength === 'function' ? routePath.getTotalLength() : 300;
    if (routePath) {
      gsap.set(routePath, {
        strokeDasharray: pathLength,
        strokeDashoffset: pathLength,
      });
    }

    if (badge) gsap.set(badge, { scale: 0, opacity: 0, rotation: -90 });
    if (rings.length) gsap.set(rings, { scale: 0.4, opacity: 0 });
    if (title) gsap.set(title, { y: 20, opacity: 0 });
    if (blingTitle) gsap.set(blingTitle, { scale: 0.85, opacity: 0 });
    if (trackerPoint) gsap.set(trackerPoint, { opacity: 0, scale: 0 });

    const tl = gsap.timeline({
      repeat: -1,
      repeatDelay: 2.2,
    });

    if (rings.length) {
      tl.to(
        rings,
        {
          scale: 1.8,
          opacity: (i) => (i === 0 ? 0.4 : 0.2),
          stagger: 0.15,
          duration: 1.2,
          ease: 'power2.out',
        },
        0
      );
    }

    if (badge) {
      tl.to(
        badge,
        {
          scale: 1,
          opacity: 1,
          rotation: 0,
          duration: 0.8,
          ease: 'back.out(2)',
        },
        0.15
      );
    }

    if (title) {
      tl.to(
        title,
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power3.out',
        },
        0.4
      );
    }

    if (routePath) {
      tl.to(
        routePath,
        {
          strokeDashoffset: 0,
          duration: 1.1,
          ease: 'power2.inOut',
        },
        0.7
      );
    }

    if (trackerPoint) {
      tl.to(
        trackerPoint,
        {
          opacity: 1,
          scale: 1,
          duration: 0.3,
          ease: 'back.out(3)',
        },
        1.5
      );
    }

    if (blingTitle) {
      tl.to(
        blingTitle,
        {
          scale: 1,
          opacity: 1,
          duration: 0.5,
          ease: 'back.out(1.8)',
        },
        1.4
      );
    }

    timelineRef.current = tl;

    return () => {
      tl.kill();
      timelineRef.current = null;
    };
  }, [dismissed]);

  // Fade out cleanly once Cesium is ready
  useEffect(() => {
    if (!isReady || dismissed) return;
    const overlayEl = overlayRef.current;
    if (!overlayEl) {
      setDismissed(true);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setDismissed(true);
      return;
    }

    const tween = gsap.to(overlayEl, {
      opacity: 0,
      duration: 0.55,
      ease: 'power2.out',
      onComplete: () => {
        timelineRef.current?.kill();
        setDismissed(true);
      },
    });

    return () => {
      tween.kill();
    };
  }, [isReady, dismissed]);

  if (dismissed) return null;

  return (
    <div
      ref={overlayRef}
      data-testid="gpxroute-advert-overlay"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 25,
        backgroundColor: '#020617',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: isReady ? 'none' : 'auto',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <div
        ref={contentRef}
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '24px',
          userSelect: 'none',
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
      >
        {/* Background radar ring and glow */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            data-flash-radar="true"
            style={{
              position: 'absolute',
              width: '288px',
              height: '288px',
              borderRadius: '9999px',
              border: '1px solid rgba(16, 185, 129, 0.3)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              width: '256px',
              height: '256px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              filter: 'blur(48px)',
            }}
          />
        </div>

        {/* Emblem */}
        <div
          data-flash-badge="true"
          style={{
            position: 'relative',
            marginBottom: '16px',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            boxShadow: '0 0 25px rgba(16, 185, 129, 0.35)',
          }}
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#34d399"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
          </svg>
        </div>

        {/* Title */}
        <div style={{ position: 'relative', zIndex: 10, maxWidth: '448px', margin: '0 auto' }}>
          <h3
            data-flash-title="true"
            style={{
              margin: 0,
              fontSize: '28px',
              fontWeight: 900,
              color: '#ffffff',
              letterSpacing: '-0.02em',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
            }}
          >
            <span>GPXRoute</span>
            <span style={{ color: '#34d399' }}>°</span>
          </h3>
        </div>

        {/* Vector GPX Route Drawing Track */}
        <div
          style={{
            position: 'relative',
            zIndex: 10,
            width: '100%',
            maxWidth: '320px',
            height: '56px',
            margin: '8px 0',
          }}
        >
          <svg
            viewBox="0 0 280 50"
            style={{
              width: '100%',
              height: '100%',
              overflow: 'visible',
              filter: 'drop-shadow(0 0 8px rgba(16, 185, 129, 0.5))',
            }}
          >
            <path
              d="M 10 38 Q 70 8 140 28 T 270 12"
              fill="none"
              stroke="rgba(255, 255, 255, 0.1)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              data-flash-route-path="true"
              d="M 10 38 Q 70 8 140 28 T 270 12"
              fill="none"
              stroke="url(#gpxroute-flash-gradient)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="gpxroute-flash-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#34d399" />
                <stop offset="50%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
            <circle
              data-flash-tracker="true"
              cx="270"
              cy="12"
              r="4.5"
              fill="#34d399"
              stroke="#ffffff"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Route title using BlingText */}
        <div
          data-flash-bling="true"
          style={{
            position: 'relative',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            maxWidth: '420px',
            margin: '0 auto',
            padding: '6px 16px',
          }}
        >
          <BlingText
            text={displayTitle}
            fontSize="1.25rem"
            textColor="rgba(52, 211, 153, 0.95)"
            shineColor="#ffffff"
          />
        </div>
      </div>
    </div>
  );
}

export default AdvertOverlay;
