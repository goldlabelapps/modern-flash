import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { EB_Garamond, IBM_Plex_Mono, Inter } from 'next/font/google';
import '@modern-techstack/theme-mpw/styles.css';
import './globals.css';
import { ThemeShell } from '@modern-techstack/theme-mpw';
import { AuthProvider } from '@/components/AuthProvider';
import { siteConfig } from '@/lib/theme-config';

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
  title: 'Modern Flash',
  description: 'Modern Flash web application.',
  icons: {
    icon: '/favicon.svg',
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
          <ThemeShell config={siteConfig}>{children}</ThemeShell>
        </AuthProvider>
      </body>
    </html>
  );
}
