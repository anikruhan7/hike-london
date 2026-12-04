'use client';

import React from 'react';
import Link from 'next/link';
import {
  Award,
  CheckCircle2,
  Globe,
  MonitorSmartphone,
  PackageCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteContent } from '@/components/providers/SiteContentContext';
import type { SiteHeroContent } from '@shared/types';

export function HeroSection({ initialHero }: { initialHero?: SiteHeroContent }) {
  const { content } = useSiteContent();
  const hero = initialHero ?? content.hero;

  return (
    <section className="relative w-full hl-hero-gradient text-white py-12 sm:py-16 lg:py-20 overflow-hidden">
      <div className="em-container relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
        {/* Left column: E-commerce-first Headline, subtitle, unique non-duplicated CTAs */}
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
              asChild
              variant="teal"
              className="h-[46px] px-6 text-[15px] rounded-xl hl-glass-hover"
            >
              <Link href="/demo-ecommerce">{hero.primaryCtaLabel}</Link>
            </Button>
            <Link
              href="/pricing"
              className="inline-flex h-[46px] items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 text-[15px] font-medium text-white hover:bg-white/10 transition-colors"
            >
              {hero.secondaryCtaLabel}
            </Link>
          </div>
        </div>

        {/* Right column: Restrained Frosted Glass Live Storefront Telemetry Card */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="w-full max-w-[560px] rounded-3xl hl-glass-dark p-4 sm:p-6">
            <div className="grid grid-cols-12 gap-3.5 sm:gap-4 items-center">
              {/* Primary Card: Hike London E-commerce Storefront Hub */}
              <div className="col-span-12 sm:col-span-6 rounded-2xl bg-[#071529]/95 p-4 text-white border border-white/10 shadow-lg">
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6CE8D2]">
                    <Globe className="h-3.5 w-3.5" />
                    Hike E-commerce
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Live Store
                  </span>
                </div>
                <div className="space-y-2.5">
                  <div className="rounded-xl bg-[#0D213F] border border-white/10 p-3">
                    <p className="text-[10px] text-slate-300">Today&apos;s Online Storefront Sales</p>
                    <p className="text-2xl font-semibold text-white mt-0.5 tabular-nums">
                      {hero.salesMetric}
                    </p>
                    <p className="text-[11px] text-[#6CE8D2] mt-0.5">{hero.conversionMetric}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg bg-white/5 border border-white/10 p-2.5">
                      <p className="text-[10px] text-slate-300">Web Orders</p>
                      <p className="text-sm font-semibold tabular-nums">{hero.ordersMetric}</p>
                    </div>
                    <div className="rounded-lg bg-white/5 border border-white/10 p-2.5">
                      <p className="text-[10px] text-slate-300">Click &amp; Collect</p>
                      <p className="text-sm font-semibold tabular-nums">{hero.clickCollectMetric}</p>
                    </div>
                  </div>
                  <Link
                    href="/demo-pos"
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 border border-white/10 py-2 text-[11.5px] font-medium text-[#6CE8D2] hover:bg-white/15 transition-colors"
                  >
                    <MonitorSmartphone className="h-3.5 w-3.5" />
                    Try Live POS Sandbox
                  </Link>
                </div>
              </div>

              {/* Right anchored E-commerce order & stock summary tiles */}
              <div className="col-span-12 sm:col-span-6 grid grid-cols-2 gap-3">
                <div className="col-span-2 rounded-2xl bg-white p-3 text-[#051B38] shadow-md border border-slate-200/80 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#051B38] truncate">One-Page Web Checkout</p>
                    <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-[#F0FAF8] px-2 py-0.5 text-[10px] font-semibold text-[#006E5E]">
                      <Award className="h-3 w-3 shrink-0" />
                      Promo &amp; Loyalty Ready
                    </span>
                  </div>
                  <div className="h-10 w-12 rounded-xl bg-[#0A2549] flex items-center justify-center text-[9.5px] font-bold text-[#6CE8D2] shrink-0">
                    SHOP
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-2.5 text-[#051B38] shadow-md border border-slate-200/80">
                  <div className="h-11 rounded-xl bg-[#0A2549] mb-2 flex items-center justify-center text-white text-[9.5px] font-semibold tracking-wide">
                    GLOW SERUM
                  </div>
                  <p className="text-[10px] font-semibold text-slate-700">#HL-1042-B</p>
                  <span className="mt-1 inline-flex items-center gap-1 rounded bg-[#F0FAF8] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#006E5E]">
                    <PackageCheck className="h-2.5 w-2.5" /> Web synced
                  </span>
                </div>

                <div className="rounded-2xl bg-white p-2.5 text-[#051B38] shadow-md border border-slate-200/80">
                  <div className="h-11 rounded-xl bg-[#0D384F] mb-2 flex items-center justify-center text-white text-[9.5px] font-semibold tracking-wide">
                    GRAZING BOX
                  </div>
                  <p className="text-[10px] font-semibold text-slate-700">#HL-3105-C</p>
                  <span className="mt-1 inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[9.5px] font-semibold text-[#0A356B]">
                    <Truck className="h-2.5 w-2.5" /> 14 dispatched
                  </span>
                </div>

                <div className="col-span-2 rounded-2xl bg-white p-3 text-[#051B38] shadow-md border border-slate-200/80 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold text-slate-500">E-commerce Pack 01</p>
                    <p className="text-xs font-bold text-[#051B38] tabular-nums">
                      £50/mo <span className="line-through text-slate-400 font-normal">£125</span>
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FAF8] px-2.5 py-1 text-[10px] font-bold text-[#006E5E] shrink-0">
                    <CheckCircle2 className="h-3 w-3 text-[#00A88F]" /> Lifetime £370
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
