import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import { Montserrat } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/components/providers/AppProviders';
import { AppShell } from '@/components/layout/AppShell';
import { PrivacyNoticeModal } from '@/components/privacy/PrivacyNoticeModal';
import { GlobalTagPopupHost } from '@/components/ui/GlobalTagPopupHost';
import ModalStacker from '@/components/ModalStacker';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-montserrat',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'wwme philippines web portal — diocese of parañaque',
  description:
    'Version 2 unified portal for Worldwide Marriage Encounter Philippines (Diocese of Parañaque): 10/10 Sacred Space Dialogue, 3-Tier Member Portal, and the Four Pillars powered by Firebase & Cloud Firestore.',
  manifest: '/manifest.json',
  icons: {
    icon: '/logos/WWME_Vertical_Logo_RGB_English.png',
    apple: '/logos/WWME_Vertical_Logo_RGB_English.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#CB333B',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={montserrat.variable} suppressHydrationWarning>
      <body className="min-h-svh min-w-0 overflow-x-clip break-words bg-[#FAF9F6] font-sans font-normal text-[#53565A] antialiased">
        <AppProviders>
          <Suspense fallback={<div className="min-h-svh bg-[#FAF9F6]" />}>
            <AppShell>{children}</AppShell>
          </Suspense>
          <PrivacyNoticeModal />
          <GlobalTagPopupHost />
          <ModalStacker />
        </AppProviders>
      </body>
    </html>
  );
}
