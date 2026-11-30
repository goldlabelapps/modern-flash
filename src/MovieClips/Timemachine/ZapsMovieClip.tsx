import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { resolveTimemachineColors, type TimemachineColors, type ResolvedTimemachineColors } from './types';

export interface ZapsMovieClipProps {
  playAnimationInTest?: boolean;
  isActive?: boolean;
  colors?: TimemachineColors | ResolvedTimemachineColors;
}

/**
 * ZapsMovieClip component.
 * Features:
 * - High-voltage electrical lightning sparks around the antenna
 * - Crackling opacity flicker and scale jitter
 * - High-energy surge when active
 * - Dynamic color palette support (light / dark / custom vars)
 */
export function ZapsMovieClip({
  playAnimationInTest = false,
  isActive = true,
  colors,
}: ZapsMovieClipProps) {
  const resolved = resolveTimemachineColors(colors);
  const zapsRef = useRef<SVGGElement | null>(null);

  const isTestEnv = process.env.NODE_ENV === 'test';
  const shouldAnimate = (!isTestEnv || playAnimationInTest) && isActive;

  useEffect(() => {
    if (!shouldAnimate || !zapsRef.current) return;

    const ctx = gsap.context(() => {
      // Rapid electric crackle and flicker
      gsap.to(zapsRef.current, {
        opacity: 0.25,
        duration: 0.12,
        repeat: -1,
        yoyo: true,
        ease: 'rough({ strength: 2, points: 14, randomize: true })',
      });

      // Subtle dimensional twitch
      gsap.to(zapsRef.current, {
        scale: 1.1,
        duration: 0.22,
        repeat: -1,
        yoyo: true,
        ease: 'power2.inOut',
        transformOrigin: 'center center',
      });
    }, zapsRef);

    return () => ctx.revert();
  }, [shouldAnimate]);

  return (
    <g
      ref={zapsRef}
      id="zaps"
      data-testid="zaps-movie-clip"
      transform="translate(184.928, 23.1097) rotate(-19) translate(-184.928, -23.1097)translate(165.2076, 5.7101)"
      fill={resolved.zap ?? resolved.primary}
      className="will-change-transform"
    >
      <polyline
        id="Fill-81"
        data-testid="zap-ray-1"
        points="25.9275154 28.5109495 21.9299285 13.0616453 16.8937264 17.3849229 11.175933 1.0612418 14.1835897 0 17.9702078 13.7226936 23.888151 9.32434589 26.625335 28.2987012 25.9275154 28.5109495"
      />
      <polyline
        id="Fill-82"
        data-testid="zap-ray-2"
        points="32.3593568 28.671351 31.7589073 28.5347127 35.3291473 15.5184335 29.8060942 16.577515 32.4837742 2.19377312 35.1398164 2.679298 32.1375691 14.3410762 38.336804 13.5936163 32.3593568 28.671351"
      />
      <polyline
        id="Fill-83"
        data-testid="zap-ray-3"
        points="20.9562267 33.37916 12.4038791 23.1977196 10.164365 28.252795 3.55271368e-15 18.0324694 1.88249016 16.1557187 9.66128572 25.1144357 12.5282966 19.6877906 21.4052114 32.9735658 20.9562267 33.37916"
      />
    </g>
  );
}

export default ZapsMovieClip;
