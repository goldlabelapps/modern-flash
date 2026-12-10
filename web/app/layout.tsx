import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AuthProvider } from '@/components/AuthProvider';

export const metadata: Metadata = {
  title: 'Modern Flash',
  description: 'Modern Flash web application.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <body style={{ margin: 0, padding: 0, overflow: 'hidden', overscrollBehavior: 'none' }}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
