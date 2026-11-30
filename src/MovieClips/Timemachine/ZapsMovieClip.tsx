import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import {
  resolveTimemachineColors,
  type TimemachineColors,
  type ResolvedTimemachineColors,
} from './types';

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
      transform="translate(126.8324, 0)"
      fill={resolved.zap ?? resolved.primary}
      className="will-change-transform"
    >
      <polyline id="Fill-81" data-testid="Fill-81" points="18.2269014 20.4352258 15.4166197 9.36193548 11.8761972 12.4606452 7.85661972 0.760645161 9.97098592 0 12.6329577 9.83574194 16.7932394 6.68322581 18.7174648 20.2830968 18.2269014 20.4352258" fillRule="nonzero" />
      <polyline id="Fill-82" data-testid="Fill-82" points="22.7484507 20.5501935 22.326338 20.4522581 24.8361972 11.1228387 20.9535211 11.8819355 22.8359155 1.5723871 24.7030986 1.9203871 22.5925352 10.2789677 26.9505634 9.74322581 22.7484507 20.5501935" fillRule="nonzero" />
      <polyline id="Fill-83" data-testid="Fill-83" points="14.7321127 23.9245161 8.71985915 16.6269677 7.14549296 20.2501935 0 12.9247742 1.32338028 11.5796129 6.79183099 18.0007742 8.80732394 14.1112258 15.0477465 23.6338065 14.7321127 23.9245161" fillRule="nonzero" />
    </g>
  );
}

export default ZapsMovieClip;
