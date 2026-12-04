'use client';

import React, { useMemo, useState } from 'react';
import { Play, Youtube } from 'lucide-react';
import type { SiteFeaturedVideoContent } from '@shared/types';
import { Badge } from '@/components/ui/badge';
import { extractYouTubeId } from '@/components/shared/YouTubePlayerCard';
import { useSiteContent } from '@/components/providers/SiteContentContext';

export function HomeVideoSection({
  initialVideo,
}: {
  initialVideo?: SiteFeaturedVideoContent;
}) {
  const { content } = useSiteContent();
  const data = initialVideo ?? content.featuredVideo;
  const [playing, setPlaying] = useState(false);

  const videoId = useMemo(() => extractYouTubeId(data?.youtubeUrl), [data?.youtubeUrl]);

  // Only show on Homepage once an active YouTube URL is added via Admin -> Videos & YouTube
  if (!videoId || !data) return null;

  return (
    <section className="w-full bg-[#F8FAFC] py-14 sm:py-16 border-y border-slate-200/70">
      <div className="em-container max-w-5xl space-y-6">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <Badge variant="teal" className="mx-auto gap-1.5">
            <Youtube className="h-3.5 w-3.5" />
            Platform Walkthrough
          </Badge>
          <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#051B38]">
            {data.title}
          </h2>
          <p className="text-sm sm:text-[15.5px] text-[#475569]">{data.subtitle}</p>
        </div>

        <div className="rounded-3xl bg-[#051B38] p-3 sm:p-5 shadow-xl border border-slate-200/60">
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
            {playing ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
                title={data.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 h-full w-full border-0"
              />
            ) : (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                className="group relative block h-full w-full focus:outline-none"
                aria-label={`Play ${data.title}`}
              >
                <img
                  src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
                  alt={data.title}
                  className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#051B38]/80 via-[#051B38]/25 to-transparent" />
                <div className="absolute inset-0 z-10 flex items-center justify-center">
                  <span className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-[#007F6B] text-white shadow-2xl ring-8 ring-[#00A88F]/30 transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#00A88F]">
                    <Play className="h-7 w-7 sm:h-8 sm:w-8 fill-white ml-1" />
                  </span>
                </div>
                <span className="absolute bottom-4 left-4 right-4 z-10 text-left text-xs sm:text-sm font-medium text-white/95 drop-shadow">
                  Click to play YouTube demo walkthrough
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
