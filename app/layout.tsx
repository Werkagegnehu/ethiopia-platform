import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Around Ethiopia — Discover Places, Services & Businesses',
    template: '%s | Around Ethiopia',
  },
  description:
    'Around Ethiopia is Ethiopia\'s local discovery platform. Search and compare hotels, restaurants, hospitals, real estate, transport, and hundreds of services across Ethiopian cities.',
  keywords: [
    'Ethiopia', 'places', 'hotels', 'restaurants', 'Jimma', 'Addis Ababa',
    'local discovery', 'services', 'businesses', 'map', 'near me',
  ],
  authors: [{ name: 'Around Ethiopia' }],
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://aroundethiopia.com'),
  openGraph: {
    type: 'website',
    locale: 'en_ET',
    siteName: 'Around Ethiopia',
    title: 'Around Ethiopia — Everything Around You, In One Place',
    description: 'Discover places, services, businesses and experiences across Ethiopia.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Around Ethiopia',
    description: 'Discover places, services and businesses across Ethiopia.',
  },
  robots: { index: true, follow: true },
};

import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { LanguageProvider } from '@/context/LanguageContext';
import FloatingAIWidget from '@/components/ai/FloatingAIWidget';
import AuthModal from '@/components/auth/AuthModal';

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col antialiased">
        <ThemeProvider>
          <LanguageProvider>
            <AuthProvider>
              {children}
              <FloatingAIWidget />
              <AuthModal />
            </AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
