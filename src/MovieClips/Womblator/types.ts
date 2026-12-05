import type { CSSProperties } from 'react';

export type WomblatorMode = 'light' | 'dark';

export type WomblatorStageMode = 'notplaying' | 'playing' | 'waiting';

export interface WomblatorClip {
  id: string;
  episode: string;
  title: string;
  description: string;
  thumbnail: string;
  src: string;
  length: number;
  wombles: string[];
  tags: string[];
}

export interface ClipCardProps {
  clip: WomblatorClip;
  mode?: WomblatorMode;
  onClick?: (clip: WomblatorClip) => void;
}

export interface WomblatorProps {
  /**
   * Stage presentation width (defaults to '100%').
   */
  width?: number | string;

  /**
   * Stage presentation height (defaults to '100%').
   */
  height?: number | string;

  /**
   * Colour mode: 'dark' or 'light'.
   * Automatically detected from host documentElement or custom events when omitted.
   */
  mode?: WomblatorMode;

  /**
   * Alias for mode.
   */
  theme?: WomblatorMode;

  /**
   * Whether movie automatically begins playback on mount (defaults to true).
   */
  autoPlay?: boolean;

  /**
   * Whether animation sequence loops continuously (defaults to true).
   */
  loop?: boolean;

  /**
   * Timeline playback speed multiplier (defaults to 1).
   */
  speed?: number;

  /**
   * Callback fired whenever the sequence completes or repeats.
   */
  onComplete?: () => void;

  /**
   * Optional CSS class name attached to outer container.
   */
  className?: string;

  /**
   * Optional inline styles attached to outer container.
   */
  style?: CSSProperties;

  /**
   * Optional right offset override for the bottom-right ShareBtn (e.g. when hosted alongside a sound toggle).
   */
  shareRightOffset?: string;
}
