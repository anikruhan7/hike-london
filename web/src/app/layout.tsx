import type { Metadata } from 'next';
import './globals.css';
import { AppShell } from '@/components/layout/AppShell';
import { BookDemoProvider } from '@/components/modals/BookDemoContext';

function resolveSiteUrl(): URL {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined) ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined) ||
    'http://localhost:3000';
  try {
    return new URL(configured);
  } catch {
    return new URL('http://localhost:3000');
  }
}

export const metadata: Metadata = {
  metadataBase: resolveSiteUrl(),
  title: {
    default: 'Hike London | Smart E-commerce, Cloud POS & Inventory Platform',
    template: '%s | Hike London',
  },
  description:
    'Smart Technology, Stronger Business. Unified E-commerce storefronts, cloud POS, and real-time inventory management built by Hike London.',
  applicationName: 'Hike London',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: ['/favicon.ico'],
  },
  openGraph: {
    type: 'website',
    siteName: 'Hike London',
    title: 'Hike London | Smart E-commerce, Cloud POS & Inventory Platform',
    description:
      'Smart Technology, Stronger Business. Launch a high-converting E-commerce storefront synced in real time with Cloud POS and Inventory. 60% OFF Monthly & Lifetime plans.',
    images: [
      {
        url: '/brand/og-share.png',
        width: 1200,
        height: 630,
        alt: 'Hike London | Unified E-commerce, Cloud POS & Real-Time Inventory Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hike London | Smart E-commerce, Cloud POS & Inventory Platform',
    description:
      'Smart Technology, Stronger Business. Unified E-commerce, Cloud POS & real-time inventory with 60% OFF Monthly & Lifetime plans.',
    images: ['/brand/og-share.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans min-h-screen flex flex-col bg-white text-[#051B38]">
        <BookDemoProvider>
          <AppShell>{children}</AppShell>
        </BookDemoProvider>
      </body>
    </html>
  );
}
