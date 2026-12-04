import type { Metadata } from 'next';
import './globals.css';
import { AppShell } from '@/components/layout/AppShell';
import { BookDemoProvider } from '@/components/modals/BookDemoContext';

export const metadata: Metadata = {
  title: 'Hike London | Smart E-commerce, Cloud POS & Inventory Platform',
  description:
    'Smart Technology, Stronger Business. Unified E-commerce storefronts, cloud POS, and real-time inventory management built by Hike London.',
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
