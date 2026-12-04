'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, TrendingUp } from 'lucide-react';
import { MotionReveal } from '@/components/ui/MotionReveal';

const BULLETS = [
  'Track sales, staff performance and store comparisons in one dashboard',
  'Clear insight into slow-moving, high-value, and in-demand products',
  'Powerful reporting to support smarter purchasing and replenishment decisions',
];

const PERIOD_DATA = {
  Weekly: {
    revenue: '£24,747',
    growth: '+19.4%',
    points: '4,52 36,38 70,40 104,22 138,26 172,14 196,10',
    products: [
      { name: 'Nordic Zip Jacket', pct: 92, color: '#00A88F' },
      { name: 'Trail Cycling Shoes', pct: 78, color: '#6366F1' },
      { name: 'Aero Mesh Jersey', pct: 66, color: '#10B981' },
      { name: 'Carbon Trek Poles', pct: 54, color: '#F59E0B' },
      { name: 'Merino Knit Beanie', pct: 41, color: '#E05359' },
    ],
    bars: [92, 74, 60, 82, 48],
  },
  Monthly: {
    revenue: '£106,420',
    growth: '+24.8%',
    points: '4,50 36,44 70,32 104,29 138,19 172,15 196,8',
    products: [
      { name: 'Trail Cycling Shoes', pct: 95, color: '#6366F1' },
      { name: 'Nordic Zip Jacket', pct: 86, color: '#00A88F' },
      { name: 'Carbon Trek Poles', pct: 72, color: '#F59E0B' },
      { name: 'Aero Mesh Jersey', pct: 64, color: '#10B981' },
      { name: 'Merino Knit Beanie', pct: 53, color: '#E05359' },
    ],
    bars: [84, 94, 71, 78, 62],
  },
  Yearly: {
    revenue: '£1.28M',
    growth: '+31.2%',
    points: '4,56 36,48 70,39 104,31 138,22 172,12 196,6',
    products: [
      { name: 'Nordic Zip Jacket', pct: 97, color: '#00A88F' },
      { name: 'Aero Mesh Jersey', pct: 84, color: '#10B981' },
      { name: 'Trail Cycling Shoes', pct: 81, color: '#6366F1' },
      { name: 'Merino Knit Beanie', pct: 69, color: '#E05359' },
      { name: 'Carbon Trek Poles', pct: 61, color: '#F59E0B' },
    ],
    bars: [96, 82, 88, 91, 70],
  },
};

type PeriodKey = keyof typeof PERIOD_DATA;
const BAR_COLORS = ['#00A88F', '#E05359', '#10B981', '#051B38', '#6366F1'];
const BAR_LABELS = ['App', 'Foot', 'Cyc', 'Out', 'Acc'];

export function FeatureAnalytics() {
  const [period, setPeriod] = useState<PeriodKey>('Weekly');
  const active = PERIOD_DATA[period];

  return (
    <section className="w-full bg-white py-16 lg:py-20 overflow-hidden">
      <div className="em-container grid grid-cols-1 lg:grid-cols-12 items-center gap-12">
        {/* Left Text Content */}
        <MotionReveal direction="left" className="lg:col-span-6 space-y-5 order-2 lg:order-1">
          <h2 className="text-[30px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#051B38] leading-tight">
            Actionable retail insights
          </h2>
          <p className="text-[15.5px] leading-[1.65] text-[#334155]">
            Guesswork costs money. Hike London has built-in{' '}
            <Link
              href="/solutions/inventory-management"
              className="text-[#00A88F] hover:underline font-medium"
            >
              analytics
            </Link>{' '}
            to help you better visualise and analyse your entire retail business so you can
            protect cash flow and stock the right products with confidence.
          </p>
          <ul className="space-y-3.5 pt-1">
            {BULLETS.map((text) => (
              <li key={text} className="flex items-start gap-3 text-[15px] text-[#1E293B]">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#00A88F] text-white">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </MotionReveal>

        {/* Right Visual: Interactive Live Analytics Dashboard */}
        <MotionReveal direction="right" delayMs={100} className="lg:col-span-6 order-1 lg:order-2">
          <div className="rounded-2xl bg-[#C5EFE6] p-6 sm:p-7 border border-[#6CE8D2]/60 shadow-md">
            {/* Period Switcher Pill */}
            <div className="mb-4 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#051B38]">
                Live Retail Analytics
              </span>
              <div className="inline-flex rounded-lg bg-white/80 p-1 shadow-sm">
                {(['Weekly', 'Monthly', 'Yearly'] as PeriodKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPeriod(key)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all ${
                      period === key
                        ? 'bg-[#051B38] text-[#6CE8D2] shadow-sm'
                        : 'text-slate-600 hover:text-[#051B38]'
                    }`}
                  >
                    {key}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Top Performing Products animated horizontal bar card */}
              <div className="rounded-xl bg-white p-4 shadow-md border border-slate-100">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Top Performing Products
                </p>
                <div className="space-y-2.5">
                  {active.products.map((item) => (
                    <div key={item.name} className="space-y-1">
                      <div className="flex justify-between text-[10.5px] text-slate-700">
                        <span className="truncate">{item.name}</span>
                        <span className="font-semibold">{item.pct}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700 ease-out"
                          style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Year-on-Year Animated Line + Category Bar Cards */}
              <div className="flex flex-col gap-4">
                <div className="rounded-xl bg-white p-4 shadow-md border border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                      Year on Year · {period}
                    </p>
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                      <TrendingUp className="h-3 w-3" /> {active.growth}
                    </span>
                  </div>
                  <p className="text-xl font-bold text-[#09152B] transition-all">{active.revenue}</p>
                  <svg key={period} viewBox="0 0 200 62" className="w-full h-14 mt-2">
                    <polyline
                      fill="none"
                      stroke="#CBD5E1"
                      strokeWidth="2"
                      strokeDasharray="3 3"
                      points="4,48 36,42 70,45 104,35 138,38 172,28 196,30"
                    />
                    <polyline
                      fill="none"
                      stroke="#00A88F"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="animate-draw-line"
                      points={active.points}
                    />
                    <circle cx="196" cy="10" r="4" fill="#051B38" />
                  </svg>
                </div>

                {/* Animated Top Categories vertical bars */}
                <div className="rounded-xl bg-white p-4 shadow-md border border-slate-100">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-3">
                    Top Categories
                  </p>
                  <div className="flex items-end justify-between gap-2 h-16">
                    {active.bars.map((heightPct, idx) => (
                      <div
                        key={BAR_LABELS[idx]}
                        className="flex-1 flex flex-col items-center gap-1 h-full justify-end"
                      >
                        <div
                          className="w-full rounded-t-md transition-all duration-700 ease-out"
                          style={{
                            height: `${heightPct}%`,
                            backgroundColor: BAR_COLORS[idx],
                          }}
                        />
                        <span className="text-[9.5px] text-slate-500">{BAR_LABELS[idx]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
