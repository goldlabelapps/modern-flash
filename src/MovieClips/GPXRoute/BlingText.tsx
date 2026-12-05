import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export interface BlingTextProps {
  text?: string;
  fontSize?: number | string;
  textColor?: string;
  shineColor?: string;
  speed?: number;
  loop?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onFinish?: () => void;
}

export function BlingText({
  text = 'BLING',
  fontSize = '1.25rem',
  textColor = 'rgba(52, 211, 153, 0.95)',
  shineColor = '#ffffff',
  speed = 1,
  loop = true,
  className,
  style,
  onFinish,
}: BlingTextProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const shineEl = root.querySelector<HTMLElement>('[data-bling-shine="true"]');
    const textEl = root.querySelector<HTMLElement>('[data-bling-text="true"]');
    if (!shineEl || !textEl) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      gsap.set(shineEl, { xPercent: 0, opacity: 0 });
      gsap.set(textEl, { scale: 1 });
      return;
    }

    gsap.set(shineEl, { xPercent: -100 });
    gsap.set(textEl, { scale: 1, transformOrigin: 'center center' });

    const timeline = gsap.timeline({
      repeat: loop ? -1 : 0,
      repeatDelay: 0.8,
      onComplete: () => {
        onFinishRef.current?.();
      },
    });

    timeline.timeScale(speed);
    timeline.to(
      shineEl,
      {
        xPercent: 200,
        duration: 1.4,
        ease: 'power2.inOut',
      },
      0
    );
    timeline.to(
      textEl,
      {
        scale: 1.04,
        duration: 0.7,
        ease: 'sine.out',
        yoyo: true,
        repeat: 1,
      },
      0
    );

    return () => {
      timeline.kill();
    };
  }, [text, speed, loop]);

  return (
    <span
      ref={containerRef}
      data-bling-component="true"
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        userSelect: 'none',
        ...style,
      }}
    >
      <span
        data-bling-text="true"
        style={{
          position: 'relative',
          display: 'inline-block',
          fontSize: typeof fontSize === 'number' ? `${fontSize}px` : fontSize,
          fontWeight: 900,
          fontFamily: 'inherit',
          letterSpacing: '0.06em',
          color: textColor,
          backgroundImage: `linear-gradient(110deg, ${textColor} 0%, ${textColor} 40%, ${shineColor} 50%, ${textColor} 60%, ${textColor} 100%)`,
          backgroundSize: '200% 100%',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          overflow: 'hidden',
          maxWidth: '100%',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {text}
        <span
          data-bling-shine="true"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            background: `linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.1) 25%, ${shineColor} 50%, rgba(255, 255, 255, 0.1) 75%, transparent 100%)`,
            mixBlendMode: 'overlay',
            transform: 'translateX(-100%)',
          }}
        />
      </span>
    </span>
  );
}

export default BlingText;
