import type { CSSProperties } from 'react';

export type TypewriterMode = 'light' | 'dark';

export interface TypewriterProps {
  /**
   * Text or HTML/markup to type onto the page.
   * Supports line breaks (`\n`, `<br>`, `<p>`, `<div>`) and inline formatting
   * (`<strong>`, `<b>`, `<em>`, `<i>`, `<u>`, `<span>`, `<h1>`–`<h3>`, `<small>`).
   * Defaults to 'Modern Publishing'.
   */
  text?: string;

  /**
   * Stage presentation width (defaults to '100%').
   */
  width?: number | string;

  /**
   * Stage presentation height (defaults to '100%').
   */
  height?: number | string;

  /**
   * Color mode: 'dark' or 'light'.
   * Automatically detected from host documentElement or custom events when omitted.
   */
  mode?: TypewriterMode;

  /**
   * Alias for mode.
   */
  theme?: TypewriterMode;

  /**
   * Whether movie automatically begins playback on mount (defaults to true).
   */
  autoPlay?: boolean;

  /**
   * Whether animation sequence loops continuously (defaults to false).
   */
  loop?: boolean;

  /**
   * Timeline playback speed multiplier (defaults to 1).
   */
  speed?: number;

  /**
   * Duration in seconds to hold the completed page on stage before completing/looping.
   * Defaults to 3.0 seconds.
   */
  holdDuration?: number;

  /**
   * Base interval in seconds between keystrokes before speed multiplier.
   * Defaults to 0.085 seconds.
   */
  charInterval?: number;

  /**
   * Enable Web Audio mechanical typewriter clack and carriage bell (defaults to true).
   */
  sound?: boolean;

  /**
   * Optional override for paper background colour.
   */
  paperColor?: string;

  /**
   * Optional override for stamped ink colour.
   */
  inkColor?: string;

  /**
   * Optional override for base font size in px on the 1200x630 stage (defaults to 92).
   */
  fontSize?: number;

  /**
   * Callback fired whenever the sequence completes or repeats.
   */
  onComplete?: () => void;

  /**
   * Optional click handler fired when the paper card is clicked.
   */
  onClick?: () => void;

  /**
   * Optional URL to navigate to when the paper card is clicked.
   */
  href?: string;

  /**
   * Optional link target when `href` is provided (defaults to '_self').
   */
  target?: string;

  /**
   * Optional CSS class name attached to outer container.
   */
  className?: string;

  /**
   * Optional inline styles attached to outer container.
   */
  style?: CSSProperties;
}
