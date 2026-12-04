'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, Globe, ShoppingBag, Store, Tag } from 'lucide-react';
import type { SiteFeatureSectionContent } from '@shared/types';
import { MotionReveal } from '@/components/ui/MotionReveal';
import { useSiteContent } from '@/components/providers/SiteContentContext';

const VARIANTS = [
  { name: 'Royal Navy', hex: '#0A356B', onHand: 24, allocated: 8, incoming: 30 },
  { name: 'Emerald Teal', hex: '#00A88F', onHand: 18, allocated: 5, incoming: 20 },
  { name: 'Signal Coral', hex: '#E05359', onHand: 12, allocated: 9, incoming: 25 },
  { name: 'Forest Pine', hex: '#10B981', onHand: 31, allocated: 4, incoming: 15 },
  { name: 'Amber Ochre', hex: '#F59E0B', onHand: 9, allocated: 6, incoming: 40 },
  { name: 'Indigo Slate', hex: '#6366F1', onHand: 22, allocated: 7, incoming: 10 },
];

const CHANNELS = [
  { icon: Globe, label: 'Web' },
  { icon: Store, label: 'POS' },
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
  const [activeVariant, setActiveVariant] = useState(VARIANTS[0]);

  return (
    <section className="w-full bg-[#F8FAFC] py-14 sm:py-16 lg:py-20 overflow-hidden border-y border-slate-200/70">
      <div className="em-container grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
        {/* Left Visual: Architectural Slate-Glass Laptop Inventory Editor + Responsive Channel Sync */}
        <MotionReveal direction="left" className="lg:col-span-6">
          <div className="relative rounded-3xl bg-gradient-to-br from-[#FFFFFF] via-[#F1F5F9] to-[#E8EFF7] p-4 sm:p-7 border border-slate-200/90 shadow-md space-y-4 sm:space-y-0">
            {/* Laptop Screen Mockup */}
            <div className="rounded-2xl bg-[#061224] p-2.5 shadow-xl sm:max-w-[440px]">
              <div className="rounded-xl bg-white overflow-hidden">
                <div className="flex items-center justify-between bg-[#061224] px-3.5 py-2 text-white">
                  <span className="text-[11px] font-semibold tracking-tight">
                    Hike London · Inventory
                  </span>
                  <span className="rounded-md bg-[#00A88F] px-2 py-0.5 text-[10px] font-semibold">
                    Live Sync
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 sm:min-h-[215px]">
                  <div className="sm:col-span-3 bg-[#F8FAFC] border-b sm:border-b-0 sm:border-r border-slate-200 p-2.5 flex sm:flex-col gap-1.5 sm:gap-2 overflow-x-auto text-[10px] text-slate-600">
                    <div className="font-semibold text-[#006E5E] bg-[#E6FAF6] rounded-md px-2 py-1 shrink-0">
                      Products
                    </div>
                    <div className="px-2 py-1 sm:py-0.5 shrink-0">Stock Takes</div>
                    <div className="px-2 py-1 sm:py-0.5 shrink-0">Orders</div>
                    <div className="px-2 py-1 sm:py-0.5 shrink-0">Transfers</div>
                  </div>
                  <div className="sm:col-span-9 p-3.5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#051B38] truncate">
                          Nordic Tech Zip Hoodie
                        </p>
                        <p className="text-[10.5px] text-slate-500">
                          Variant: {activeVariant.name}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#E6FAF6] border border-[#00A88F]/30 px-2 py-0.5 text-[9.5px] font-semibold text-[#006E5E] tabular-nums shrink-0">
                        {activeVariant.onHand} On Hand
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="rounded-lg border border-slate-200 p-2">
                        <p className="text-[9px] text-slate-400">Retail Price</p>
                        <p className="text-xs font-semibold text-[#051B38] tabular-nums">£89.00</p>
                      </div>
                      <div className="rounded-lg border border-slate-200 p-2">
                        <p className="text-[9px] text-slate-400">Allocated</p>
                        <p className="text-xs font-semibold text-[#00A88F] tabular-nums">
                          {activeVariant.allocated} units
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-200 p-2">
                        <p className="text-[9px] text-slate-400">Incoming PO</p>
                        <p className="text-xs font-semibold text-emerald-600 tabular-nums">
                          +{activeVariant.incoming}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 mb-1.5">
                        Tap a color variant to inspect live stock:
                      </p>
                      <div className="flex items-center gap-2">
                        {VARIANTS.map((v) => (
                          <button
                            key={v.name}
                            type="button"
                            aria-label={v.name}
                            onClick={() => setActiveVariant(v)}
                            className={`h-5 w-5 rounded-full border-2 transition-transform ${
                              activeVariant.name === v.name
                                ? 'border-[#051B38] scale-125 shadow'
                                : 'border-white shadow-sm hover:scale-110'
                            }`}
                            style={{ backgroundColor: v.hex }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile horizontal omnichannel sync bar (zero missing content on Phone) */}
            <div className="grid grid-cols-4 gap-2 sm:hidden">
              {CHANNELS.map((ch) => {
                const Icon = ch.icon;
                return (
                  <div
                    key={ch.label}
                    className="flex flex-col items-center justify-center gap-1 rounded-xl bg-white p-2.5 border border-slate-200/80 shadow-xs"
                  >
                    <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-[#F8FAFC] text-[#051B38]">
                      <Icon className="h-4 w-4" />
                      <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#00A88F] text-white">
                        <Check className="h-2 w-2" strokeWidth={3} />
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold text-[#051B38]">{ch.label}</span>
                  </div>
                );
              })}
            </div>

            {/* Desktop anchored vertical omnichannel sync rail */}
            <div className="hidden sm:flex flex-col gap-3 rounded-2xl bg-white p-3 shadow-md border border-slate-200/80 absolute right-5 top-1/2 -translate-y-1/2">
              {CHANNELS.map((ch) => {
                const Icon = ch.icon;
                return (
                  <div
                    key={ch.label}
                    title={`${ch.label} synced`}
                    className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8FAFC] text-[#051B38] hover:bg-[#E6FAF6] transition-colors"
                  >
                    <Icon className="h-5 w-5" />
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#00A88F] text-white">
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </MotionReveal>

        {/* Right Text Content */}
        <MotionReveal direction="right" delayMs={100} className="lg:col-span-6 space-y-5">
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
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00A88F] hover:text-[#006E5E] hover:underline"
            >
              {data.ctaLabel}
            </Link>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
