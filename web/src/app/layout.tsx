import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Nika Browser - Next Generation Browser Automation',
  description: 'Powerful browser automation platform for managing profiles, creating automations, and scaling your workflows.',
  keywords: ['browser automation', 'profile management', 'scraping', 'bot detection', 'fingerprinting'],
  authors: [{ name: 'Nika Browser Team' }],
  openGraph: {
    title: 'Nika Browser - Next Generation Browser Automation',
    description: 'Powerful browser automation platform',
    type: 'website',
    locale: 'en_US',
  },
};

export const viewport: Viewport = {
  themeColor: '#0f172a',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen">
        {children}
      </body>
    </html>
  );
}
