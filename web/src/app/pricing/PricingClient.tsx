'use client';

import React, { useState } from 'react';
import { Check, Crown, Info, Sparkles, Zap } from 'lucide-react';
import type { PricingPlanDTO } from '@shared/types';
import {
  calculateLifetimeBreakEvenMonths,
  calculatePricingSavings,
  formatCompactPrice,
} from '@shared/math';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useBookDemo } from '@/components/modals/BookDemoContext';

const PRICING_NOTES = [
  '60% OFF applies across every Monthly Subscription and One-Time Lifetime package for a limited time.',
  'Lifetime packages require a single one-time payment only with zero recurring monthly subscription fees.',
  'Every Lifetime package includes 2 months of complimentary maintenance and priority launch support.',
  'Need multiple branches, bespoke E-commerce designs, or ERP integrations? Custom enterprise plans are available.',
];

const PRICING_FAQS = [
  {
    q: 'What is the difference between Monthly Subscriptions and Lifetime Packages?',
    a: 'Monthly Subscriptions (Pack 01 to Pack 04) give you low monthly billing starting at £50/month with continuous updates. Lifetime Packages (Lifetime Pack 01 at £370 and Lifetime Pack 02 at £520) are a single one-time payment with no monthly subscription fees and include 2 months of free maintenance.',
  },
  {
    q: 'Can I choose an Only E-commerce package without POS?',
    a: 'Yes. Pack 01 E-commerce (£50/month) and Lifetime Pack 01 (£370 one-time) are built specifically for brands that want a complete E-commerce website and Inventory Management without needing an in-store till.',
  },
  {
    q: 'Is my inventory synced in real time between E-commerce and POS?',
    a: 'Yes. Pack 03 Business Pro, Pack 04 Elite, and Lifetime Pack 02 connect your online store and physical registers to a single live inventory engine so stock adjusts instantly on every order.',
  },
  {
    q: 'Can I upgrade from Pack 01 or Pack 02 later as my business grows?',
    a: 'Absolutely. You can upgrade from standalone E-commerce or POS into Business Pro, Elite, or a Lifetime ownership package at any time without migrating your products or customer records.',
  },
];

export function PricingClient({ plans }: { plans: PricingPlanDTO[] }) {
  const [viewMode, setViewMode] = useState<'ALL' | 'SUBSCRIPTION' | 'LIFETIME'>('ALL');
  const { openDemoModal } = useBookDemo();

  const subscriptionPlans = plans.filter((p) => p.billingType === 'SUBSCRIPTION');
  const lifetimePlans = plans.filter((p) => p.billingType === 'LIFETIME');

  return (
    <>
      {/* Hero Header */}
      <section className="w-full hl-hero-gradient text-white py-14 sm:py-16">
        <div className="em-container text-center max-w-[820px] space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full hl-glass-dark px-4 py-1.5 text-[11px] sm:text-xs font-bold tracking-wider text-[#6CE8D2]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            60% OFF ALL PLANS · LIMITED-TIME LAUNCH OFFER
          </div>
          <h1 className="text-[30px] sm:text-[42px] lg:text-[46px] font-semibold tracking-[-0.02em] leading-tight">
            Simple Monthly &amp; Lifetime Pricing
          </h1>
          <p className="text-[15.5px] sm:text-[16px] text-[#CBD8E6]">
            Choose flexible monthly subscriptions starting at{' '}
            <strong className="text-white">£50/month</strong>, or own your platform outright with a{' '}
            <strong className="text-[#6CE8D2]">One-Time Lifetime Package</strong> and pay zero
            monthly subscription fees.
          </p>

          {/* Filter Tabs */}
          <div className="pt-2 inline-flex flex-wrap justify-center gap-1.5 rounded-2xl hl-glass-dark p-1.5">
            {[
              { key: 'ALL', label: 'All Plans' },
              { key: 'SUBSCRIPTION', label: 'Monthly Subscriptions (4)' },
              { key: 'LIFETIME', label: 'Lifetime One-Time (2)' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setViewMode(tab.key as 'ALL' | 'SUBSCRIPTION' | 'LIFETIME')}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all ${
                  viewMode === tab.key
                    ? 'bg-[#00A88F] text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 1: Monthly Subscription Packages */}
      {(viewMode === 'ALL' || viewMode === 'SUBSCRIPTION') && (
        <section className="w-full bg-[#F8FAFC] py-14 sm:py-16">
          <div className="em-container space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <Badge variant="teal">Monthly Subscriptions</Badge>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#051B38]">
                Flexible Monthly Commerce Plans
              </h2>
              <p className="text-sm text-[#475569]">
                Every monthly plan includes a limited-time 60% discount off standard rates.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
              {subscriptionPlans.map((plan) => {
                const savings = calculatePricingSavings(plan.originalPrice, plan.salePrice);
                return (
                  <Card
                    key={plan.id}
                    className={`p-6 sm:p-7 flex flex-col justify-between relative bg-white rounded-2xl hl-glass-hover ${
                      plan.isPopular
                        ? 'border-2 border-[#00A88F] shadow-xl ring-4 ring-[#00A88F]/10'
                        : 'border-slate-200/90'
                    }`}
                  >
                    {plan.isPopular && (
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#00A88F] px-4 py-1 text-xs font-semibold text-white shadow whitespace-nowrap">
                        Most Popular
                      </span>
                    )}

                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#00A88F]">
                          {plan.packCode}
                        </span>
                        <span className="rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[11px] font-bold text-[#E05359]">
                          {savings.discountPercent > 0
                            ? `${savings.discountPercent}% OFF`
                            : plan.badgeText}
                        </span>
                      </div>

                      <h3 className="text-2xl font-semibold text-[#051B38]">{plan.name}</h3>
                      <p className="mt-1 text-sm text-[#475569]">{plan.subtitle}</p>

                      <div className="mt-5 pb-5 border-b border-slate-200">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-4xl font-bold text-[#051B38] tabular-nums">
                            {plan.currency}
                            {formatCompactPrice(plan.salePrice)}
                          </span>
                          <span className="text-sm text-slate-500">{plan.billingLabel}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                          Original:{' '}
                          <span className="line-through tabular-nums">
                            {plan.currency}
                            {formatCompactPrice(plan.originalPrice)}/month
                          </span>{' '}
                          · Save {plan.currency}
                          {formatCompactPrice(savings.savingsAmount)}/mo
                        </p>
                      </div>

                      <ul className="mt-5 space-y-2.5 text-sm text-[#1E293B]">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#00A88F] text-white">
                              <Check className="h-3 w-3" strokeWidth={3} />
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Button
                      variant={plan.isPopular ? 'teal' : 'default'}
                      onClick={() =>
                        openDemoModal(
                          `${plan.packCode} ${plan.name} (${plan.currency}${formatCompactPrice(plan.salePrice)}/mo)`
                        )
                      }
                      className="mt-8 w-full h-11 rounded-xl"
                    >
                      Choose {plan.packCode}
                    </Button>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Section 2: Lifetime Packages (One-Time Payment) */}
      {(viewMode === 'ALL' || viewMode === 'LIFETIME') && (
        <section className="w-full bg-[#061224] text-white py-14 sm:py-16 lg:py-20">
          <div className="em-container space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full hl-glass-dark px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#6CE8D2]">
                <Crown className="h-3.5 w-3.5" />
                Lifetime Packages · One-Time Payment
              </span>
              <h2 className="text-2xl sm:text-4xl font-semibold text-white">
                Pay once. No monthly subscription fees.
              </h2>
              <p className="text-sm sm:text-base text-[#CBD8E6]">
                Own your complete Hike London E-commerce and POS platform outright, including{' '}
                <strong className="text-white">2 months free maintenance</strong> and 60% OFF launch
                savings.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 max-w-5xl mx-auto items-stretch">
              {lifetimePlans.map((plan) => {
                const savings = calculatePricingSavings(plan.originalPrice, plan.salePrice);
                const comparableMonthly = plan.slug.includes('01') ? 50 : 105;
                const breakEvenMonths = calculateLifetimeBreakEvenMonths(
                  plan.salePrice,
                  comparableMonthly
                );

                return (
                  <div
                    key={plan.id}
                    className={`rounded-3xl p-6 sm:p-8 flex flex-col justify-between relative transition-all ${
                      plan.isPopular
                        ? 'bg-gradient-to-br from-[#0A2549] to-[#071529] border-2 border-[#6CE8D2] shadow-2xl'
                        : 'hl-glass-dark'
                    }`}
                  >
                    {plan.isPopular && (
                      <span className="absolute -top-3.5 right-6 inline-flex items-center gap-1 rounded-full bg-[#00A88F] px-4 py-1 text-xs font-bold text-white shadow">
                        <Zap className="h-3.5 w-3.5" /> Best Lifetime Value
                      </span>
                    )}

                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#6CE8D2]">
                          {plan.packCode}
                        </span>
                        <span className="rounded-full bg-emerald-400/20 border border-emerald-300/30 px-3 py-0.5 text-xs font-bold text-emerald-300">
                          {savings.discountPercent > 0
                            ? `${savings.discountPercent}% OFF`
                            : plan.badgeText}
                        </span>
                      </div>

                      <h3 className="text-2xl font-semibold text-white">{plan.name}</h3>
                      <p className="mt-1 text-sm text-[#CBD8E6]">{plan.subtitle}</p>

                      <div className="mt-6 pb-6 border-b border-white/15">
                        <div className="flex items-baseline gap-2">
                          <span className="text-4xl sm:text-5xl font-bold text-white tabular-nums">
                            {plan.currency}
                            {formatCompactPrice(plan.salePrice)}
                          </span>
                          <span className="text-sm font-semibold text-[#6CE8D2]">
                            {plan.billingLabel}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-300 tabular-nums">
                          Original:{' '}
                          <span className="line-through text-slate-400">
                            {plan.currency}
                            {formatCompactPrice(plan.originalPrice)}
                          </span>{' '}
                          · Save {plan.currency}
                          {formatCompactPrice(savings.savingsAmount)} · Pays for itself in{' '}
                          <strong className="text-[#6CE8D2]">{breakEvenMonths} months</strong>
                        </p>
                      </div>

                      <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-200">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#00A88F] text-white">
                              <Check className="h-3 w-3" strokeWidth={3} />
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Button
                      variant="ice"
                      onClick={() =>
                        openDemoModal(
                          `${plan.packCode} ${plan.name} (${plan.currency}${formatCompactPrice(plan.salePrice)} one-time)`
                        )
                      }
                      className="mt-8 w-full h-12 text-sm font-bold rounded-xl"
                    >
                      {plan.ctaLabel}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Section 3: Pricing Comparison + Important Pricing Notes */}
      <section className="w-full bg-white py-14 sm:py-16">
        <div className="em-container max-w-5xl space-y-12">
          <div className="space-y-5">
            <h2 className="text-center text-2xl sm:text-3xl font-semibold text-[#051B38]">
              Pricing Comparison (60% OFF All Plans)
            </h2>

            {/* Mobile Card Comparison (< md) so zero columns ever clip on Phone */}
            <div className="md:hidden space-y-3">
              {plans.map((p) => {
                const savings = calculatePricingSavings(p.originalPrice, p.salePrice);
                return (
                  <div
                    key={p.id}
                    className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-semibold text-[#051B38]">
                        {p.packCode} · {p.name}
                      </p>
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          p.billingType === 'LIFETIME'
                            ? 'bg-[#061224] text-[#6CE8D2]'
                            : 'bg-[#E6FAF6] text-[#006E5E]'
                        }`}
                      >
                        {p.billingType === 'LIFETIME' ? 'One-Time Lifetime' : 'Monthly'}
                      </span>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <p className="text-xs text-slate-400 line-through tabular-nums">
                        {p.currency}
                        {formatCompactPrice(p.originalPrice)}
                      </p>
                      <p className="text-base font-bold text-[#00A88F] tabular-nums">
                        {p.currency}
                        {formatCompactPrice(p.salePrice)}
                        {p.billingType === 'SUBSCRIPTION' ? '/mo' : ''}
                      </p>
                      <p className="text-[10.5px] font-medium text-slate-500">
                        Save {p.currency}
                        {formatCompactPrice(savings.savingsAmount)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Comparison Table (>= md) */}
            <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#061224] text-white">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Package</th>
                    <th className="px-6 py-4 font-semibold">Type</th>
                    <th className="px-6 py-4 font-semibold">Original Price</th>
                    <th className="px-6 py-4 font-semibold">Sale Price (60% OFF)</th>
                    <th className="px-6 py-4 font-semibold text-right">You Save</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {plans.map((p) => {
                    const savings = calculatePricingSavings(p.originalPrice, p.salePrice);
                    return (
                      <tr key={p.id} className="hover:bg-[#F8FAFC]">
                        <td className="px-6 py-4 font-semibold text-[#051B38]">
                          {p.packCode} · {p.name}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              p.billingType === 'LIFETIME'
                                ? 'bg-[#061224] text-[#6CE8D2]'
                                : 'bg-[#F0FAF8] text-[#006E5E]'
                            }`}
                          >
                            {p.billingType === 'LIFETIME' ? 'One-Time Lifetime' : 'Monthly'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-400 line-through tabular-nums">
                          {p.currency}
                          {formatCompactPrice(p.originalPrice)}
                          {p.billingType === 'SUBSCRIPTION' ? '/mo' : ''}
                        </td>
                        <td className="px-6 py-4 font-bold text-[#00A88F] tabular-nums">
                          {p.currency}
                          {formatCompactPrice(p.salePrice)}
                          {p.billingType === 'SUBSCRIPTION' ? '/mo' : ' one-time'}
                        </td>
                        <td className="px-6 py-4 font-semibold text-emerald-700 text-right tabular-nums">
                          {p.currency}
                          {formatCompactPrice(savings.savingsAmount)} ({savings.discountPercent}%)
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Important Pricing Notes */}
          <Card className="p-6 sm:p-7 bg-[#F8FAFC] border-slate-200 rounded-2xl space-y-4">
            <div className="flex items-center gap-2 text-[#051B38]">
              <Info className="h-5 w-5 text-[#00A88F] shrink-0" />
              <h3 className="text-lg font-semibold">Important Pricing Notes</h3>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-[#334155]">
              {PRICING_NOTES.map((note) => (
                <li key={note} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 rounded-full bg-[#00A88F] shrink-0" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* FAQ Accordion */}
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#051B38] text-center mb-8">
              Frequently asked questions
            </h2>
            <Accordion type="single" collapsible className="w-full">
              {PRICING_FAQS.map((item, idx) => (
                <AccordionItem key={item.q} value={`faq-${idx}`}>
                  <AccordionTrigger>{item.q}</AccordionTrigger>
                  <AccordionContent>{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>
    </>
  );
}
