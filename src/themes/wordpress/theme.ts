import type { ThemeDefinition } from '../types';

/**
 * Raw colour palette presets sourced from Modern WordPress (`mpw_wordpress/theme.json`).
 */
export const WORDPRESS_PRESET_COLORS = {
  blueberry1: '#3858e9',
  deepBlueberry: '#213fd4',
  darkBlueberry: '#0828bb',
  blueberry3: '#c7d1ff',
  blueberry4: '#eff2ff',
  charcoal1: '#1e1e1e',
  charcoal2: '#23282d',
  charcoal3: '#40464d',
  charcoal4: '#656a71',
  lightGrey1: '#d9d9d9',
  lightGrey2: '#f6f6f6',
  white: '#ffffff',
  emerald: '#00a32a',
} as const;

/**
 * Fluid and fixed font size presets from Modern WordPress (`mpw_wordpress/theme.json`).
 */
export const WORDPRESS_FONT_SIZES = {
  small: '14px',
  normal: '16px',
  medium: '20px',
  heading4: '30px',
  heading3: '36px',
  heading2: 'clamp(28.836px, 1.802rem + ((1vw - 3.2px) * 2.52), 50px)',
  heading1: 'clamp(42px, 5vw, 70px)',
  headingCta: 'clamp(48px, 8vw, 120px)',
} as const;

/**
 * Modern WordPress theme definition for Modern Flash.
 *
 * Calibrated from `mpw_wordpress/theme.json`:
 * - Blueberry interactive accents (`#3858e9`, `#213fd4`, `#0828bb`)
 * - Charcoal ink hierarchy (`#1e1e1e` through `#656a71`)
 * - Crisp light surfaces (`#ffffff`, `#f6f6f6`, `#eff2ff`)
 * - Conformance Emerald (`#00a32a`)
 * - EB Garamond display headings, Inter UI body, and IBM Plex Mono code
 */
export const wordpressTheme: ThemeDefinition = {
  slug: 'wordpress',
  displayName: 'Modern WordPress',
  palette: {
    primary: WORDPRESS_PRESET_COLORS.blueberry1,
    primaryHover: WORDPRESS_PRESET_COLORS.deepBlueberry,
    primaryActive: WORDPRESS_PRESET_COLORS.darkBlueberry,
    primaryGlow: 'rgba(56, 88, 233, 0.45)',
    secondary: WORDPRESS_PRESET_COLORS.white,
    secondaryHover: WORDPRESS_PRESET_COLORS.blueberry4,
    background: WORDPRESS_PRESET_COLORS.white,
    backgroundLight: WORDPRESS_PRESET_COLORS.lightGrey2,
    surface: WORDPRESS_PRESET_COLORS.charcoal1,
    surfaceElevated: WORDPRESS_PRESET_COLORS.charcoal2,
    surfaceFrosted: WORDPRESS_PRESET_COLORS.blueberry4,
    textPrimary: WORDPRESS_PRESET_COLORS.charcoal1,
    textSecondary: WORDPRESS_PRESET_COLORS.charcoal3,
    textMuted: WORDPRESS_PRESET_COLORS.charcoal4,
    border: WORDPRESS_PRESET_COLORS.lightGrey1,
    borderLight: WORDPRESS_PRESET_COLORS.blueberry4,
    focusRing: 'rgba(56, 88, 233, 0.55)',
    error: '#dc2626',
    success: WORDPRESS_PRESET_COLORS.emerald,
    warning: '#d97706',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    xxl: '48px',
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    headlineFontFamily: "'EB Garamond', Georgia, 'Times New Roman', serif",
    monoFontFamily: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    weights: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    sizes: {
      xs: WORDPRESS_FONT_SIZES.small,
      sm: WORDPRESS_FONT_SIZES.normal,
      md: WORDPRESS_FONT_SIZES.medium,
      lg: WORDPRESS_FONT_SIZES.heading4,
      xl: WORDPRESS_FONT_SIZES.heading3,
      xxl: WORDPRESS_FONT_SIZES.heading1,
    },
  },
  radii: {
    xs: '4px',
    sm: '6px',
    md: '10px',
    lg: '16px',
    pill: '9999px',
  },
  shadows: {
    subtle: '0 2px 8px rgba(30, 30, 30, 0.12)',
    elevated: '0 8px 32px rgba(30, 30, 30, 0.22)',
    glow: '0 4px 20px rgba(56, 88, 233, 0.35)',
    insetBevel: 'inset 0 1px 0 rgba(255, 255, 255, 0.35)',
  },
  formFields: {
    minHeight: '48px',
    borderRadius: '8px',
    background: WORDPRESS_PRESET_COLORS.white,
    border: `1px solid ${WORDPRESS_PRESET_COLORS.lightGrey1}`,
    color: WORDPRESS_PRESET_COLORS.charcoal1,
    fontSize: WORDPRESS_FONT_SIZES.normal,
    padding: '12px 16px',
    focusBorder: WORDPRESS_PRESET_COLORS.blueberry1,
    focusRing: '0 0 0 3px rgba(56, 88, 233, 0.35)',
  },
};

export default wordpressTheme;
