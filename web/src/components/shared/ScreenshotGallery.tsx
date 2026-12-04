'use client';

import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { ProductScreenshot } from '@shared/types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function ScreenshotGallery({
  screenshots,
  heading,
}: {
  screenshots: ProductScreenshot[];
  heading: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % screenshots.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + screenshots.length) % screenshots.length
        );
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, screenshots.length]);

  if (!screenshots || screenshots.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="space-y-1.5">
          <Badge variant="default">Product Interface Preview</Badge>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#051B38]">{heading}</h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500">
          Click any screenshot to inspect full screen
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {screenshots.map((shot, idx) => (
          <Card
            key={`${shot.imageUrl}-${idx}`}
            onClick={() => setActiveIndex(idx)}
            className="group cursor-pointer overflow-hidden rounded-2xl border-[#D3DAE4] bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-[#00A88F]/60"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-[#F6FAFB] border-b border-slate-100">
              <img
                src={shot.imageUrl}
                alt={shot.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#051B38]/80 text-white opacity-90 group-hover:bg-[#00A88F] transition-colors">
                <Maximize2 className="h-4 w-4" />
              </span>
            </div>
            <div className="p-5 space-y-1.5">
              <h3 className="text-base font-semibold text-[#051B38] group-hover:text-[#00A88F] transition-colors">
                {shot.title}
              </h3>
              {shot.caption && (
                <p className="text-sm text-[#475569] leading-relaxed">{shot.caption}</p>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Lightbox Modal */}
      {activeIndex !== null && screenshots[activeIndex] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#051B38]/90 backdrop-blur-sm p-4 sm:p-8"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative max-w-5xl w-full rounded-2xl bg-[#0A2549] border border-white/15 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 text-white">
              <div>
                <p className="font-semibold text-sm sm:text-base">
                  {screenshots[activeIndex].title}
                </p>
                {screenshots[activeIndex].caption && (
                  <p className="text-xs text-slate-300">{screenshots[activeIndex].caption}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                aria-label="Close preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="relative bg-black flex items-center justify-center">
              <img
                src={screenshots[activeIndex].imageUrl}
                alt={screenshots[activeIndex].title}
                className="max-h-[75vh] w-auto object-contain"
              />
              {screenshots.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + screenshots.length) % screenshots.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-[#00A88F]"
                    aria-label="Previous screenshot"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((activeIndex + 1) % screenshots.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-[#00A88F]"
                    aria-label="Next screenshot"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
