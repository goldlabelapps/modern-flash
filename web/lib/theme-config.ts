import { createElement } from 'react';
import type { ThemeSiteConfig } from '@modern-techstack/theme-mpw';

export const siteConfig: ThemeSiteConfig = {
  siteName: 'Modern Flash',
  homeHref: '/',
  brandLogo: createElement('img', {
    src: '/favicon.svg',
    alt: '',
    width: 30,
    height: 30,
    className: 'mpw-brand-logo',
    'aria-hidden': true,
  }),
  navItems: [
    { label: 'Home', href: '/' },
    { label: 'Admin', href: '/admin' },
  ],
  cta: {
    label: 'Admin',
    href: '/admin',
  },
  footerColumns: [
    {
      heading: 'Platform',
      links: [
        { label: 'Home', href: '/' },
        { label: 'Admin CMS', href: '/admin' },
        { label: 'Modern Flash Book (£25)', href: 'https://modern-publishing.pro/books/modern-flash/', external: true },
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
      heading: 'Open Source',
      links: [
        { label: 'Government Standard', href: 'https://github.com/modern-techstack/government-standard', external: true },
        { label: 'GitHub Repository', href: 'https://github.com/modern-techstack/modern-flash', external: true },
      ],
    },
    {
      heading: 'Packages',
      links: [
        { label: '@modern-techstack/theme-mpw', href: '/' },
      ],
    },
  ],
  footerTagline: 'Code is Free.',
  conformanceHref: '/government-standard-audit',
  conformanceLabel: createElement('img', {
    src: '/government-standard-badge.svg',
    alt: 'Government Standard: Compliant',
    width: 215,
    height: 20,
    style: { display: 'block' },
  }),
};
