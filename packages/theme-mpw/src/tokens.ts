export const mpwTokens = {
  id: 'mpw_wordpress',
  name: 'Modern WordPress',
  version: '1.1.0',
  layout: {
    contentSize: '780px',
    wideSize: '1280px',
    headerMaxWidth: '1440px',
  },
  colors: {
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
  },
  typography: {
    fontSerif: "'EB Garamond', Georgia, 'Times New Roman', serif",
    fontSans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    fontMono: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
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
  },
} as const;

export type MpwTokens = typeof mpwTokens;
