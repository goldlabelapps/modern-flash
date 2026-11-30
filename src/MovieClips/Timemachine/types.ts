export type TimemachineTheme = 'light' | 'dark';
export type TimemachineTone = 'light' | 'dark';

export interface TimemachineColors {
  /**
   * Primary structural outline/frame/chassis color, struts, dish, antenna, clock bezels & hands, and pilot silhouette.
   * Default: '#000000' (light mode) / '#FFFFFE' (dark mode).
   */
  primary?: string;
  /**
   * Secondary interior fill / clock dial faces / pilot highlights / rivets / cog teeth.
   * Default: '#FFFFFE' (light mode) / '#000000' (dark mode).
   */
  secondary?: string;
  /**
   * Tertiary subtle accent / cog central hub spindle.
   * Default: '#E5E5E0' (light mode) / '#1F2937' (dark mode).
   */
  tertiary?: string;
  /**
   * Antenna electrical zap discharge arcs.
   * Defaults to primary color ('#000000' light / '#FFFFFE' dark) or custom accent.
   */
  zap?: string;
  /**
   * Control panel accent buttons.
   * Default: '#F4E92A'.
   */
  accent?: string;
  /**
   * Control panel alternate buttons.
   * Default: '#FFFFFE' (light mode) / '#000000' (dark mode).
   */
  buttonAlt?: string;
  /**
   * Thrust exhaust smoke and directional steering puffs.
   * Default: '#1E293B' (light mode) / '#EDF6F5' (dark mode).
   */
  puff?: string;
  /**
   * Lateral speed zoom streaks and windlines.
   * Default: '#64748B' (light mode) / '#CDE4E4' (dark mode).
   */
  zoom?: string;
}

export type ResolvedTimemachineColors = Required<TimemachineColors>;

export interface TimemachineThemeOptions {
  /**
   * Environment theme preset: 'light' (for light backgrounds) or 'dark' (for dark backgrounds).
   */
  theme?: TimemachineTheme | TimemachineColors;
  /**
   * Environment mode shortcut: 'light' | 'dark'.
   */
  mode?: TimemachineTheme;
  /**
   * Custom color variables override or preset theme name.
   */
  colors?: TimemachineColors | TimemachineTheme;
  /**
   * Semantic background flag: when true, indicates the graphic sits on a dark canvas,
   * producing an inverted light vehicle.
   */
  onDark?: boolean;
  /**
   * Semantic inversion flag: when true, inverts the default black-on-white line art into white.
   */
  inverted?: boolean;
  /**
   * Literal graphic ink tone: 'light' (white line art) or 'dark' (black line art).
   */
  tone?: TimemachineTone;
}

export const TIMEMACHINE_PALETTES: Record<TimemachineTheme, ResolvedTimemachineColors> = {
  light: {
    primary: '#000000',
    secondary: '#FFFFFE',
    tertiary: '#E5E5E0',
    zap: '#000000',
    accent: '#F4E92A',
    buttonAlt: '#FFFFFE',
    puff: '#1E293B',
    zoom: '#64748B',
  },
  dark: {
    primary: '#FFFFFE',
    secondary: '#000000',
    tertiary: '#1F2937',
    zap: '#FFFFFE',
    accent: '#F4E92A',
    buttonAlt: '#000000',
    puff: '#EDF6F5',
    zoom: '#CDE4E4',
  },
};

/**
 * Resolves the active color palette for the Timemachine graphic.
 * Supports theme ('light' | 'dark'), explicit mode, onDark/inverted/tone aliases, or custom color variables.
 */
export function resolveTimemachineColors(
  themeOrOptions?: TimemachineTheme | TimemachineColors | TimemachineThemeOptions,
  colorsOverride?: TimemachineTheme | TimemachineColors
): ResolvedTimemachineColors {
  let baseTheme: TimemachineTheme = 'dark';
  let overrides: Partial<TimemachineColors> = {};

  if (typeof themeOrOptions === 'string') {
    if (themeOrOptions === 'dark' || themeOrOptions === 'light') {
      baseTheme = themeOrOptions;
    }
  } else if (typeof themeOrOptions === 'object' && themeOrOptions !== null) {
    const opts = themeOrOptions as TimemachineThemeOptions & TimemachineColors;

    // Check semantic flags
    if (opts.onDark === true || opts.inverted === true || opts.tone === 'light') {
      baseTheme = 'dark';
    } else if (opts.onDark === false || opts.inverted === false || opts.tone === 'dark') {
      baseTheme = 'light';
    } else if (opts.theme === 'dark' || opts.theme === 'light') {
      baseTheme = opts.theme;
    } else if (opts.mode === 'dark' || opts.mode === 'light') {
      baseTheme = opts.mode;
    } else if (opts.colors === 'dark' || opts.colors === 'light') {
      baseTheme = opts.colors;
    }

    // Extract any color object overrides
    if (typeof opts.theme === 'object' && opts.theme !== null) {
      overrides = { ...overrides, ...opts.theme };
    }
    if (typeof opts.colors === 'object' && opts.colors !== null) {
      overrides = { ...overrides, ...opts.colors };
    }

    // Direct color keys on object
    if (opts.primary) overrides.primary = opts.primary;
    if (opts.secondary) overrides.secondary = opts.secondary;
    if (opts.tertiary) overrides.tertiary = opts.tertiary;
    if (opts.zap) overrides.zap = opts.zap;
    if (opts.accent) overrides.accent = opts.accent;
    if (opts.buttonAlt) overrides.buttonAlt = opts.buttonAlt;
    if (opts.puff) overrides.puff = opts.puff;
    if (opts.zoom) overrides.zoom = opts.zoom;
  }

  if (typeof colorsOverride === 'string') {
    if (colorsOverride === 'dark' || colorsOverride === 'light') {
      baseTheme = colorsOverride;
    }
  } else if (typeof colorsOverride === 'object' && colorsOverride !== null) {
    overrides = { ...overrides, ...colorsOverride };
  }

  const base = TIMEMACHINE_PALETTES[baseTheme];

  const primary = overrides.primary ?? base.primary;
  const secondary = overrides.secondary ?? base.secondary;
  const tertiary = overrides.tertiary ?? base.tertiary;
  const zap = overrides.zap ?? overrides.primary ?? base.zap;
  const accent = overrides.accent ?? base.accent;
  const buttonAlt = overrides.buttonAlt ?? base.buttonAlt;
  const puff = overrides.puff ?? base.puff;
  const zoom = overrides.zoom ?? base.zoom;

  return {
    primary,
    secondary,
    tertiary,
    zap,
    accent,
    buttonAlt,
    puff,
    zoom,
  };
}
