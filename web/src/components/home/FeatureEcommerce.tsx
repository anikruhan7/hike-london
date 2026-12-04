'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Award, Check, Heart, ShoppingBag, Tag } from 'lucide-react';
import type { SiteFeatureEcommerceContent } from '@shared/types';
import { MotionReveal } from '@/components/ui/MotionReveal';
import { useSiteContent } from '@/components/providers/SiteContentContext';

const SWATCHES = [
  { name: 'Royal Navy', hex: '#0A356B', price: 42.0 },
  { name: 'Emerald Teal', hex: '#00A88F', price: 44.0 },
  { name: 'Warm Slate', hex: '#475569', price: 42.0 },
];

export function FeatureEcommerce({
  initialContent,
}: {
  initialContent?: SiteFeatureEcommerceContent;
}) {
  const { content } = useSiteContent();
  const data = initialContent ?? content.featureEcommerce;
  const [selectedColor, setSelectedColor] = useState(SWATCHES[0]);
  const [liked, setLiked] = useState(false);
  const [added, setAdded] = useState(false);

  return (
    <section className="w-full bg-white py-14 sm:py-16 lg:py-22 overflow-hidden">
      <div className="em-container grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
        {/* Left Text Content */}
        <MotionReveal direction="left" className="lg:col-span-6 space-y-5 order-2 lg:order-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0FAF8] border border-[#00A88F]/25 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#006E5E]">
            <ShoppingBag className="h-3.5 w-3.5 text-[#00A88F]" />
            {data.badgeText}
          </span>
          <h2 className="text-[28px] sm:text-[36px] lg:text-[38px] font-semibold tracking-[-0.02em] text-[#051B38] leading-tight">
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
              href="/solutions/ecommerce"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A2549] px-5 py-3 text-sm font-semibold text-white hover:bg-[#051B38] transition-colors shadow-xs"
            >
              {data.ctaLabel}
              <ArrowRight className="h-4 w-4 text-[#6CE8D2]" />
            </Link>
          </div>
        </MotionReveal>

        {/* Right Visual: Architectural Slate Showcase Frame + Interactive Storefront Card */}
        <MotionReveal direction="right" delayMs={100} className="lg:col-span-6 order-1 lg:order-2">
          <div className="rounded-3xl bg-[#F8FAFC] p-4 sm:p-7 border border-slate-200/90 shadow-sm">
            <div className="flex flex-wrap items-center gap-2 mb-4 sm:mb-5">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A2549] px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white">
                <Award className="h-3.5 w-3.5 text-[#6CE8D2]" />
                EARN 45 LOYALTY POINTS
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#051B38]">
                <Tag className="h-3.5 w-3.5 text-[#00A88F]" />
                {data.promoCodeLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-5 items-center">
              {/* Interactive Product Storefront Card */}
              <div className="sm:col-span-7 rounded-2xl bg-white p-4 sm:p-5 shadow-md border border-slate-200/80">
                <div
                  className="h-32 rounded-xl mb-4 flex items-center justify-center transition-colors duration-300 relative overflow-hidden"
                  style={{ backgroundColor: `${selectedColor.hex}12` }}
                >
                  <svg viewBox="0 0 180 100" className="w-36 h-24 drop-shadow-sm">
                    <rect
                      x="68"
                      y="24"
                      width="44"
                      height="64"
                      rx="12"
                      fill={selectedColor.hex}
                      className="transition-colors duration-300"
                    />
                    <rect x="78" y="12" width="24" height="14" rx="4" fill="#061224" />
                    <rect x="85" y="4" width="10" height="9" rx="3" fill="#6CE8D2" />
                    <rect x="74" y="42" width="32" height="24" rx="4" fill="#FFFFFF" fillOpacity="0.95" />
                    <rect x="79" y="50" width="22" height="3" rx="1.5" fill="#061224" />
                    <rect x="82" y="57" width="16" height="2.5" rx="1.2" fill={selectedColor.hex} />
                  </svg>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#00A88F]">
                      HIKE BEAUTY COLLECTION
                    </p>
                    <p className="text-[15px] font-semibold text-[#051B38] mt-0.5 truncate">
                      Botanical Glow Serum 50ml
                    </p>
                    <p className="text-[15px] font-bold text-[#051B38] mt-1 tabular-nums">
                      £{selectedColor.price.toFixed(2)}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Toggle wishlist"
                    onClick={() => setLiked(!liked)}
                    className="rounded-full p-1.5 hover:bg-slate-100 transition-colors shrink-0"
                  >
                    <Heart
                      className={`h-4 w-4 transition-colors ${
                        liked ? 'fill-[#E05359] text-[#E05359]' : 'text-slate-400'
                      }`}
                    />
                  </button>
                </div>

                {/* Variant Swatch selector */}
                <div className="mt-3 flex items-center gap-2">
                  {SWATCHES.map((sw) => (
                    <button
                      key={sw.name}
                      type="button"
                      aria-label={sw.name}
                      onClick={() => setSelectedColor(sw)}
                      className={`h-5 w-5 rounded-full border-2 transition-transform ${
                        selectedColor.name === sw.name
                          ? 'border-[#051B38] scale-110'
                          : 'border-white shadow-xs hover:scale-105'
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    />
                  ))}
                  <span className="text-[11px] text-slate-500 ml-1 truncate">
                    {selectedColor.name}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setAdded(true);
                    setTimeout(() => setAdded(false), 1800);
                  }}
                  className={`mt-4 w-full rounded-xl py-2.5 text-xs font-semibold tracking-wider text-white transition-colors ${
                    added ? 'bg-emerald-600' : 'bg-[#061224] hover:bg-[#00A88F]'
                  }`}
                >
                  {added ? 'ADDED TO BAG ✓' : 'ADD TO BAG'}
                </button>
              </div>

              {/* Right sync status cards */}
              <div className="sm:col-span-5 grid grid-cols-1 gap-3">
                <div className="rounded-2xl bg-white p-4 shadow-xs border border-slate-200/80">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                    Real-Time Web Sync
                  </p>
                  <p className="text-sm font-bold text-[#051B38] mt-1">28 units available</p>
                  <p className="text-xs text-slate-600 mt-1">
                    Click &amp; Collect ready in 15 mins
                  </p>
                </div>
                <div className="rounded-2xl bg-[#061224] p-4 text-white border border-white/10">
                  <p className="text-[11px] text-[#6CE8D2] font-semibold">Express Checkout</p>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    Apple Pay · Google Pay · Loyalty Points applied automatically
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-3.5 border border-[#00A88F]/30">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#00A88F]">
                    60% OFF Launch Offer
                  </p>
                  <p className="text-xs font-bold text-[#051B38] mt-0.5">
                    {data.launchOfferLabel}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
