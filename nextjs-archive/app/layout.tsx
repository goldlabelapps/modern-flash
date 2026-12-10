import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Press_Start_2P, Silkscreen } from 'next/font/google';
import 'modern-flash/styles.css';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '../lib/movies';
import { theme, themeCssVariables } from '../lib/theme';

const pressStart2P = Press_Start_2P({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-press-start-2p',
});

const silkscreen = Silkscreen({
  weight: ['400', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-silkscreen',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    'Modern Flash',
    'Next.js',
    'React',
    'SVG animation',
    'GSAP',
    'ActionScript',
    'MovieClip',
    'vector graphics',
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_GB',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: '/icon-512.png',
        width: 512,
        height: 512,
        alt: 'Modern Flash logo',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: ['/icon-512.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: SITE_NAME,
  },
};

export const viewport: Viewport = {
  themeColor: theme.colors.blueberry,
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={`${pressStart2P.variable} ${silkscreen.variable}`}>
      <head>
        <style>{`
          ${themeCssVariables}
          * {
            box-sizing: border-box;
          }
          html, body {
            width: 100%;
            height: 100%;
            height: 100dvh;
            margin: 0;
            padding: 0;
            overflow: hidden;
            overscroll-behavior: none;
            background-color: var(--wp--preset--color--blueberry-1, ${theme.colors.blueberry});
            color: var(--wp--preset--color--white, ${theme.colors.white});
            font-family: var(--wp--preset--font-family--inter, ${theme.fonts.body});
            line-height: 1.5;
          }
          .skip-link {
            position: absolute;
            top: -100px;
            left: 16px;
            padding: 8px 16px;
            background: var(--wp--preset--color--charcoal-1, ${theme.colors.charcoal1});
            color: var(--wp--preset--color--white, ${theme.colors.white});
            z-index: 100;
            text-decoration: none;
            border-radius: 4px;
            font-size: 14px;
          }
          .skip-link:focus {
            top: 16px;
          }
          .sr-only {
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border: 0;
          }
        `}</style>
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <main id="main-content" style={{ width: '100vw', height: '100dvh', overflow: 'hidden' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
