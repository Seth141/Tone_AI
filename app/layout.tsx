import type { Metadata, Viewport } from 'next';
import { Inter, Space_Mono } from 'next/font/google';
import { Providers } from '@/components/Providers';
import { AppShell } from '@/components/AppShell';
import { AppNav } from '@/components/AppNav';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const dotMatrixFallback = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-dotmatrix',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Tone AI',
  description: 'AI-powered gamified workout platform',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Glass Fitness',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#fdfbf7',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${dotMatrixFallback.variable}`}>
      <body className="antialiased min-h-screen bg-cream-50">
        <Providers>
          <AppShell>
            {/* Nav is mounted once here — always present for all app routes */}
            <AppNav />
            {children}
          </AppShell>
        </Providers>
      </body>
    </html>
  );
}
