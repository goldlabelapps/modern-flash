/**
 * Modern Flash Next.js theme tokens derived from Modern WordPress (`mpw_wordpress/theme.json`).
 */

export const theme = {
  layout: {
    contentSize: '780px',
    wideSize: '1280px',
  },
  colors: {
    blueberry: '#3858e9',
    deepBlueberry: '#213fd4',
    darkBlueberry: '#0828bb',
    blueberryTint: '#c7d1ff',
    blueberrySurface: '#eff2ff',
    charcoal1: '#1e1e1e',
    charcoal2: '#23282d',
    charcoal3: '#40464d',
    charcoal4: '#656a71',
    lightGrey1: '#d9d9d9',
    lightGrey2: '#f6f6f6',
    white: '#ffffff',
    emerald: '#00a32a',
  },
  fonts: {
    heading: "'EB Garamond', Georgia, 'Times New Roman', serif",
    body: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    mono: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  fontSizes: {
    small: '14px',
    normal: '16px',
    medium: '20px',
    heading4: '30px',
    heading3: '36px',
    heading2: 'clamp(28.836px, 1.802rem + ((1vw - 3.2px) * 2.52), 50px)',
    heading1: 'clamp(42px, 5vw, 70px)',
    headingCta: 'clamp(48px, 8vw, 120px)',
  },
} as const;

export const themeCssVariables = `
  :root {
    --wp--preset--color--blueberry-1: ${theme.colors.blueberry};
    --wp--preset--color--deep-blueberry: ${theme.colors.deepBlueberry};
    --wp--preset--color--dark-blueberry: ${theme.colors.darkBlueberry};
    --wp--preset--color--blueberry-3: ${theme.colors.blueberryTint};
    --wp--preset--color--blueberry-4: ${theme.colors.blueberrySurface};
    --wp--preset--color--charcoal-1: ${theme.colors.charcoal1};
    --wp--preset--color--charcoal-2: ${theme.colors.charcoal2};
    --wp--preset--color--charcoal-3: ${theme.colors.charcoal3};
    --wp--preset--color--charcoal-4: ${theme.colors.charcoal4};
    --wp--preset--color--light-grey-1: ${theme.colors.lightGrey1};
    --wp--preset--color--light-grey-2: ${theme.colors.lightGrey2};
    --wp--preset--color--white: ${theme.colors.white};
    --wp--preset--color--emerald: ${theme.colors.emerald};
    --wp--preset--font-family--eb-garamond: ${theme.fonts.heading};
    --wp--preset--font-family--inter: ${theme.fonts.body};
    --wp--preset--font-family--monospace: ${theme.fonts.mono};
    --wp--preset--font-size--small: ${theme.fontSizes.small};
    --wp--preset--font-size--normal: ${theme.fontSizes.normal};
    --wp--preset--font-size--medium: ${theme.fontSizes.medium};
    --wp--preset--font-size--heading-4: ${theme.fontSizes.heading4};
    --wp--preset--font-size--heading-3: ${theme.fontSizes.heading3};
    --wp--preset--font-size--heading-2: ${theme.fontSizes.heading2};
    --wp--preset--font-size--heading-1: ${theme.fontSizes.heading1};
    --wp--preset--font-size--heading-cta: ${theme.fontSizes.headingCta};
  }
`;
