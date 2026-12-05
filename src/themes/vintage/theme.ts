import type { ThemeDefinition } from '../types';

/**
 * Old-fashioned 1970s print & bakelite push-button theme for Modern Flash.
 */
export const vintageTheme: ThemeDefinition = {
  slug: 'vintage',
  displayName: 'Old Fashioned',
  palette: {
    primary: '#c26d1f',
    primaryHover: '#d9822b',
    primaryActive: '#9a5214',
    primaryGlow: 'rgba(194, 109, 31, 0.35)',
    secondary: '#2a211b',
    secondaryHover: '#3a2e26',
    background: '#1c1612',
    backgroundLight: '#f3ebd8',
    surface: '#2a211b',
    surfaceElevated: '#3a2e26',
    surfaceFrosted: 'rgba(245, 239, 224, 0.12)',
    textPrimary: '#f5efe0',
    textSecondary: '#d6c8b2',
    textMuted: '#a8967d',
    border: '#14100d',
    borderLight: '#cbbba0',
    focusRing: '#b45309',
    error: '#991b1b',
    success: '#2f5d3a',
    warning: '#b45309',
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
    fontFamily: 'Georgia, "Times New Roman", Times, serif',
    headlineFontFamily: 'Georgia, "Times New Roman", Times, serif',
    monoFontFamily: '"Courier New", Courier, monospace',
    weights: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    sizes: {
      xs: '12px',
      sm: '14px',
      md: '16px',
      lg: '19px',
      xl: '26px',
      xxl: '36px',
    },
  },
  radii: {
    xs: '2px',
    sm: '4px',
    md: '6px',
    lg: '10px',
    pill: '6px',
  },
  shadows: {
    subtle: '2px 2px 0px 0px #2b2118',
    elevated: '4px 4px 0px 0px #2b2118',
    glow: '0 0 0 3px rgba(180, 83, 9, 0.35)',
    insetBevel: 'inset 0 1px 0 rgba(255, 252, 240, 0.14)',
  },
  formFields: {
    minHeight: '44px',
    borderRadius: '6px',
    background: '#f5efe0',
    border: '2px solid #2b2118',
    color: '#231a14',
    fontSize: '16px',
    padding: '10px 14px',
    focusBorder: '#b45309',
    focusRing: '0 0 0 3px rgba(180, 83, 9, 0.35)',
  },
};

export default vintageTheme;
