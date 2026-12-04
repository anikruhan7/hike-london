'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, Clock, TrendingUp, Wallet } from 'lucide-react';
import type { RoiCalculationResult } from '@shared/types';
import { calculateRetailRoi } from '@shared/math';
import { apiClient } from '@/lib/api-client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useBookDemo } from '@/components/modals/BookDemoContext';

export default function RoiCalculatorPage() {
  const [storeCount, setStoreCount] = useState(2);
  const [monthlyOrders, setMonthlyOrders] = useState(1200);
  const [staffHoursWeekly, setStaffHoursWeekly] = useState(18);
  const [averageOrderValue, setAverageOrderValue] = useState(65);
  const [apiResult, setApiResult] = useState<RoiCalculationResult | null>(null);
  const { openDemoModal } = useBookDemo();

  // Exact deterministic preview matching backend algorithm to the penny
  const instantResult = useMemo(
    () =>
      calculateRetailRoi({
        storeCount,
        monthlyOrders,
        staffHoursWeekly,
        averageOrderValue,
      }),
    [storeCount, monthlyOrders, staffHoursWeekly, averageOrderValue]
  );

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const res = await apiClient.calculateRoi({
          storeCount,
          monthlyOrders,
          staffHoursWeekly,
          averageOrderValue,
        });
        if (active) setApiResult(res);
      } catch {
        // Seamless deterministic calculation remains active
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [storeCount, monthlyOrders, staffHoursWeekly, averageOrderValue]);

  const result = apiResult ?? instantResult;

  return (
    <>
      <section className="w-full hl-hero-gradient text-white py-14 sm:py-16">
        <div className="em-container max-w-[780px] text-center space-y-4">
          <Badge variant="dark" className="mx-auto">
            Interactive ROI Estimator
          </Badge>
          <h1 className="text-[32px] sm:text-[44px] font-semibold tracking-[-0.02em]">
            Calculate your Hike London ROI
          </h1>
          <p className="text-[15.5px] sm:text-[16px] text-[#CBD8E6]">
            Adjust your store footprint below to estimate hours saved, omnichannel revenue lift,
            and payback timeline.
          </p>
        </div>
      </section>

      <section className="w-full bg-[#F8FAFC] py-14 sm:py-16">
        <div className="em-container grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 items-start">
          {/* Inputs Card */}
          <Card className="lg:col-span-6 p-6 sm:p-8 space-y-6 rounded-2xl">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl hl-ai-icon-light text-[#00A88F]">
                <Calculator className="h-5 w-5" />
              </span>
              <h2 className="text-xl font-semibold text-[#051B38]">Your retail profile</h2>
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-sm font-medium mb-2">
                  <span>Number of stores</span>
                  <span className="text-[#00A88F] font-bold tabular-nums">
                    {storeCount} {storeCount === 1 ? 'store' : 'stores'}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={25}
                  value={storeCount}
                  onChange={(e) => setStoreCount(Number(e.target.value))}
                  className="w-full accent-[#00A88F]"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-medium mb-2">
                  <span>Monthly orders (in-store + web)</span>
                  <span className="text-[#00A88F] font-bold tabular-nums">
                    {monthlyOrders.toLocaleString()} orders
                  </span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={10000}
                  step={100}
                  value={monthlyOrders}
                  onChange={(e) => setMonthlyOrders(Number(e.target.value))}
                  className="w-full accent-[#00A88F]"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-medium mb-2">
                  <span>Weekly manual stock &amp; admin hours</span>
                  <span className="text-[#00A88F] font-bold tabular-nums">
                    {staffHoursWeekly} hrs/wk
                  </span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={80}
                  value={staffHoursWeekly}
                  onChange={(e) => setStaffHoursWeekly(Number(e.target.value))}
                  className="w-full accent-[#00A88F]"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-medium mb-2">
                  <span>Average order value (£)</span>
                  <span className="text-[#00A88F] font-bold tabular-nums">£{averageOrderValue}</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={400}
                  step={5}
                  value={averageOrderValue}
                  onChange={(e) => setAverageOrderValue(Number(e.target.value))}
                  className="w-full accent-[#00A88F]"
                />
              </div>
            </div>
          </Card>

          {/* Live Results Panel */}
          <div className="lg:col-span-6 rounded-3xl hl-sidebar-gradient text-white p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#6CE8D2]">
                Estimated Annual Impact
              </p>
              <span className="rounded-full hl-glass-dark px-3 py-1 text-xs font-semibold text-[#6CE8D2] tabular-nums">
                {result.roiMultiple ?? instantResult.roiMultiple}x Annual ROI
              </span>
            </div>
            <p className="text-4xl sm:text-5xl font-bold text-white tracking-tight tabular-nums">
              £{result.totalAnnualImpact.toLocaleString()}
            </p>
            <p className="text-sm text-slate-300">
              Estimated payback period:{' '}
              <strong className="text-[#6CE8D2]">
                {result.estimatedPaybackWeeks}{' '}
                {result.estimatedPaybackWeeks === 1 ? 'week' : 'weeks'}
              </strong>{' '}
              (based on +{result.liftPercent ?? instantResult.liftPercent}% omnichannel conversion
              lift)
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
              <div className="rounded-2xl hl-glass-dark p-4">
                <Clock className="h-5 w-5 text-[#6CE8D2] mb-2" />
                <p className="text-2xl font-bold tabular-nums">{result.monthlyHoursSaved}</p>
                <p className="text-xs text-slate-300 mt-0.5">Hours saved / mo</p>
              </div>
              <div className="rounded-2xl hl-glass-dark p-4">
                <Wallet className="h-5 w-5 text-[#6CE8D2] mb-2" />
                <p className="text-2xl font-bold tabular-nums">
                  £{result.annualLaborSavings.toLocaleString()}
                </p>
                <p className="text-xs text-slate-300 mt-0.5">Admin savings / yr</p>
              </div>
              <div className="rounded-2xl hl-glass-dark p-4">
                <TrendingUp className="h-5 w-5 text-[#6CE8D2] mb-2" />
                <p className="text-2xl font-bold tabular-nums">
                  £{result.projectedRevenueLift.toLocaleString()}
                </p>
                <p className="text-xs text-slate-300 mt-0.5">Omnichannel lift / yr</p>
              </div>
            </div>

            <Button
              variant="ice"
              onClick={() => openDemoModal('ROI Review & Demo')}
              className="w-full h-12 text-base rounded-xl font-semibold"
            >
              Book a tailored ROI walkthrough
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
