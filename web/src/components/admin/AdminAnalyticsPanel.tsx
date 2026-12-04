'use client';

import React, { useMemo, useState } from 'react';
import {
  Activity,
  Calendar,
  Download,
  Eye,
  Globe,
  Monitor,
  ShoppingBag,
  Smartphone,
  Tablet,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { AnalyticsSummaryDTO } from '@shared/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface AdminAnalyticsPanelProps {
  analytics: AnalyticsSummaryDTO | null;
  rangeDays: number;
  onChangeRange: (days: number) => void;
  onDownload: (dataset: 'visitors' | 'demos' | 'users' | 'orders', format: 'csv' | 'json') => void;
}

export function AdminAnalyticsPanel({
  analytics,
  rangeDays,
  onChangeRange,
  onDownload,
}: AdminAnalyticsPanelProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const series = analytics?.dailySeries ?? [];
  const totals = analytics?.totals;

  // Compute crisp responsive SVG coordinates for Views (Navy) + Unique Visitors (Emerald)
  const chart = useMemo(() => {
    const W = 680;
    const H = 220;
    const padL = 38;
    const padR = 18;
    const padT = 18;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxVal = Math.max(
      10,
      ...series.map((d) => Math.max(d.views, d.visitors))
    );
    const roundedMax = Math.ceil(maxVal / 5) * 5;
    const count = Math.max(1, series.length);

    const points = series.map((d, i) => {
      const x = count === 1 ? padL + plotW / 2 : padL + (i / (count - 1)) * plotW;
      const yViews = padT + plotH - (d.views / roundedMax) * plotH;
      const yVisitors = padT + plotH - (d.visitors / roundedMax) * plotH;
      return { ...d, x, yViews, yVisitors };
    });

    const viewsLine = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.yViews.toFixed(1)}`).join(' ');
    const viewsArea =
      points.length > 0
        ? `${viewsLine} L ${points[points.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
        : '';
    const visitorsLine = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.yVisitors.toFixed(1)}`)
      .join(' ');

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
      val: Math.round(roundedMax * ratio),
      y: padT + plotH - ratio * plotH,
    }));

    return { W, H, padL, padR, padT, padB, plotH, points, viewsLine, viewsArea, visitorsLine, yTicks };
  }, [series]);

  // Donut segments for Desktop / Mobile / Tablet
  const donut = useMemo(() => {
    const slices = analytics?.deviceBreakdown ?? [];
    const total = slices.reduce((s, x) => s + x.count, 0) || 1;
    const R = 52;
    const C = 2 * Math.PI * R;
    const colors: Record<string, string> = {
      desktop: '#0A356B',
      mobile: '#007F6B',
      tablet: '#64748B',
    };
    let accOffset = 0;
    const segments = slices.map((slice) => {
      const len = (slice.count / total) * C;
      const seg = {
        ...slice,
        color: colors[slice.device] || '#94A3B8',
        dashArray: `${len.toFixed(2)} ${(C - len).toFixed(2)}`,
        dashOffset: (-accOffset).toFixed(2),
      };
      accOffset += len;
      return seg;
    });
    return { R, C, total: slices.reduce((s, x) => s + x.count, 0), segments };
  }, [analytics?.deviceBreakdown]);

  const activePoint = hoveredIdx !== null ? chart.points[hoveredIdx] : chart.points[chart.points.length - 1];

  return (
    <div className="space-y-6">
      {/* Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
          {[7, 14, 30].map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => onChangeRange(days)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                rangeDays === days
                  ? 'bg-[#0A356B] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-[#0A356B]'
              }`}
            >
              Last {days} Days
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onDownload('visitors', 'csv')}
            className="rounded-xl border-[#0A356B]/25 bg-white text-[#0A356B] hover:border-[#007F6B] hover:text-[#006958]"
          >
            <Download className="h-3.5 w-3.5" />
            Export Visitors CSV
          </Button>
          <Button
            variant="teal"
            size="sm"
            onClick={() => onDownload('demos', 'csv')}
            className="rounded-xl"
          >
            <Download className="h-3.5 w-3.5" />
            Export Leads CSV
          </Button>
        </div>
      </div>

      {/* 6 Executive KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {[
          {
            label: 'Page Views',
            val: totals?.pageViews ?? 0,
            sub: `${totals?.todayViews ?? 0} today`,
            icon: Eye,
          },
          {
            label: 'Unique Visitors',
            val: totals?.uniqueVisitors ?? 0,
            sub: `Last ${rangeDays} days`,
            icon: Activity,
          },
          {
            label: 'Demo Bookings',
            val: totals?.demoRequests ?? 0,
            sub: `${totals?.conversionRate ?? 0}% conv.`,
            icon: Calendar,
          },
          {
            label: 'Registered Users',
            val: totals?.registeredUsers ?? 0,
            sub: 'Active accounts',
            icon: Users,
          },
          {
            label: 'Sandbox Orders',
            val: totals?.sandboxOrders ?? 0,
            sub: 'E-com + POS',
            icon: ShoppingBag,
          },
          {
            label: 'Sandbox Volume',
            val: `£${(totals?.sandboxRevenue ?? 0).toFixed(2)}`,
            sub: 'Simulated sales',
            icon: TrendingUp,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="p-4 bg-white rounded-2xl border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                  {kpi.label}
                </p>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg hl-ai-icon-light text-[#007F6B] shrink-0">
                  <Icon className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="text-2xl font-bold text-[#051B38] tabular-nums">{kpi.val}</p>
              <p className="text-[11px] font-medium text-[#006958]">{kpi.sub}</p>
            </Card>
          );
        })}
      </div>

      {/* Primary Charts Grid: Traffic Area/Line Chart + Device Donut */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-8 p-5 sm:p-6 bg-white rounded-2xl border-slate-200/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#051B38]">
                Visitors &amp; Page Views Trend
              </h2>
              <p className="text-xs text-slate-500">
                Live website traffic recorded over the last {rangeDays} days
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 text-[#0A356B]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0A356B]" />
                Page Views
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#007F6B]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#007F6B]" />
                Unique Visitors
              </span>
            </div>
          </div>

          {activePoint && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 px-3.5 py-2 text-xs">
              <span className="font-semibold text-[#051B38]">{activePoint.label}</span>
              <span className="text-slate-500">·</span>
              <span className="text-[#0A356B] font-semibold tabular-nums">
                {activePoint.views} views
              </span>
              <span className="text-[#007F6B] font-semibold tabular-nums">
                {activePoint.visitors} unique visitors
              </span>
              {activePoint.demos > 0 && (
                <Badge variant="teal">{activePoint.demos} demo lead(s)</Badge>
              )}
            </div>
          )}

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chart.W} ${chart.H}`}
              className="w-full min-w-[460px] h-auto select-none"
              role="img"
              aria-label="Daily page views and unique visitors chart"
            >
              <defs>
                <linearGradient id="hlViewsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0A356B" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#0A356B" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines & Y Labels */}
              {chart.yTicks.map((tick) => (
                <g key={tick.val}>
                  <line
                    x1={chart.padL}
                    x2={chart.W - chart.padR}
                    y1={tick.y}
                    y2={tick.y}
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={chart.padL - 8}
                    y={tick.y + 3.5}
                    textAnchor="end"
                    fontSize="10"
                    fill="#64748B"
                  >
                    {tick.val}
                  </text>
                </g>
              ))}

              {/* Area + Lines */}
              {chart.viewsArea && <path d={chart.viewsArea} fill="url(#hlViewsGrad)" />}
              {chart.viewsLine && (
                <path
                  d={chart.viewsLine}
                  fill="none"
                  stroke="#0A356B"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}
              {chart.visitorsLine && (
                <path
                  d={chart.visitorsLine}
                  fill="none"
                  stroke="#007F6B"
                  strokeWidth="2.2"
                  strokeDasharray="5 3"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}

              {/* Interactive Data Nodes & X Axis Labels */}
              {chart.points.map((pt, idx) => {
                const showLabel =
                  chart.points.length <= 14
                    ? (idx % 2 === 0 && idx < chart.points.length - 2) ||
                      idx === chart.points.length - 1
                    : (idx % 5 === 0 && idx < chart.points.length - 3) ||
                      idx === chart.points.length - 1;
                const isHovered = hoveredIdx === idx;
                return (
                  <g
                    key={pt.date}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer"
                  >
                    {isHovered && (
                      <line
                        x1={pt.x}
                        x2={pt.x}
                        y1={chart.padT}
                        y2={chart.H - chart.padB}
                        stroke="#007F6B"
                        strokeOpacity="0.4"
                        strokeDasharray="2 2"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.yViews}
                      r={isHovered ? 5 : 3}
                      fill="#0A356B"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.yVisitors}
                      r={isHovered ? 4.5 : 2.5}
                      fill="#007F6B"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <rect
                      x={pt.x - 12}
                      y={chart.padT}
                      width={24}
                      height={chart.plotH}
                      fill="transparent"
                    />
                    {showLabel && (
                      <text
                        x={pt.x}
                        y={chart.H - 10}
                        textAnchor="middle"
                        fontSize="10"
                        fill="#64748B"
                      >
                        {pt.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </Card>

        {/* Device Breakdown Donut Chart */}
        <Card className="xl:col-span-4 p-5 sm:p-6 bg-white rounded-2xl border-slate-200/80 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#051B38]">Device Breakdown</h2>
            <p className="text-xs text-slate-500">Share of visits by screen type</p>
          </div>

          <div className="flex items-center justify-center py-2">
            <svg viewBox="0 0 140 140" className="h-40 w-40">
              <circle cx="70" cy="70" r={donut.R} fill="none" stroke="#F1F5F9" strokeWidth="18" />
              {donut.segments.map((seg) => (
                <circle
                  key={seg.device}
                  cx="70"
                  cy="70"
                  r={donut.R}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="18"
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                  transform="rotate(-90 70 70)"
                />
              ))}
              <text
                x="70"
                y="67"
                textAnchor="middle"
                fontSize="20"
                fontWeight="700"
                fill="#051B38"
              >
                {donut.total}
              </text>
              <text x="70" y="83" textAnchor="middle" fontSize="10" fill="#64748B">
                Total Visits
              </text>
            </svg>
          </div>

          <div className="space-y-2">
            {donut.segments.map((seg) => {
              const Icon =
                seg.device === 'mobile' ? Smartphone : seg.device === 'tablet' ? Tablet : Monitor;
              return (
                <div
                  key={seg.device}
                  className="flex items-center justify-between rounded-xl bg-[#F8FAFC] border border-slate-200/80 px-3 py-2 text-xs"
                >
                  <span className="inline-flex items-center gap-2 font-medium text-[#051B38]">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
                    <Icon className="h-3.5 w-3.5 text-slate-500" />
                    {seg.label}
                  </span>
                  <span className="font-semibold text-[#051B38] tabular-nums">
                    {seg.count} <span className="text-slate-400 font-normal">({seg.percent}%)</span>
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Bottom Charts Grid: Top Pages Bar Chart + Traffic Sources + Recent Visits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-6 p-5 sm:p-6 bg-white rounded-2xl border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#051B38]">Top Visited Pages</h2>
              <p className="text-xs text-slate-500">Most popular routes across your storefront</p>
            </div>
            <Globe className="h-4 w-4 text-[#007F6B]" />
          </div>

          <div className="space-y-3">
            {(analytics?.topPages ?? []).map((page) => (
              <div key={page.path} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#051B38] truncate">
                    {page.label}{' '}
                    <span className="text-slate-400 font-normal">({page.path})</span>
                  </span>
                  <span className="font-semibold text-[#0A356B] tabular-nums shrink-0">
                    {page.views} ({page.sharePercent}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0A356B] to-[#007F6B]"
                    style={{ width: `${Math.max(4, Math.min(100, page.sharePercent * 2.4))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5 sm:p-6 bg-white rounded-2xl border-slate-200/80 space-y-5">
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-[#051B38]">Traffic Sources</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {(analytics?.trafficSources ?? []).map((src) => (
                <div
                  key={src.source}
                  className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] px-3.5 py-2.5"
                >
                  <p className="text-[11px] font-semibold text-slate-500">{src.source}</p>
                  <p className="text-lg font-bold text-[#051B38] tabular-nums mt-0.5">
                    {src.percent}%{' '}
                    <span className="text-xs font-normal text-slate-400">({src.count})</span>
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <h3 className="text-sm font-semibold text-[#051B38]">Live Recent Visits</h3>
            <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
              {(analytics?.recentVisits ?? []).slice(0, 8).map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-[#F8FAFC] px-3 py-1.5 text-xs"
                >
                  <span className="font-medium text-[#051B38] truncate">{v.path}</span>
                  <div className="flex items-center gap-2 shrink-0 text-[11px] text-slate-500">
                    <span className="capitalize">{v.deviceType}</span>
                    <span>·</span>
                    <span className="truncate max-w-[90px]">{v.referrer}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
