'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteContent } from '@/components/providers/SiteContentContext';
import { useBookDemo } from '@/components/modals/BookDemoContext';
import type { SiteHeroContent } from '@shared/types';

export function HeroSection({ initialHero }: { initialHero?: SiteHeroContent }) {
  const { content } = useSiteContent();
  const { openDemoModal } = useBookDemo();
  const hero = initialHero ?? content.hero;

  return (
    <section className="relative w-full hl-hero-gradient text-white py-12 sm:py-16 lg:py-20 overflow-hidden">
      <div className="em-container relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
        {/* Left column: E-commerce-first Headline, subtitle, clean CTAs */}
        <div className="lg:col-span-6 space-y-5 sm:space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full hl-glass-dark px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold tracking-wide text-[#6CE8D2]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            {hero.badgeText}
          </span>
          <h1 className="text-[30px] sm:text-[42px] lg:text-[46px] xl:text-[50px] font-semibold leading-[1.14] tracking-[-0.025em] text-white">
            {hero.headlineBefore}
            <span className="text-[#6CE8D2] whitespace-nowrap">{hero.headlineHighlight}</span>
            {hero.headlineAfter}
          </h1>
          <p className="text-[15.5px] sm:text-[16.5px] leading-[1.65] text-slate-300 max-w-[520px]">
            {hero.subtitle}
          </p>
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
            <Button
              type="button"
              variant="teal"
              onClick={() => openDemoModal('Only E-commerce')}
              className="h-[46px] px-6 text-[15px] rounded-xl hl-glass-hover"
            >
              {hero.primaryCtaLabel}
            </Button>
            <Link
              href="/pricing"
              className="inline-flex h-[46px] items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 text-[15px] font-medium text-white hover:bg-white/10 transition-colors"
            >
              {hero.secondaryCtaLabel}
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs sm:text-[13px] text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#6CE8D2] shrink-0" />
              Free AI Chatbot on E-commerce plans
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#6CE8D2] shrink-0" />
              Monthly from £50 or Lifetime from £370
            </span>
          </div>
        </div>

        {/* Right column: Vibrant Colorful E-commerce Storefront Visual */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-[600px] rounded-3xl overflow-hidden border border-white/15 bg-[#071A33] shadow-[0_24px_70px_rgba(0,0,0,0.45)]">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <img
                src="/images/home/hero-ecommerce.jpg"
                alt="Hike London modern E-commerce online storefront displayed on a sleek laptop with a smiling shopper"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 bg-[#051B38]/95 border-t border-white/10 text-xs">
              <span className="inline-flex items-center gap-2 font-semibold text-[#6CE8D2]">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Unified E-commerce · Cloud POS · AI Automation
              </span>
              <span className="text-slate-300 font-medium">60% OFF Launch Offer</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
