'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Loader2, Save } from 'lucide-react';
import type { IndustryDTO, SolutionDTO } from '@shared/types';
import { apiClient } from '@/lib/api-client';
import { ImageDropzone } from '@/components/ui/ImageDropzone';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface AdminSolutionsIndustriesPanelProps {
  solutions: SolutionDTO[];
  industries: IndustryDTO[];
  onRefresh: () => Promise<void>;
  onNotify: (type: 'ok' | 'err', msg: string) => void;
}

export function AdminSolutionsIndustriesPanel({
  solutions,
  industries,
  onRefresh,
  onNotify,
}: AdminSolutionsIndustriesPanelProps) {
  const [subTab, setSubTab] = useState<'solutions' | 'industries'>('solutions');
  const [selectedSolSlug, setSelectedSolSlug] = useState<string>(solutions[0]?.slug || '');
  const [selectedIndSlug, setSelectedIndSlug] = useState<string>(industries[0]?.slug || '');
  const [saving, setSaving] = useState(false);

  // Solution editor state
  const [solTitle, setSolTitle] = useState('');
  const [solTagline, setSolTagline] = useState('');
  const [solSummary, setSolSummary] = useState('');
  const [solHighlights, setSolHighlights] = useState('');
  const [solYoutube, setSolYoutube] = useState('');

  // Industry editor state
  const [indTitle, setIndTitle] = useState('');
  const [indTagline, setIndTagline] = useState('');
  const [indSummary, setIndSummary] = useState('');
  const [indPainPoints, setIndPainPoints] = useState('');
  const [indCapabilities, setIndCapabilities] = useState('');
  const [indYoutube, setIndYoutube] = useState('');
  const [indCoverUrl, setIndCoverUrl] = useState('');

  useEffect(() => {
    if (!selectedSolSlug && solutions[0]) setSelectedSolSlug(solutions[0].slug);
  }, [solutions, selectedSolSlug]);

  useEffect(() => {
    if (!selectedIndSlug && industries[0]) setSelectedIndSlug(industries[0].slug);
  }, [industries, selectedIndSlug]);

  useEffect(() => {
    const active = solutions.find((s) => s.slug === selectedSolSlug);
    if (!active) return;
    setSolTitle(active.title);
    setSolTagline(active.tagline);
    setSolSummary(active.summary);
    setSolHighlights(active.highlights.join('\n'));
    setSolYoutube(active.youtubeUrl || '');
  }, [solutions, selectedSolSlug]);

  useEffect(() => {
    const active = industries.find((i) => i.slug === selectedIndSlug);
    if (!active) return;
    setIndTitle(active.title);
    setIndTagline(active.tagline);
    setIndSummary(active.summary);
    setIndPainPoints(active.painPoints.join('\n'));
    setIndCapabilities(active.capabilities.join('\n'));
    setIndYoutube(active.youtubeUrl || '');
    setIndCoverUrl(active.coverImageUrl || '');
  }, [industries, selectedIndSlug]);

  async function saveSolution(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSolSlug) return;
    setSaving(true);
    try {
      await apiClient.updateSolutionMedia(selectedSolSlug, {
        title: solTitle.trim(),
        tagline: solTagline.trim(),
        summary: solSummary.trim(),
        highlights: solHighlights
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        youtubeUrl: solYoutube.trim() || null,
      });
      onNotify('ok', `Solution "${solTitle}" saved live.`);
      await onRefresh();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'Unable to save solution.');
    } finally {
      setSaving(false);
    }
  }

  async function saveIndustry(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedIndSlug) return;
    setSaving(true);
    try {
      await apiClient.updateIndustryMedia(selectedIndSlug, {
        title: indTitle.trim(),
        tagline: indTagline.trim(),
        summary: indSummary.trim(),
        painPoints: indPainPoints
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        capabilities: indCapabilities
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        coverImageUrl: indCoverUrl.trim() || null,
        youtubeUrl: indYoutube.trim() || null,
      });
      onNotify('ok', `Industry "${indTitle}" saved live.`);
      await onRefresh();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'Unable to save industry.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="inline-flex gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5">
        <button
          type="button"
          onClick={() => setSubTab('solutions')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            subTab === 'solutions'
              ? 'bg-[#0A356B] text-white shadow-2xs'
              : 'text-slate-600 hover:text-[#0A356B]'
          }`}
        >
          Solutions ({solutions.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('industries')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            subTab === 'industries'
              ? 'bg-[#0A356B] text-white shadow-2xs'
              : 'text-slate-600 hover:text-[#0A356B]'
          }`}
        >
          Industries &amp; Demo Ads ({industries.length})
        </button>
      </div>

      {subTab === 'solutions' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <Card className="lg:col-span-4 p-4 bg-white rounded-2xl border-slate-200/80 space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">
              Select Solution Module
            </p>
            {solutions.map((s) => (
              <button
                key={s.slug}
                type="button"
                onClick={() => setSelectedSolSlug(s.slug)}
                className={`w-full text-left rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors flex items-center justify-between ${
                  selectedSolSlug === s.slug
                    ? 'bg-[#0A356B] text-white'
                    : 'text-[#051B38] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="truncate">{s.title}</span>
                <span
                  className={`text-[10px] ${
                    selectedSolSlug === s.slug ? 'text-[#6CE8D2]' : 'text-slate-400'
                  }`}
                >
                  {s.youtubeUrl ? 'Video' : 'Edit'}
                </span>
              </button>
            ))}
          </Card>

          <Card className="lg:col-span-8 p-6 bg-white rounded-2xl border-slate-200/80">
            <form onSubmit={saveSolution} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-[#051B38]">
                  Edit Solution: {solTitle}
                </h2>
                {selectedSolSlug && (
                  <Link
                    href={`/solutions/${selectedSolSlug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#007F6B] hover:underline"
                  >
                    Preview Live Page <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#334155]">Title</label>
                  <Input required value={solTitle} onChange={(e) => setSolTitle(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#334155]">YouTube Demo Video URL</label>
                  <Input
                    value={solYoutube}
                    onChange={(e) => setSolYoutube(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Tagline</label>
                <Input required value={solTagline} onChange={(e) => setSolTagline(e.target.value)} />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Summary</label>
                <Textarea
                  required
                  value={solSummary}
                  onChange={(e) => setSolSummary(e.target.value)}
                  className="min-h-[84px]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">
                  Key Highlights (one per line)
                </label>
                <Textarea
                  value={solHighlights}
                  onChange={(e) => setSolHighlights(e.target.value)}
                  className="min-h-[100px]"
                />
              </div>

              <Button type="submit" variant="teal" disabled={saving} className="rounded-xl">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Solution Changes
              </Button>
            </form>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <Card className="lg:col-span-4 p-4 bg-white rounded-2xl border-slate-200/80 space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">
              Select Industry Sector
            </p>
            {industries.map((ind, idx) => (
              <button
                key={ind.slug}
                type="button"
                onClick={() => setSelectedIndSlug(ind.slug)}
                className={`w-full text-left rounded-xl px-3.5 py-2 text-sm font-medium transition-colors flex items-center justify-between ${
                  selectedIndSlug === ind.slug
                    ? 'bg-[#0A356B] text-white'
                    : 'text-[#051B38] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="truncate">
                  {idx + 1}. {ind.title}
                </span>
                <span
                  className={`text-[10px] ${
                    selectedIndSlug === ind.slug ? 'text-[#6CE8D2]' : 'text-slate-400'
                  }`}
                >
                  {ind.youtubeUrl ? 'Ad Live' : 'Edit'}
                </span>
              </button>
            ))}
          </Card>

          <Card className="lg:col-span-8 p-6 bg-white rounded-2xl border-slate-200/80">
            <form onSubmit={saveIndustry} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-[#051B38]">
                  Edit Industry: {indTitle}
                </h2>
                {selectedIndSlug && (
                  <Link
                    href={`/industries/${selectedIndSlug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#007F6B] hover:underline"
                  >
                    Preview Live Page <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#334155]">Industry Name</label>
                  <Input required value={indTitle} onChange={(e) => setIndTitle(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#334155]">YouTube Demo Ad URL</label>
                  <Input
                    value={indYoutube}
                    onChange={(e) => setIndYoutube(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Tagline</label>
                <Input required value={indTagline} onChange={(e) => setIndTagline(e.target.value)} />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Summary</label>
                <Textarea
                  required
                  value={indSummary}
                  onChange={(e) => setIndSummary(e.target.value)}
                  className="min-h-[76px]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#334155]">
                  Cover Photography (Drag &amp; Drop or Select File)
                </label>
                <ImageDropzone
                  compact
                  value={indCoverUrl}
                  onChange={setIndCoverUrl}
                  onUploaded={() => onNotify('ok', 'Cover image uploaded. Click Save Industry to apply.')}
                  onError={(msg) => onNotify('err', msg)}
                  label="Drop industry cover photo here"
                  hint="JPG, PNG, or WebP (max 5 MB)"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#334155]">
                    Common Challenges (one per line)
                  </label>
                  <Textarea
                    value={indPainPoints}
                    onChange={(e) => setIndPainPoints(e.target.value)}
                    className="min-h-[92px]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#334155]">
                    How Hike London Solves Them (one per line)
                  </label>
                  <Textarea
                    value={indCapabilities}
                    onChange={(e) => setIndCapabilities(e.target.value)}
                    className="min-h-[92px]"
                  />
                </div>
              </div>

              <Button type="submit" variant="teal" disabled={saving} className="rounded-xl">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Industry Changes
              </Button>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
