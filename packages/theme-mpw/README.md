# `@modern-techstack/theme-mpw`

Modular Next.js editorial design system ported from the Modern WordPress (`mpw_wordpress`) block theme.

## Usage in any Next.js App Router project

1. Install the package:

```bash
pnpm add @modern-techstack/theme-mpw
```

2. Import the theme stylesheet and wrap your layout in `ThemeShell`:

```tsx
import '@modern-techstack/theme-mpw/styles.css';
import { ThemeShell, type ThemeSiteConfig } from '@modern-techstack/theme-mpw';

const siteConfig: ThemeSiteConfig = {
  siteName: 'My Next App',
  navItems: [
    { label: 'Home', href: '/' },
    { label: 'Admin', href: '/admin' },
  ],
  cta: { label: 'Get started', href: '/admin' },
  footerColumns: [],
  footerTagline: 'Code is Free.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <ThemeShell config={siteConfig}>{children}</ThemeShell>
      </body>
    </html>
  );
}
```

3. Compose pages with `Hero`, `SectionBand`, `FeaturePillars`, `CardGrid`, `Card`, `ArticleLayout`, `CtaBand`, `Button`, and `Badge`.
