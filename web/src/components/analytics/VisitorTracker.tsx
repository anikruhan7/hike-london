'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { apiClient } from '@/lib/api-client';

const VISITOR_STORAGE_KEY = 'hl_visitor_id';

function getOrCreateVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const generated = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(VISITOR_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `v_anon_${Date.now().toString(36)}`;
  }
}

function detectDeviceType(): 'desktop' | 'mobile' | 'tablet' {
  const width = window.innerWidth;
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

/**
 * Lightweight anonymous public page-view tracker powering Admin Visitor Analytics charts.
 * Excludes /admin and deduplicates per navigation.
 */
export function VisitorTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin') || pathname.startsWith('/api')) return;
    if (lastTrackedRef.current === pathname) return;
    lastTrackedRef.current = pathname;

    const visitorId = getOrCreateVisitorId();
    const deviceType = detectDeviceType();
    const referrer = typeof document !== 'undefined' && document.referrer ? document.referrer : null;

    void apiClient
      .recordPageVisit({
        path: pathname,
        visitorId,
        deviceType,
        referrer,
      })
      .catch(() => {
        // Non-blocking telemetry
      });
  }, [pathname]);

  return null;
}
