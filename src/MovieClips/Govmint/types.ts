import type { CSSProperties } from 'react';

export interface GovmintProps {
  /** Container width constraint. Default: '100%'. */
  width?: string | number;
  /** Container height constraint. Default: '100%'. */
  height?: string | number;
  /** Primary portal headline. Default: 'Govmint'. */
  headline?: string;
  /** Supporting portal tagline. Default: 'HM Government Baseline Architecture & Verification Portal'. */
  tagline?: string;
  /** Security / classification badge text. Default: 'OFFICIAL'. */
  badgeText?: string;
  /** Standard status label. Default: 'BPSS Standard • WCAG 2.2 AA'. */
  statusText?: string;
  /** Call-to-action button label. Default: 'Access Portal'. */
  ctaLabel?: string;
  /** Call-to-action destination URL. Default: '/bpss-gates/'. */
  href?: string;
  /** Call-to-action link target attribute. Default: '_self'. */
  target?: '_blank' | '_self' | '_parent' | '_top';
  /** Whether the entrance choreography plays automatically. Default: true. */
  autoPlay?: boolean;
  /** Whether ambient radar scanning loops after entrance. Default: true. */
  loop?: boolean;
  /** GSAP timeline playback speed multiplier. Default: 1. */
  speed?: number;
  /** Callback fired when the intro sequence completes. */
  onComplete?: () => void;
  /** Custom CSS classes. */
  className?: string;
  /** Custom inline style overrides. */
  style?: CSSProperties;
}
