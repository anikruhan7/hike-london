'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Edit3, Loader2, Play, Video, Youtube } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  entityType: 'solution' | 'industry';
  entitySlug: string;
}

export function YouTubePlayerCard({
  initialUrl,
  title,
  subtitle,
  badgeLabel = 'YouTube Demo Video',
  entityType,
  entitySlug,
}: YouTubePlayerCardProps) {
  const [videoUrl, setVideoUrl] = useState<string>(initialUrl || '');
  const [isSignedInAdmin, setIsSignedInAdmin] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draftUrl, setDraftUrl] = useState<string>(initialUrl || '');
  const [saving, setSaving] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiClient
      .getAdminMe()
      .then((res) => {
        if (active && res.authenticated && res.user?.role === 'ADMIN') {
          setIsSignedInAdmin(true);
        }
      })
      .catch(() => {
        // Public visitor — keep edit controls hidden
      });
    return () => {
      active = false;
    };
  }, []);

  const videoId = useMemo(() => extractYouTubeId(videoUrl), [videoUrl]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    if (draftUrl.trim() && !extractYouTubeId(draftUrl)) {
      setError('Please enter a valid YouTube link (youtube.com/watch?v=... or youtu.be/...).');
      return;
    }

    setSaving(true);
    try {
      if (entityType === 'solution') {
        await apiClient.updateSolutionMedia(entitySlug, {
          youtubeUrl: draftUrl.trim() || null,
        });
      } else {
        await apiClient.updateIndustryMedia(entitySlug, {
          youtubeUrl: draftUrl.trim() || null,
        });
      }
      setVideoUrl(draftUrl.trim());
      setEditing(false);
      setPlaying(false);
      setFeedback('YouTube video link saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save video link.');
    } finally {
      setSaving(false);
    }
  }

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

        {isSignedInAdmin && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setDraftUrl(videoUrl);
              setEditing((prev) => !prev);
              setError(null);
              setFeedback(null);
            }}
            className="shrink-0"
          >
            <Edit3 className="h-4 w-4" />
            {videoId ? 'Change YouTube URL' : 'Add YouTube Demo Ad'}
          </Button>
        )}
      </div>

      {isSignedInAdmin && editing && (
        <form
          onSubmit={handleSave}
          className="p-5 sm:px-7 bg-[#F6FAFB] border-b border-slate-200 space-y-3"
        >
          <label className="text-xs font-semibold text-[#0A356B] block">
            Paste YouTube Video URL (plays directly on this page)
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <Input
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="bg-white"
            />
            <Button type="submit" variant="teal" disabled={saving} className="shrink-0">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Video'}
            </Button>
          </div>
          {error && (
            <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}
        </form>
      )}

      {feedback && (
        <div className="px-6 py-2.5 bg-emerald-50 border-b border-emerald-200 text-xs font-medium text-emerald-800 flex items-center gap-1.5">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {feedback}
        </div>
      )}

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
            {isSignedInAdmin && (
              <Button
                type="button"
                variant="teal"
                size="sm"
                onClick={() => setEditing(true)}
              >
                Add YouTube Video Link
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
