'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Loader2, Play, Save, Trash2, Youtube } from 'lucide-react';
import type { IndustryDTO, SiteContentMap, SolutionDTO } from '@shared/types';
import { apiClient } from '@/lib/api-client';
import { extractYouTubeId } from '@/components/shared/YouTubePlayerCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface AdminVideosPanelProps {
  siteContent: SiteContentMap;
  solutions: SolutionDTO[];
  industries: IndustryDTO[];
  onSiteContentUpdated: (next: SiteContentMap) => void;
  onRefresh: () => Promise<void>;
  onNotify: (type: 'ok' | 'err', msg: string) => void;
}

function VideoThumbPreview({ url, label }: { url: string; label: string }) {
  const id = extractYouTubeId(url);
  if (!id) {
    return (
      <div className="h-20 w-36 shrink-0 rounded-xl border border-dashed border-slate-300 bg-slate-100 flex flex-col items-center justify-center text-center px-2">
        <Youtube className="h-5 w-5 text-slate-400" />
        <span className="text-[10px] font-medium text-slate-500 mt-0.5">No video linked</span>
      </div>
    );
  }
  return (
    <div className="relative h-20 w-36 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-[#051B38]">
      <img
        src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
        alt={label}
        className="absolute inset-0 h-full w-full object-cover opacity-85"
      />
      <div className="absolute inset-0 flex items-center justify-center bg-[#051B38]/25">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#007F6B] text-white shadow">
          <Play className="h-3.5 w-3.5 fill-white ml-0.5" />
        </span>
      </div>
    </div>
  );
}

export function AdminVideosPanel({
  siteContent,
  solutions,
  industries,
  onSiteContentUpdated,
  onRefresh,
  onNotify,
}: AdminVideosPanelProps) {
  const [filter, setFilter] = useState<'all' | 'solutions' | 'industries'>('all');
  const [homeTitle, setHomeTitle] = useState(
    siteContent.featuredVideo?.title || 'See Hike London in Action'
  );
  const [homeSubtitle, setHomeSubtitle] = useState(
    siteContent.featuredVideo?.subtitle ||
      'Watch a quick walkthrough of how our unified E-commerce storefront, cloud POS, and live inventory work together.'
  );
  const [homeUrl, setHomeUrl] = useState(siteContent.featuredVideo?.youtubeUrl || '');
  const [solUrls, setSolUrls] = useState<Record<string, string>>({});
  const [indUrls, setIndUrls] = useState<Record<string, string>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);

  useEffect(() => {
    setHomeTitle(siteContent.featuredVideo?.title || 'See Hike London in Action');
    setHomeSubtitle(
      siteContent.featuredVideo?.subtitle ||
        'Watch a quick walkthrough of how our unified E-commerce storefront, cloud POS, and live inventory work together.'
    );
    setHomeUrl(siteContent.featuredVideo?.youtubeUrl || '');
  }, [siteContent.featuredVideo]);

  useEffect(() => {
    setSolUrls(Object.fromEntries(solutions.map((s) => [s.slug, s.youtubeUrl || ''])));
  }, [solutions]);

  useEffect(() => {
    setIndUrls(Object.fromEntries(industries.map((i) => [i.slug, i.youtubeUrl || ''])));
  }, [industries]);

  async function saveHomeVideo(nextUrl?: string) {
    const targetUrl = (nextUrl !== undefined ? nextUrl : homeUrl).trim();
    if (targetUrl && !extractYouTubeId(targetUrl)) {
      onNotify('err', 'Please paste a valid YouTube link (youtube.com/watch?v=... or youtu.be/...).');
      return;
    }
    setSavingKey('home');
    try {
      const res = await apiClient.updateSiteContentSection('featuredVideo', {
        title: homeTitle.trim() || 'See Hike London in Action',
        subtitle: homeSubtitle.trim(),
        youtubeUrl: targetUrl,
      });
      onSiteContentUpdated(res.content);
      setHomeUrl(targetUrl);
      onNotify(
        'ok',
        targetUrl ? 'Homepage YouTube video published live.' : 'Homepage video removed.'
      );
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'Unable to save homepage video.');
    } finally {
      setSavingKey(null);
    }
  }

  async function saveSolutionVideo(slug: string, title: string, nextUrl?: string) {
    const targetUrl = (nextUrl !== undefined ? nextUrl : solUrls[slug] || '').trim();
    if (targetUrl && !extractYouTubeId(targetUrl)) {
      onNotify('err', 'Please paste a valid YouTube link.');
      return;
    }
    setSavingKey(`sol:${slug}`);
    try {
      await apiClient.updateSolutionMedia(slug, { youtubeUrl: targetUrl || null });
      onNotify('ok', `${title} video ${targetUrl ? 'updated live' : 'cleared'}.`);
      await onRefresh();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'Unable to save video.');
    } finally {
      setSavingKey(null);
    }
  }

  async function saveIndustryVideo(slug: string, title: string, nextUrl?: string) {
    const targetUrl = (nextUrl !== undefined ? nextUrl : indUrls[slug] || '').trim();
    if (targetUrl && !extractYouTubeId(targetUrl)) {
      onNotify('err', 'Please paste a valid YouTube link.');
      return;
    }
    setSavingKey(`ind:${slug}`);
    try {
      await apiClient.updateIndustryMedia(slug, { youtubeUrl: targetUrl || null });
      onNotify('ok', `${title} demo ad ${targetUrl ? 'updated live' : 'cleared'}.`);
      await onRefresh();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'Unable to save video.');
    } finally {
      setSavingKey(null);
    }
  }

  const activeCount =
    (extractYouTubeId(homeUrl) ? 1 : 0) +
    solutions.filter((s) => Boolean(extractYouTubeId(s.youtubeUrl))).length +
    industries.filter((i) => Boolean(extractYouTubeId(i.youtubeUrl))).length;

  return (
    <div className="space-y-6">
      {/* Header Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5">
          {[
            { key: 'all' as const, label: `All Video Slots (${1 + solutions.length + industries.length})` },
            { key: 'solutions' as const, label: `Solutions (${solutions.length})` },
            { key: 'industries' as const, label: `Industries (${industries.length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                filter === tab.key
                  ? 'bg-[#0A356B] text-white'
                  : 'text-slate-600 hover:text-[#0A356B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Badge variant="teal" className="gap-1.5 px-3 py-1.5 text-xs">
          <Youtube className="h-3.5 w-3.5" />
          {activeCount} Live Videos Active
        </Badge>
      </div>

      {/* Homepage Featured Video */}
      {filter === 'all' && (
        <Card className="p-5 sm:p-6 bg-white rounded-2xl border-slate-200/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#051B38]">
                Homepage Featured Walkthrough Video
              </h2>
              <p className="text-xs text-slate-500">
                Paste any YouTube link here to display a centered video player directly on the Homepage.
                Leave blank to keep the section hidden.
              </p>
            </div>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#007F6B] hover:underline"
            >
              View Homepage <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex flex-col md:flex-row gap-4 items-start">
            <VideoThumbPreview url={homeUrl} label={homeTitle} />
            <div className="flex-1 w-full space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Input
                  value={homeTitle}
                  onChange={(e) => setHomeTitle(e.target.value)}
                  placeholder="Section heading"
                />
                <Input
                  value={homeUrl}
                  onChange={(e) => setHomeUrl(e.target.value)}
                  placeholder="Paste YouTube URL (https://www.youtube.com/watch?v=...)"
                />
              </div>
              <Input
                value={homeSubtitle}
                onChange={(e) => setHomeSubtitle(e.target.value)}
                placeholder="Short subtitle shown above the video player"
              />
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="teal"
                  size="sm"
                  disabled={savingKey === 'home'}
                  onClick={() => void saveHomeVideo()}
                  className="rounded-xl"
                >
                  {savingKey === 'home' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  Save Homepage Video
                </Button>
                {homeUrl && (
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={savingKey === 'home'}
                    onClick={() => void saveHomeVideo('')}
                    className="rounded-xl text-rose-700 border-rose-200 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* All 6 Solution Pages */}
      {(filter === 'all' || filter === 'solutions') && (
        <Card className="p-5 sm:p-6 bg-white rounded-2xl border-slate-200/80 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#051B38]">
              Solution Pages Walkthrough Videos ({solutions.length})
            </h2>
            <p className="text-xs text-slate-500">
              Every Solution page displays a centered YouTube player as soon as a link is added below.
            </p>
          </div>
          <div className="space-y-3">
            {solutions.map((sol) => {
              const draft = solUrls[sol.slug] ?? '';
              const isSaving = savingKey === `sol:${sol.slug}`;
              return (
                <div
                  key={sol.slug}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 flex flex-col md:flex-row md:items-center gap-3.5"
                >
                  <VideoThumbPreview url={draft} label={sol.title} />
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#051B38]">{sol.title}</p>
                      <Link
                        href={`/solutions/${sol.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#007F6B] hover:underline"
                      >
                        /solutions/{sol.slug} <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Input
                        value={draft}
                        onChange={(e) =>
                          setSolUrls((prev) => ({ ...prev, [sol.slug]: e.target.value }))
                        }
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="bg-white"
                      />
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                          variant="teal"
                          size="sm"
                          disabled={isSaving}
                          onClick={() => void saveSolutionVideo(sol.slug, sol.title)}
                          className="rounded-xl"
                        >
                          {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Save'}
                        </Button>
                        {draft && (
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => void saveSolutionVideo(sol.slug, sol.title, '')}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Clear ${sol.title} video`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* All 10 Industry Pages */}
      {(filter === 'all' || filter === 'industries') && (
        <Card className="p-5 sm:p-6 bg-white rounded-2xl border-slate-200/80 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#051B38]">
              Industry Pages YouTube Demo Ads ({industries.length})
            </h2>
            <p className="text-xs text-slate-500">
              Paste a YouTube Demo Ad URL for any retail industry to showcase it automatically on that page.
            </p>
          </div>
          <div className="space-y-3">
            {industries.map((ind, idx) => {
              const draft = indUrls[ind.slug] ?? '';
              const isSaving = savingKey === `ind:${ind.slug}`;
              return (
                <div
                  key={ind.slug}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 flex flex-col md:flex-row md:items-center gap-3.5"
                >
                  <VideoThumbPreview url={draft} label={ind.title} />
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#051B38]">
                        {idx + 1}. {ind.title}
                      </p>
                      <Link
                        href={`/industries/${ind.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#007F6B] hover:underline"
                      >
                        /industries/{ind.slug} <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Input
                        value={draft}
                        onChange={(e) =>
                          setIndUrls((prev) => ({ ...prev, [ind.slug]: e.target.value }))
                        }
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="bg-white"
                      />
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                          variant="teal"
                          size="sm"
                          disabled={isSaving}
                          onClick={() => void saveIndustryVideo(ind.slug, ind.title)}
                          className="rounded-xl"
                        >
                          {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Save'}
                        </Button>
                        {draft && (
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => void saveIndustryVideo(ind.slug, ind.title, '')}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Clear ${ind.title} video`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
