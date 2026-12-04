'use client';

import React from 'react';
import { Boxes, ShoppingBag, Sparkles } from 'lucide-react';
import type { SiteValuePropItem } from '@shared/types';
import { Card } from '@/components/ui/card';
import { MotionReveal } from '@/components/ui/MotionReveal';
import { useSiteContent } from '@/components/providers/SiteContentContext';

const ICONS = [ShoppingBag, Boxes, Sparkles];

export function ValuePropCards({ initialItems }: { initialItems?: SiteValuePropItem[] }) {
  const { content } = useSiteContent();
  const items = initialItems && initialItems.length > 0 ? initialItems : content.valueProps;

  return (
    <section className="w-full bg-[#F6FAFB] py-14 sm:py-16">
      <div className="em-container grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        {items.map((item, idx) => {
          const Icon = ICONS[idx % ICONS.length];
          return (
            <MotionReveal key={`${idx}-${item.title}`} delayMs={idx * 90}>
              <Card className="group h-full p-6 sm:p-8 border-[#D3DAE4]/90 bg-white rounded-2xl hl-glass-hover hover:-translate-y-1 hover:shadow-xl hover:border-[#00A88F]/50">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl hl-ai-icon-light text-[#051B38] transition-transform duration-300 group-hover:scale-110">
                  <Icon className="h-6 w-6 text-[#00A88F]" strokeWidth={2.2} />
                </div>
                <h3 className="text-[18px] font-semibold text-[#051B38] mb-2.5">
                  {item.title}
                </h3>
                <p className="text-[15px] leading-[1.65] text-[#334155]">
                  {item.description}
                </p>
              </Card>
            </MotionReveal>
          );
        })}
      </div>
    </section>
  );
}
