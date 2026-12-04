'use client';

import React, { useState } from 'react';
import type { TestimonialDTO } from '@shared/types';

const FALLBACK_TESTIMONIALS: TestimonialDTO[] = [
  {
    id: 'fallback-1',
    companyName: 'HARBOR & CO',
    companyTag: 'MENSWEAR',
    quote:
      'Hike London has revolutionised our business and assisted with our growth plans. It is so easy to process sales and manage inventory, and everything stays linked together in real time. The Hike London team are always on hand to support us.',
    authorName: 'Claire Thornton',
    authorRole: 'Co-Founder @ Harbor & Co Menswear',
    featured: true,
  },
];

export function TestimonialSection({
  testimonials,
}: {
  testimonials: TestimonialDTO[];
}) {
  const list = testimonials.length > 0 ? testimonials : FALLBACK_TESTIMONIALS;
  const [activeIndex, setActiveIndex] = useState(0);
  const current = list[activeIndex] || list[0];

  return (
    <section className="w-full bg-white py-12 lg:py-16">
      <div className="em-container">
        <div className="rounded-2xl border border-[#D3DAE4] bg-[#F7F9FC] px-6 py-12 sm:px-14 text-center">
          {/* Centered company crest / wordmark */}
          <div className="mb-6 flex flex-col items-center">
            <span className="font-serif text-[26px] tracking-[0.14em] text-[#09152B] leading-none">
              {current.companyName}
            </span>
            <span className="mt-1.5 text-[11px] font-semibold tracking-[0.28em] text-slate-500">
              {current.companyTag}
            </span>
          </div>

          {/* Quote */}
          <blockquote className="mx-auto max-w-[920px] text-[16px] sm:text-[17px] leading-[1.7] text-[#1E293B]">
            &ldquo;{current.quote}&rdquo;
          </blockquote>

          {/* Author */}
          <div className="mt-6">
            <p className="text-[15.5px] font-semibold text-[#09152B]">
              {current.authorName}
            </p>
            <p className="text-[14px] text-[#475569] mt-0.5">{current.authorRole}</p>
          </div>

          {/* Optional switcher dots when multiple testimonials exist in DB */}
          {list.length > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              {list.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  aria-label={`View testimonial from ${t.companyName}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === activeIndex
                      ? 'w-7 bg-[#00A88F]'
                      : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
