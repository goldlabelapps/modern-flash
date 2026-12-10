import type { ThemeSiteConfig } from '@modern-techstack/theme-mpw';

export const siteConfig: ThemeSiteConfig = {
  siteName: 'Modern Flash',
  homeHref: '/',
  navItems: [
    { label: 'Home', href: '/' },
    { label: 'Admin', href: '/admin' },
  ],
  cta: {
    label: 'Manage Routes',
    href: '/admin',
  },
  footerColumns: [
    {
      heading: 'Platform',
      links: [
        { label: 'Home', href: '/' },
        { label: 'Admin CMS', href: '/admin' },
      ],
    },
    {
      heading: 'Ecosystem',
      links: [
        { label: 'Modern WordPress', href: 'https://modern-wordpress.pro/', external: true },
        { label: 'Modern Publishing', href: 'https://modern-publishing.pro/', external: true },
        { label: 'Modern Flash', href: 'https://modern-flash.pro/', external: true },
      ],
    },
    {
      heading: 'Standards',
      links: [
        { label: 'Government Standard', href: 'https://github.com/modern-techstack/government-standard', external: true },
        { label: 'GitHub Repository', href: 'https://github.com/modern-techstack/modern-flash', external: true },
      ],
    },
    {
      heading: 'Design System',
      links: [
        { label: '@modern-techstack/theme-mpw', href: '/' },
      ],
    },
  ],
  footerTagline: 'Code is Free.',
  conformanceHref: 'https://github.com/modern-techstack/government-standard',
  conformanceLabel: 'Government Standard',
};
