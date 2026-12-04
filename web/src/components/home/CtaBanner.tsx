'use client';

import React from 'react';
import type { SiteCtaBannerContent } from '@shared/types';
import { Button } from '@/components/ui/button';
import { useBookDemo } from '@/components/modals/BookDemoContext';
import { useSiteContent } from '@/components/providers/SiteContentContext';

export function CtaBanner({ initialContent }: { initialContent?: SiteCtaBannerContent }) {
  const { openDemoModal } = useBookDemo();
  const { content } = useSiteContent();
  const data = initialContent ?? content.ctaBanner;

  return (
    <section className="w-full hl-cta-gradient py-16 sm:py-20 text-white">
      <div className="mx-auto max-w-[780px] px-4 sm:px-6 text-center space-y-5">
        <span className="inline-flex items-center rounded-full hl-glass-dark px-4 py-1 text-xs font-semibold uppercase tracking-wider text-[#6CE8D2]">
          {data.badgeText}
        </span>
        <h2 className="text-[28px] sm:text-[38px] lg:text-[42px] font-semibold leading-[1.18] tracking-[-0.02em] text-white">
          {data.heading}
        </h2>
        <p className="text-[15.5px] sm:text-[16.5px] text-slate-200 leading-relaxed max-w-xl mx-auto">
          {data.description}
        </p>
        <div className="pt-2">
          <Button
            variant="ice"
            onClick={() => openDemoModal('Only E-commerce')}
            className="h-[48px] px-8 text-[15px] rounded-xl font-semibold"
          >
            {data.buttonLabel}
          </Button>
        </div>
      </div>
    </section>
  );
}
