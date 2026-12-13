'use client';

import React from 'react';
import Link from 'next/link';
import { Check, Globe, Layers, ShoppingBag, Store, Tag } from 'lucide-react';
import type { SiteFeatureSectionContent } from '@shared/types';
import { MotionReveal } from '@/components/ui/MotionReveal';
import { useSiteContent } from '@/components/providers/SiteContentContext';

const CHANNELS = [
  { icon: Globe, label: 'Webstore' },
  { icon: Store, label: 'In-Store POS' },
  { icon: ShoppingBag, label: 'Amazon' },
  { icon: Tag, label: 'eBay' },
];

export function FeatureInventory({
  initialContent,
}: {
  initialContent?: SiteFeatureSectionContent;
}) {
  const { content } = useSiteContent();
  const data = initialContent ?? content.featureInventory;

  return (
    <section className="w-full bg-[#F8FAFC] py-14 sm:py-16 lg:py-20 overflow-hidden border-y border-slate-200/70">
      <div className="em-container grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
        {/* Left Visual: Vibrant Colorful Retail Inventory Photography */}
        <MotionReveal direction="left" className="lg:col-span-6">
          <div className="rounded-3xl bg-white p-3.5 sm:p-5 border border-slate-200/90 shadow-md space-y-3.5">
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 shadow-sm">
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src="/images/home/feature-inventory.jpg"
                  alt="Retail manager inspecting live multi-channel inventory metrics on a tablet beside colorful organized stock shelves"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CHANNELS.map((ch) => {
                const Icon = ch.icon;
                return (
                  <div
                    key={ch.label}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-[#F0FAF8] border border-[#00A88F]/20 px-2.5 py-2 text-[11px] font-semibold text-[#051B38]"
                  >
                    <Icon className="h-3.5 w-3.5 text-[#007F6B] shrink-0" />
                    <span className="truncate">{ch.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </MotionReveal>

        {/* Right Text Content */}
        <MotionReveal direction="right" delayMs={100} className="lg:col-span-6 space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#0A356B]">
            <Layers className="h-3.5 w-3.5 text-[#00A88F]" />
            Real-Time Stock Sync
          </span>
          <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#051B38] leading-tight">
            {data.heading}
          </h2>
          <p className="text-[15.5px] leading-[1.68] text-[#334155]">
            {data.description}
          </p>
          <ul className="space-y-3 pt-1">
            {data.bullets.map((text) => (
              <li key={text} className="flex items-start gap-3 text-[14.5px] sm:text-[15px] text-[#1E293B]">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#00A88F] text-white shadow-xs">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2">
            <Link
              href="/solutions/inventory-management"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#007F6B] hover:text-[#051B38] hover:underline"
            >
              {data.ctaLabel}
            </Link>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
