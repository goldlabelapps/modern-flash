import type { CSSProperties } from 'react';

export type ThreeDDiceMode = 'light' | 'dark';

export type ThreeDDiceState = 'unrolled' | 'wrapping' | 'die' | 'rolling';

export interface ThreeDDiceProps {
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
   * Automatically detected from host documentElement when omitted.
   */
  mode?: ThreeDDiceMode;

  /**
   * Alias for mode.
   */
  theme?: ThreeDDiceMode;

  /**
   * Initial stage state (defaults to 'die').
   */
  initialState?: 'unrolled' | 'die';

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
   * Callback fired whenever the stage state changes.
   */
  onStateChange?: (state: ThreeDDiceState) => void;

  /**
   * Optional callback fired when one of the 6 cards is opened.
   */
  onCardSelect?: (cardId: string) => void;

  /**
   * Optional callback fired when a roll or wrap sequence completes.
   */
  onComplete?: () => void;

  /**
   * Optional right offset override for the bottom-right ShareBtn (e.g. when hosted alongside a sound toggle).
   */
  shareRightOffset?: string;

  /**
   * Optional CSS class name attached to outer container.
   */
  className?: string;

  /**
   * Optional inline styles attached to outer container.
   */
  style?: CSSProperties;
}
