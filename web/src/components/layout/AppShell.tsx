'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { SiteContentProvider } from '@/components/providers/SiteContentContext';
import { VisitorTracker } from '@/components/analytics/VisitorTracker';

/**
 * Separates the public marketing website shell from the standalone Admin workspace
 * so /admin never duplicates the public Navbar, mobile menu, logo, or Footer.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');

  if (isAdminRoute) {
    return <main className="flex-1 min-h-screen">{children}</main>;
  }

  return (
    <SiteContentProvider>
      <VisitorTracker />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <MobileBottomNav />
    </SiteContentProvider>
  );
}
