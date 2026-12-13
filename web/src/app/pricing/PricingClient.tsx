'use client';

import React, { useState } from 'react';
import { Bot, Check, Crown, Info, Sparkles, Zap } from 'lucide-react';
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

const MONTHLY_AI_ADDONS_PACK_01 = [
  { label: 'Facebook Messenger AI Automation + Website Integration', price: '+£15/mo' },
  { label: 'Facebook Page Auto Comment Reply Automation', price: '+£8/mo' },
  { label: 'WhatsApp Automation + Website Integration', price: '+£15/mo' },
];

const MONTHLY_AI_ADDONS_PACK_03 = [
  { label: 'Messenger AI Automation', price: '+£15/mo' },
  { label: 'Facebook Comment Reply Automation', price: '+£8/mo' },
  { label: 'WhatsApp Automation', price: '+£15/mo' },
];

const LIFETIME_AI_ADDONS = [
  { label: 'Messenger AI Automation', price: '£45 one-time' },
  { label: 'Facebook Comment Reply', price: '£24 one-time' },
  { label: 'WhatsApp Automation', price: '£45 one-time' },
];

const AI_ADDON_SUMMARY = [
  {
    feature: 'AI Chatbot',
    monthly: 'Free (E-commerce plans)',
    lifetime: 'Free',
    highlight: true,
  },
  {
    feature: 'Messenger AI Automation',
    monthly: '£15/mo (Free on Elite)',
    lifetime: '£45 one-time',
    highlight: false,
  },
  {
    feature: 'Facebook Comment Reply',
    monthly: '£8/mo (Free on Elite)',
    lifetime: '£24 one-time',
    highlight: false,
  },
  {
    feature: 'WhatsApp Automation',
    monthly: '£15/mo (Free on Elite)',
    lifetime: '£45 one-time',
    highlight: false,
  },
  {
    feature: 'All 3 Paid Automations Bundle',
    monthly: '£38/mo (Free on Elite)',
    lifetime: '£114 one-time',
    highlight: true,
  },
];

const COMMERCIAL_TERMS = [
  'Free AI Chatbot is included in every E-commerce package (Pack 01, Pack 03, Pack 04 Elite, Lifetime Pack 01, and Lifetime Pack 02).',
  'Elite Plan (£150/month) is our flagship package and includes ALL AI Automations free: AI Chatbot, Facebook Messenger AI, Facebook Comment Reply, and WhatsApp Automation.',
  'Monthly AI automation add-ons are billed monthly on Pack 01 and Pack 03. E-commerce AI add-ons are not included in Pack 02 (POS only).',
  'Lifetime AI automation add-ons are a single one-time fee charged at 3x the monthly add-on rate (£45, £24, and £45, or £114 for all three).',
  'Every Lifetime package includes 2 months of complimentary maintenance. Ongoing maintenance after 2 months is arranged under a separate renewal agreement.',
  'Third-party platform and usage fees (such as OpenAI API usage, Meta/WhatsApp platform charges, and external gateway fees) are billed separately outside the package price.',
];

const PRICING_FAQS = [
  {
    q: 'Which plans include Free AI Chatbot and Free AI Automations?',
    a: 'Every E-commerce package (Pack 01, Pack 03, Pack 04 Elite, Lifetime Pack 01, and Lifetime Pack 02) includes a Free AI Chatbot. Our flagship Pack 04 Elite (£150/month) includes ALL AI Automations completely free: AI Chatbot, Facebook Messenger AI Automation, Facebook Page Auto Comment Reply, and WhatsApp Automation.',
  },
  {
    q: 'How do optional AI Automation add-ons work on Monthly vs Lifetime plans?',
    a: 'On Pack 01 and Pack 03, you can add Messenger AI (+£15/mo), Facebook Comment Reply (+£8/mo), or WhatsApp Automation (+£15/mo) individually or together (£38/mo total). On Lifetime Pack 01 and Lifetime Pack 02, add-ons are one-time payments at 3x the monthly rate: £45, £24, and £45 (£114 for all three).',
  },
  {
    q: 'Are OpenAI API or Meta/WhatsApp platform charges included in the package fee?',
    a: 'No. Your Hike London package covers full software setup, integration, and automation workflows. Direct third-party usage fees such as OpenAI API credits, WhatsApp/Meta conversation charges, or payment processor fees are billed separately by the respective provider.',
  },
  {
    q: 'What happens after the 2 months of free maintenance on Lifetime packages?',
    a: 'You continue owning your platform outright with zero monthly software subscription fees. After the initial 2 months of free maintenance, optional ongoing maintenance and support renewals can be arranged under a separate agreement whenever needed.',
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
        <div className="em-container text-center max-w-[840px] space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full hl-glass-dark px-4 py-1.5 text-[11px] sm:text-xs font-bold tracking-wider text-[#6CE8D2]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            60% OFF ALL PLANS · FREE AI CHATBOT &amp; AI AUTOMATIONS
          </div>
          <h1 className="text-[30px] sm:text-[42px] lg:text-[46px] font-semibold tracking-[-0.02em] leading-tight">
            Simple Monthly &amp; Lifetime Pricing
          </h1>
          <p className="text-[15.5px] sm:text-[16px] text-[#CBD8E6]">
            Start from <strong className="text-white">£50/month</strong> with Free AI Chatbot on
            every E-commerce plan, go flagship with{' '}
            <strong className="text-[#6CE8D2]">Elite (£150/mo · ALL AI Automations Free)</strong>,
            or choose a <strong className="text-white">One-Time Lifetime Package</strong> with zero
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
                    ? 'bg-[#007F6B] text-white shadow'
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
              <Badge variant="teal">1. Monthly Subscription Packages</Badge>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#051B38]">
                Flexible Monthly Commerce &amp; AI Plans
              </h2>
              <p className="text-sm text-[#475569]">
                Every monthly plan includes 60% launch savings. Upgrade to{' '}
                <strong className="text-[#051B38]">Pack 04 Elite</strong> for all AI Automations
                included free.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
              {subscriptionPlans.map((plan) => {
                const savings = calculatePricingSavings(plan.originalPrice, plan.salePrice);
                const isElite = plan.slug === 'pack-04-elite' || plan.name.toLowerCase().includes('elite');
                const isPack01 = plan.slug === 'pack-01-ecommerce';
                const isPack02 = plan.slug === 'pack-02-pos';
                const isPack03 = plan.slug === 'pack-03-business-pro';
                const addons = isPack01
                  ? MONTHLY_AI_ADDONS_PACK_01
                  : isPack03
                  ? MONTHLY_AI_ADDONS_PACK_03
                  : [];

                return (
                  <Card
                    key={plan.id}
                    className={`p-6 flex flex-col justify-between relative bg-white rounded-2xl hl-glass-hover ${
                      isElite || plan.isPopular
                        ? 'border-2 border-[#007F6B] shadow-xl ring-4 ring-[#00A88F]/15'
                        : 'border-slate-200/90'
                    }`}
                  >
                    {(isElite || plan.isPopular) && (
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#007F6B] px-4 py-1 text-[11px] font-bold tracking-wide text-white shadow whitespace-nowrap">
                        {isElite ? 'FLAGSHIP · ALL AI AUTOMATIONS FREE' : 'Most Popular'}
                      </span>
                    )}

                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#007F6B]">
                          {plan.packCode}
                        </span>
                        <span className="rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[11px] font-bold text-[#E05359]">
                          {savings.discountPercent > 0
                            ? `${savings.discountPercent}% OFF`
                            : plan.badgeText}
                        </span>
                      </div>

                      <h3 className="text-xl font-semibold text-[#051B38]">{plan.name}</h3>
                      <p className="mt-1 text-xs text-[#475569]">{plan.subtitle}</p>

                      <div className="mt-4 pb-4 border-b border-slate-200">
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

                      <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#1E293B]">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#00A88F] text-white">
                              <Check className="h-3 w-3" strokeWidth={3} />
                            </span>
                            <span className={feat.toLowerCase().includes('free') ? 'font-semibold text-[#051B38]' : ''}>
                              {feat}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {isElite && (
                        <div className="mt-4 rounded-xl bg-[#E6FAF6] border border-[#00A88F]/35 px-3.5 py-2.5 text-center">
                          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#006958]">
                            <Bot className="h-4 w-4 shrink-0" />
                            ALL AI AUTOMATIONS FREE
                          </p>
                        </div>
                      )}

                      {addons.length > 0 && (
                        <div className="mt-4 rounded-xl bg-[#F8FAFC] border border-slate-200/90 p-3 space-y-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#0A356B] flex items-center gap-1.5">
                            <Bot className="h-3.5 w-3.5 text-[#007F6B]" />
                            Optional AI Automation Add-ons
                          </p>
                          <div className="space-y-1.5">
                            {addons.map((addon) => (
                              <div
                                key={addon.label}
                                className="flex items-start justify-between gap-2 text-[11.5px] leading-snug"
                              >
                                <span className="text-slate-600">{addon.label}</span>
                                <span className="font-bold text-[#007F6B] shrink-0 tabular-nums">
                                  {addon.price}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {isPack02 && (
                        <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-3 text-[11.5px] text-slate-600">
                          E-commerce AI add-ons are not included in this POS-only package.
                        </div>
                      )}
                    </div>

                    <Button
                      variant={isElite || plan.isPopular ? 'teal' : 'default'}
                      onClick={() =>
                        openDemoModal(
                          `${plan.packCode} ${plan.name} (${plan.currency}${formatCompactPrice(plan.salePrice)}/mo)`
                        )
                      }
                      className="mt-6 w-full h-11 rounded-xl"
                    >
                      {plan.ctaLabel || `Choose ${plan.packCode}`}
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
                2. Lifetime Packages · One-Time Payment
              </span>
              <h2 className="text-2xl sm:text-4xl font-semibold text-white">
                Pay once. No monthly subscription fees.
              </h2>
              <p className="text-sm sm:text-base text-[#CBD8E6]">
                Every Lifetime package includes <strong className="text-white">Free AI Chatbot</strong>{' '}
                and <strong className="text-white">2 Months Free Maintenance</strong>. Optional AI
                automation add-ons are one-time payments charged at 3x the monthly add-on rates.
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
                      <span className="absolute -top-3.5 right-6 inline-flex items-center gap-1 rounded-full bg-[#007F6B] px-4 py-1 text-xs font-bold text-white shadow">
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

                      <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-200">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#00A88F] text-white">
                              <Check className="h-3 w-3" strokeWidth={3} />
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Lifetime Optional AI Add-ons */}
                      <div className="mt-6 rounded-2xl bg-white/[0.06] border border-white/15 p-4 space-y-2.5">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#6CE8D2] flex items-center gap-1.5">
                          <Bot className="h-4 w-4" />
                          Optional Lifetime AI Add-ons (One-time)
                        </p>
                        <div className="space-y-1.5 text-xs">
                          {LIFETIME_AI_ADDONS.map((addon) => (
                            <div
                              key={addon.label}
                              className="flex items-center justify-between gap-3 text-slate-200"
                            >
                              <span>{addon.label}</span>
                              <span className="font-bold text-[#6CE8D2] tabular-nums">
                                {addon.price}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <Button
                      variant="ice"
                      onClick={() =>
                        openDemoModal(
                          `${plan.packCode} ${plan.name} (${plan.currency}${formatCompactPrice(plan.salePrice)} one-time)`
                        )
                      }
                      className="mt-7 w-full h-12 text-sm font-bold rounded-xl"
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

      {/* Section 3: AI Add-on Price Summary + Package Comparison + Commercial Terms */}
      <section className="w-full bg-white py-14 sm:py-16">
        <div className="em-container max-w-5xl space-y-14">
          {/* AI Add-on Price Summary Table */}
          <div className="space-y-5">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <Badge variant="teal">3. AI Add-on Price Summary</Badge>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#051B38]">
                AI Automation Add-ons Overview
              </h2>
              <p className="text-sm text-[#475569]">
                Add Messenger AI, Facebook Auto Comment Reply, and WhatsApp Automation to any
                E-commerce plan, or get all of them completely free on Pack 04 Elite.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#0A2549] text-white">
                  <tr>
                    <th className="px-5 sm:px-6 py-4 font-semibold">AI Feature</th>
                    <th className="px-5 sm:px-6 py-4 font-semibold">Monthly Plans</th>
                    <th className="px-5 sm:px-6 py-4 font-semibold text-right">Lifetime Plans</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {AI_ADDON_SUMMARY.map((row) => (
                    <tr
                      key={row.feature}
                      className={row.highlight ? 'bg-[#F0FAF8]/70 font-semibold' : 'hover:bg-[#F8FAFC]'}
                    >
                      <td className="px-5 sm:px-6 py-3.5 text-[#051B38]">{row.feature}</td>
                      <td className="px-5 sm:px-6 py-3.5 text-[#007F6B] font-semibold tabular-nums">
                        {row.monthly}
                      </td>
                      <td className="px-5 sm:px-6 py-3.5 text-[#0A356B] font-semibold text-right tabular-nums">
                        {row.lifetime}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Full Plan Comparison Table */}
          <div className="space-y-5">
            <h2 className="text-center text-2xl sm:text-3xl font-semibold text-[#051B38]">
              Complete Plan Comparison (60% OFF All Plans)
            </h2>

            {/* Mobile Card Comparison (< md) */}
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
                      <p className="text-base font-bold text-[#007F6B] tabular-nums">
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
                        <td className="px-6 py-4 font-bold text-[#007F6B] tabular-nums">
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

          {/* Important Commercial Terms */}
          <Card className="p-6 sm:p-7 bg-[#F8FAFC] border-slate-200 rounded-2xl space-y-4">
            <div className="flex items-center gap-2 text-[#051B38]">
              <Info className="h-5 w-5 text-[#007F6B] shrink-0" />
              <h3 className="text-lg font-semibold">Important Commercial Terms</h3>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-sm text-[#334155]">
              {COMMERCIAL_TERMS.map((note) => (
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
