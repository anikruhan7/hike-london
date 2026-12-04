'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { SiteStatItem } from '@shared/types';
import { useSiteContent } from '@/components/providers/SiteContentContext';

function AnimatedStat({
  target,
  decimals = 0,
  suffix = '',
  label,
}: {
  target: number;
  decimals?: number;
  suffix?: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [value, setValue] = useState(target);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || hasAnimated) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      setHasAnimated(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        setHasAnimated(true);
        observer.disconnect();

        const duration = 1050;
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setValue(target * eased);
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, hasAnimated]);

  const formatted =
    decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();

  return (
    <div ref={ref} className="space-y-2 rounded-2xl hl-glass-dark py-6 px-4 hl-glass-hover">
      <p className="text-[44px] sm:text-[56px] font-semibold leading-none tracking-[-0.02em] text-[#6CE8D2] tabular-nums">
        {formatted}
        {suffix}
      </p>
      <p className="text-[14.5px] sm:text-[15.5px] text-slate-200">{label}</p>
    </div>
  );
}

export function StatsStrip({ initialStats }: { initialStats?: SiteStatItem[] }) {
  const { content } = useSiteContent();
  const stats = initialStats && initialStats.length > 0 ? initialStats : content.statsStrip;

  return (
    <section className="w-full hl-hero-gradient py-14 lg:py-20 text-white">
      <div className="em-container grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 lg:gap-8 text-center">
        {stats.map((item, idx) => (
          <AnimatedStat
            key={`${idx}-${item.label}`}
            target={item.target}
            decimals={item.decimals}
            suffix={item.suffix}
            label={item.label}
          />
        ))}
      </div>
    </section>
  );
}
