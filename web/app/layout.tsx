import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { EB_Garamond, IBM_Plex_Mono, Inter } from 'next/font/google';
import '@modern-techstack/theme-mpw/styles.css';
import './globals.css';
import { AuthProvider } from '@/components/AuthProvider';
import { WebThemeShell } from '@/components/WebThemeShell';

const ebGaramond = EB_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-eb-garamond',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://modern-flash.pro'),
  title: 'Modern Flash',
  description: 'Modern Flash web application.',
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    title: 'Modern Flash',
    description: 'Interactive vector graphics, physics, and retro audio built with Modern Flash.',
    images: [{ url: '/modern-flash-og.png', alt: 'Modern Flash' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Modern Flash',
    description: 'Interactive vector graphics, physics, and retro audio built with Modern Flash.',
    images: ['/modern-flash-og.png'],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en-GB"
      className={`${ebGaramond.variable} ${inter.variable} ${ibmPlexMono.variable}`}
    >
      <body>
        <AuthProvider>
          <WebThemeShell>{children}</WebThemeShell>
        </AuthProvider>
      </body>
    </html>
  );
}
