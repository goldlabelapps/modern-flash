import type { CSSProperties } from 'react';

export type BudBuddiesMode = 'light' | 'dark';

export interface BudBuddiesProps {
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
   */
  mode?: BudBuddiesMode;

  /**
   * Alias for mode.
   */
  theme?: BudBuddiesMode;

  /**
   * Whether movie automatically begins playback on mount (defaults to true).
   */
  autoPlay?: boolean;

  /**
   * Whether animations loop continuously (defaults to true).
   */
  loop?: boolean;

  /**
   * Timeline playback speed multiplier (defaults to 1).
   */
  speed?: number;

  /**
   * Optional callback fired when the intro finishes and transitions to the 3D Info Dice.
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
}
