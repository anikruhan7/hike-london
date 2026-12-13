'use client';

import React from 'react';
import Link from 'next/link';
import { Award, Check, CreditCard, Sparkles } from 'lucide-react';
import type { SiteFeatureSectionContent } from '@shared/types';
import { MotionReveal } from '@/components/ui/MotionReveal';
import { useSiteContent } from '@/components/providers/SiteContentContext';

export function FeaturePos({
  initialContent,
}: {
  initialContent?: SiteFeatureSectionContent;
}) {
  const { content } = useSiteContent();
  const data = initialContent ?? content.featurePos;

  return (
    <section className="w-full bg-white py-14 sm:py-16 lg:py-20 overflow-hidden">
      <div className="em-container grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
        {/* Left Visual: Edge-to-Edge Editorial Boutique Cloud POS Photography */}
        <MotionReveal direction="left" className="lg:col-span-6">
          <div className="relative rounded-3xl overflow-hidden shadow-[0_22px_55px_rgba(5,27,56,0.12)] ring-1 ring-slate-900/5 bg-white">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <img
                src="/images/home/feature-pos.jpg"
                alt="Smiling boutique staff and customer completing fast contactless checkout on a modern touchscreen cloud POS terminal"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </div>

            <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-[#051B38] shadow">
                <Sparkles className="h-3 w-3 text-[#007F6B]" />
                VIP GROUP · 10% OFF
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#051B38]/90 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-white shadow">
                <Award className="h-3 w-3 text-[#6CE8D2]" />
                Loyalty Ready
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 bg-white border-t border-slate-100 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#051B38]">
                <CreditCard className="h-3.5 w-3.5 text-[#007F6B]" />
                Fast Contactless Till &amp; Digital Receipts
              </span>
              <span className="font-semibold text-[#007F6B]">Synced live with Webstore</span>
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
