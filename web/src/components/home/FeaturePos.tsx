'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Award, Check, Sparkles } from 'lucide-react';
import type { SiteFeatureSectionContent } from '@shared/types';
import { calculateOrderTotals, DEFAULT_PROMO_DISCOUNT_RATE } from '@shared/math';
import { MotionReveal } from '@/components/ui/MotionReveal';
import { useSiteContent } from '@/components/providers/SiteContentContext';

const MINI_TILES = [
  { id: 'serum', name: 'Glow Serum', price: 42.0 },
  { id: 'oil', name: 'Olive Oil Trio', price: 36.5 },
  { id: 'platter', name: 'Grazing Box', price: 95.0 },
  { id: 'jacket', name: 'Zip Jacket', price: 89.0 },
  { id: 'candle', name: 'Luxury Candle', price: 32.0 },
  { id: 'carafe', name: 'Glass Carafe', price: 38.0 },
];

export function FeaturePos({
  initialContent,
}: {
  initialContent?: SiteFeatureSectionContent;
}) {
  const { content } = useSiteContent();
  const data = initialContent ?? content.featurePos;
  const [selectedIds, setSelectedIds] = useState<string[]>(['serum', 'carafe']);

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectedItems = useMemo(
    () => MINI_TILES.filter((t) => selectedIds.includes(t.id)),
    [selectedIds]
  );

  const totals = useMemo(
    () =>
      calculateOrderTotals(
        selectedItems.map((item) => ({ unitPrice: item.price, quantity: 1 })),
        { discountRate: DEFAULT_PROMO_DISCOUNT_RATE }
      ),
    [selectedItems]
  );

  return (
    <section className="w-full bg-white py-14 sm:py-16 lg:py-20 overflow-hidden">
      <div className="em-container grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
        {/* Left Visual: Architectural Slate Tablet POS Mockup (stacks cleanly on Phone) */}
        <MotionReveal direction="left" className="lg:col-span-6">
          <div className="rounded-3xl bg-[#F8FAFC] p-4 sm:p-7 border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 border border-slate-200/80 text-[11px] font-bold text-[#051B38]">
                <Sparkles className="h-3.5 w-3.5 text-[#00A88F] shrink-0" />
                VIP GROUP · 10% OFF
              </div>
              <div className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 border border-slate-200/80 text-[11px] font-bold text-[#051B38]">
                <Award className="h-3.5 w-3.5 text-[#0A356B] shrink-0" />
                FREE GIFT · 2000 PTS
              </div>
            </div>

            <div className="rounded-[22px] bg-[#061224] p-2.5 sm:p-3 shadow-xl">
              <div className="rounded-[14px] bg-white overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F8FAFC] border-b border-slate-200 px-3.5 py-2 text-[11px]">
                  <span className="font-semibold text-[#051B38]">Hike London · POS Sell</span>
                  <span className="rounded-md bg-[#F0FAF8] px-2 py-0.5 text-[10px] font-semibold text-[#006E5E]">
                    Tap tiles to test till
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12">
                  {/* Cohesive Slate & Navy/Teal Product Tiles (no rainbow pastels) */}
                  <div className="sm:col-span-7 p-3 grid grid-cols-2 sm:grid-cols-3 gap-2 border-b sm:border-b-0 sm:border-r border-slate-100">
                    {MINI_TILES.map((tile) => {
                      const active = selectedIds.includes(tile.id);
                      return (
                        <button
                          key={tile.id}
                          type="button"
                          onClick={() => toggleItem(tile.id)}
                          className={`rounded-xl p-2.5 sm:p-2 text-center border transition-all ${
                            active
                              ? 'bg-[#F0FAF8] border-[#00A88F] ring-1 ring-[#00A88F]/40'
                              : 'bg-[#F8FAFC] border-slate-200/80 hover:border-slate-300'
                          }`}
                        >
                          <div className="h-7 rounded-lg bg-white border border-slate-100 mb-1.5 flex items-center justify-center">
                            {active && <Check className="h-3.5 w-3.5 text-[#00A88F]" />}
                          </div>
                          <p className="text-[10.5px] sm:text-[9.5px] font-medium text-[#051B38] truncate">
                            {tile.name}
                          </p>
                          <p className="text-[10.5px] sm:text-[9.5px] font-bold text-[#00A88F] tabular-nums">
                            £{tile.price.toFixed(2)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                  {/* Live Basket panel */}
                  <div className="sm:col-span-5 p-3.5 sm:p-3 flex flex-col justify-between bg-[#FAFCFF]">
                    <div className="space-y-1.5 text-xs sm:text-[10.5px]">
                      <p className="font-semibold text-[#051B38] border-b border-slate-200 pb-1.5">
                        Basket ({selectedItems.length} items)
                      </p>
                      {selectedItems.length === 0 ? (
                        <p className="text-slate-400 py-2">Tap a tile to add</p>
                      ) : (
                        selectedItems.slice(0, 3).map((item) => (
                          <div key={item.id} className="flex justify-between gap-2 text-slate-600">
                            <span className="truncate">{item.name}</span>
                            <span className="shrink-0 font-medium tabular-nums">
                              £{item.price.toFixed(2)}
                            </span>
                          </div>
                        ))
                      )}
                      {selectedItems.length > 3 && (
                        <p className="text-[10px] text-slate-400">
                          +{selectedItems.length - 3} more item(s)
                        </p>
                      )}
                      {totals.subtotal > 0 && (
                        <div className="flex justify-between text-emerald-700 font-medium tabular-nums">
                          <span>VIP -10%</span>
                          <span>-£{totals.discount.toFixed(2)}</span>
                        </div>
                      )}
                    </div>
                    <div className="mt-4 pt-2.5 border-t border-slate-200">
                      <div className="flex justify-between text-xs font-bold text-[#051B38] mb-2 tabular-nums">
                        <span>Total</span>
                        <span>£{totals.total.toFixed(2)}</span>
                      </div>
                      <Link
                        href="/demo-pos"
                        className="block w-full rounded-lg bg-[#00A88F] py-2 sm:py-1.5 text-center text-xs sm:text-[11px] font-semibold text-white hover:bg-[#008F7A] transition-colors"
                      >
                        PAY £{totals.total.toFixed(2)}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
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
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#00A88F] text-white">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2">
            <Link
              href="/solutions/point-of-sale"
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
