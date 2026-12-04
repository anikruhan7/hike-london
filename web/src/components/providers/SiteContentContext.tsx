'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { SiteContentMap } from '@shared/types';
import { apiClient } from '@/lib/api-client';
import { DEFAULT_SITE_CONTENT } from '@/lib/site-content-defaults';

interface SiteContentContextValue {
  content: SiteContentMap;
  refreshSiteContent: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextValue>({
  content: DEFAULT_SITE_CONTENT,
  refreshSiteContent: async () => {},
});

export function SiteContentProvider({
  initialContent,
  children,
}: {
  initialContent?: SiteContentMap;
  children: React.ReactNode;
}) {
  const [content, setContent] = useState<SiteContentMap>(initialContent ?? DEFAULT_SITE_CONTENT);

  const refreshSiteContent = useCallback(async () => {
    try {
      const live = await apiClient.getSiteContent();
      if (live && live.hero) {
        setContent(live);
      }
    } catch {
      // Keep clean default/initial content if API is briefly unavailable
    }
  }, []);

  useEffect(() => {
    if (!initialContent) {
      void refreshSiteContent();
    }
  }, [initialContent, refreshSiteContent]);

  return (
    <SiteContentContext.Provider value={{ content, refreshSiteContent }}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}
