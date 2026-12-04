'use client';

import React, { useState } from 'react';
import {
  Check,
  Copy,
  Database,
  Download,
  FileJson,
  FileSpreadsheet,
  Image as ImageIcon,
  Trash2,
} from 'lucide-react';
import type { MediaAssetDTO } from '@shared/types';
import { apiClient } from '@/lib/api-client';
import { ImageDropzone } from '@/components/ui/ImageDropzone';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface AdminMediaExportsPanelProps {
  assets: MediaAssetDTO[];
  onRefreshAssets: () => Promise<void>;
  onDownload: (
    dataset: 'visitors' | 'demos' | 'users' | 'blogs' | 'pricing' | 'orders' | 'site-content',
    format: 'csv' | 'json'
  ) => void;
  onNotify: (type: 'ok' | 'err', msg: string) => void;
}

const EXPORT_ITEMS: {
  dataset: 'visitors' | 'demos' | 'users' | 'blogs' | 'pricing' | 'orders' | 'site-content';
  title: string;
  desc: string;
  jsonOnly?: boolean;
}[] = [
  {
    dataset: 'visitors',
    title: 'Visitor Analytics Report',
    desc: 'All recorded public page visits, devices, and referral sources.',
  },
  {
    dataset: 'demos',
    title: 'Demo Bookings & Sales Leads',
    desc: 'Every scheduled demo request with preferred dates, times, and status.',
  },
  {
    dataset: 'users',
    title: 'Registered Accounts Directory',
    desc: 'All registered members and business profiles (passwords never exported).',
  },
  {
    dataset: 'blogs',
    title: 'Published Blog Articles',
    desc: 'Complete archive of published posts, authors, tags, and cover URLs.',
  },
  {
    dataset: 'pricing',
    title: 'Pricing Plans Catalog',
    desc: 'Monthly and Lifetime 60% OFF packs with original and sale pricing.',
  },
  {
    dataset: 'orders',
    title: 'Sandbox Orders & Transactions',
    desc: 'Live E-commerce and POS sandbox receipts, totals, and payment methods.',
  },
  {
    dataset: 'site-content',
    title: 'Full Website Content Snapshot',
    desc: 'Complete JSON backup of all dynamic site copy, solutions, industries, clients & partners.',
    jsonOnly: true,
  },
];

function formatKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AdminMediaExportsPanel({
  assets,
  onRefreshAssets,
  onDownload,
  onNotify,
}: AdminMediaExportsPanelProps) {
  const [recentUploadUrl, setRecentUploadUrl] = useState('');
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  async function handleDeleteAsset(filename: string) {
    try {
      await apiClient.deleteMediaAsset(filename);
      onNotify('ok', `Deleted ${filename}.`);
      await onRefreshAssets();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'Unable to delete file.');
    }
  }

  async function copyUrl(url: string, filename: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedFile(filename);
      setTimeout(() => setCopiedFile(null), 1800);
      onNotify('ok', 'Asset URL copied to clipboard.');
    } catch {
      onNotify('err', 'Could not access clipboard.');
    }
  }

  return (
    <div className="space-y-6">
      {/* Portion 1: One-Click Data Downloads & Exports */}
      <Card className="p-5 sm:p-6 bg-white rounded-2xl border-slate-200/80 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl hl-ai-icon-light text-[#007F6B]">
            <Database className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-[#051B38]">
              Download &amp; Export Center
            </h2>
            <p className="text-xs text-slate-500">
              Download spreadsheets (CSV) or structured JSON backups of every part of your platform.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {EXPORT_ITEMS.map((item) => (
            <div
              key={item.dataset}
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#051B38]">{item.title}</p>
                <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {!item.jsonOnly && (
                  <Button
                    variant="teal"
                    size="sm"
                    onClick={() => onDownload(item.dataset, 'csv')}
                    className="rounded-lg h-8 px-3 text-xs"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    Download CSV
                  </Button>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onDownload(item.dataset, 'json')}
                  className="rounded-lg h-8 px-3 text-xs border-[#0A356B]/25 bg-white text-[#0A356B] hover:border-[#007F6B] hover:text-[#006958]"
                >
                  <FileJson className="h-3.5 w-3.5" />
                  Download JSON
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Portion 2: Media Upload & Asset Library */}
      <Card className="p-5 sm:p-6 bg-white rounded-2xl border-slate-200/80 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl hl-ai-icon-light text-[#007F6B]">
              <ImageIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#051B38]">
                Uploaded Media Library ({assets.length})
              </h2>
              <p className="text-xs text-slate-500">
                Upload new images by drag-and-drop, copy links, download originals, or remove old assets.
              </p>
            </div>
          </div>
        </div>

        <ImageDropzone
          value={recentUploadUrl}
          onChange={setRecentUploadUrl}
          onUploaded={() => {
            onNotify('ok', 'File uploaded to Media Library.');
            void onRefreshAssets();
          }}
          onError={(msg) => onNotify('err', msg)}
          label="Drop image here to add to Media Library"
          hint="Supports JPG, PNG, or WebP up to 5 MB"
        />

        {assets.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] p-8 text-center text-xs text-slate-500">
            No uploaded files yet. Drag and drop any image above to add it to your library.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {assets.map((asset) => (
              <div
                key={asset.filename}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] overflow-hidden flex flex-col"
              >
                <div className="h-32 bg-white border-b border-slate-200 flex items-center justify-center overflow-hidden p-2">
                  <img
                    src={asset.url}
                    alt={asset.filename}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div className="p-3 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#051B38] truncate">{asset.filename}</p>
                    <p className="text-[11px] text-slate-500">
                      {formatKb(asset.sizeBytes)} · {asset.uploadedAt.slice(0, 10)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void copyUrl(asset.url, asset.filename)}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-[#0A356B] hover:border-[#007F6B] hover:text-[#006958]"
                    >
                      {copiedFile === asset.filename ? (
                        <Check className="h-3 w-3 text-[#007F6B]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      Copy
                    </button>
                    <a
                      href={asset.downloadUrl}
                      download={asset.filename}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-[#0A356B] hover:border-[#007F6B] hover:text-[#006958]"
                      aria-label={`Download ${asset.filename}`}
                    >
                      <Download className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleDeleteAsset(asset.filename)}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${asset.filename}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
