'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Bot, Check, ShoppingBag, Tag } from 'lucide-react';
import type { SiteFeatureEcommerceContent } from '@shared/types';
import { MotionReveal } from '@/components/ui/MotionReveal';
import { useSiteContent } from '@/components/providers/SiteContentContext';

export function FeatureEcommerce({
  initialContent,
}: {
  initialContent?: SiteFeatureEcommerceContent;
}) {
  const { content } = useSiteContent();
  const data = initialContent ?? content.featureEcommerce;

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

        {/* Right Visual: Edge-to-Edge Editorial E-commerce Photography + Floating Frosted Pill */}
        <MotionReveal direction="right" delayMs={100} className="lg:col-span-6 order-1 lg:order-2">
          <div className="relative rounded-3xl overflow-hidden shadow-[0_22px_55px_rgba(5,27,56,0.12)] ring-1 ring-slate-900/5 bg-white">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <img
                src="/images/home/feature-ecommerce.jpg"
                alt="Colorful omnichannel E-commerce storefront across laptop and mobile with shopping bags and express checkout"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </div>
            <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#051B38]/90 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-white shadow">
                <Bot className="h-3.5 w-3.5 text-[#6CE8D2]" />
                Free AI Chatbot
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-[#051B38] shadow">
                <Tag className="h-3 w-3 text-[#007F6B]" />
                {data.promoCodeLabel}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 bg-white border-t border-slate-100 text-xs">
              <span className="font-semibold text-[#051B38]">
                Mobile-First Storefront &amp; Click &amp; Collect
              </span>
              <span className="font-bold text-[#007F6B]">{data.launchOfferLabel}</span>
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
