'use client';

import React, { useMemo, useState } from 'react';
import { Play, Video, Youtube } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function extractYouTubeId(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  // Bare 11-char ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;
      const segments = parsed.pathname.split('/').filter(Boolean);
      if (
        (segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live') &&
        segments[1] &&
        /^[a-zA-Z0-9_-]{11}$/.test(segments[1])
      ) {
        return segments[1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

interface YouTubePlayerCardProps {
  initialUrl?: string | null;
  title: string;
  subtitle: string;
  badgeLabel?: string;
  entityType?: 'solution' | 'industry';
  entitySlug?: string;
}

export function YouTubePlayerCard({
  initialUrl,
  title,
  subtitle,
  badgeLabel = 'YouTube Demo Video',
}: YouTubePlayerCardProps) {
  const [playing, setPlaying] = useState(false);

  const videoId = useMemo(() => extractYouTubeId(initialUrl), [initialUrl]);

  return (
    <div className="rounded-2xl border border-[#D3DAE4] bg-white shadow-sm overflow-hidden">
      <div className="p-5 sm:p-7 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <Badge variant="teal" className="gap-1.5">
            <Youtube className="h-3.5 w-3.5" />
            {badgeLabel}
          </Badge>
          <h2 className="text-xl sm:text-2xl font-semibold text-[#051B38]">{title}</h2>
          <p className="text-sm text-[#475569]">{subtitle}</p>
        </div>
      </div>

      <div className="p-5 sm:p-7 bg-[#051B38]">
        {videoId ? (
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black shadow-2xl">
            {playing ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 h-full w-full border-0"
              />
            ) : (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                className="group relative block h-full w-full focus:outline-none"
                aria-label={`Play ${title}`}
              >
                <img
                  src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
                  alt={title}
                  className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#051B38]/80 via-[#051B38]/25 to-transparent" />
                <div className="absolute inset-0 z-10 flex items-center justify-center">
                  <span className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-[#007F6B] text-white shadow-2xl ring-8 ring-[#00A88F]/30 transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#00A88F]">
                    <Play className="h-7 w-7 sm:h-8 sm:w-8 fill-white ml-1" />
                  </span>
                </div>
                <span className="absolute bottom-3.5 left-4 right-4 z-10 text-left text-xs sm:text-sm font-medium text-white/95 drop-shadow">
                  Click to play YouTube demo walkthrough
                </span>
              </button>
            )}
          </div>
        ) : (
          <div className="aspect-video w-full rounded-xl border border-dashed border-white/25 bg-[#0A2549]/80 flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#00A88F]/20 text-[#6CE8D2]">
              <Video className="h-7 w-7" />
            </div>
            <div className="space-y-1 max-w-md">
              <p className="text-base sm:text-lg font-semibold text-white">
                Video Showcase Coming Soon
              </p>
              <p className="text-xs sm:text-sm text-slate-300">
                Our dedicated walkthrough video for this sector will be published here shortly.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
