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
        {/* Left Visual: Vibrant Colorful Retail Boutique Cloud POS Photography */}
        <MotionReveal direction="left" className="lg:col-span-6">
          <div className="rounded-3xl bg-gradient-to-br from-[#F8FAFC] via-[#FFFFFF] to-[#F0FAF8] p-3.5 sm:p-5 border border-slate-200/90 shadow-md space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 border border-slate-200/80 text-[11px] font-bold text-[#051B38]">
                <Sparkles className="h-3.5 w-3.5 text-[#00A88F] shrink-0" />
                VIP GROUP · 10% OFF
              </div>
              <div className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 border border-slate-200/80 text-[11px] font-bold text-[#051B38]">
                <Award className="h-3.5 w-3.5 text-[#0A356B] shrink-0" />
                LOYALTY &amp; GIFT CARDS
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200/80 shadow-sm bg-white">
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src="/images/home/feature-pos.jpg"
                  alt="Smiling boutique staff and customer completing fast contactless checkout on a modern touchscreen cloud POS terminal"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-white border-t border-slate-100 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#051B38]">
                  <CreditCard className="h-3.5 w-3.5 text-[#007F6B]" />
                  Fast Contactless Till &amp; Digital Receipts
                </span>
                <span className="font-semibold text-[#007F6B]">Synced live with Webstore</span>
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
