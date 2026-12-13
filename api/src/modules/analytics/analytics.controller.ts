import {
  Body,
  Controller,
  Get,
  Inject,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { z } from 'zod';
import { PrismaService } from '../../prisma/prisma.service';
import { AdminAuthGuard } from '../../common/guards/admin-auth.guard';
import { createRateLimitGuard } from '../../common/guards/rate-limit.guard';
import { sanitizePlainText } from '../../middleware/security';
import { roundCurrency } from '../../utils/commerceMath';

const VisitRateLimitGuard = createRateLimitGuard({
  windowMs: 60 * 1000,
  maxRequests: 120,
});

const visitSchema = z.object({
  path: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .refine((v) => v.startsWith('/'), 'Path must start with /'),
  visitorId: z
    .string()
    .trim()
    .min(4)
    .max(80)
    .regex(/^[a-zA-Z0-9_-]+$/),
  deviceType: z.enum(['desktop', 'mobile', 'tablet']).default('desktop'),
  referrer: z.string().trim().max(140).optional().nullable(),
});

const PAGE_LABELS: Record<string, string> = {
  '/': 'Homepage',
  '/pricing': 'Pricing (60% OFF)',
  '/demo-ecommerce': 'E-commerce Demo',
  '/demo-pos': 'POS Demo',
  '/roi-calculator': 'ROI Calculator',
  '/blog': 'Blog & Insights',
  '/partners': 'Partners',
  '/contact': 'Contact & Demo',
  '/account': 'Member Account',
};

function labelForPath(path: string): string {
  if (PAGE_LABELS[path]) return PAGE_LABELS[path];
  if (path.startsWith('/solutions/')) {
    return `Solution · ${path.replace('/solutions/', '').replace(/-/g, ' ')}`;
  }
  if (path.startsWith('/industries/')) {
    return `Industry · ${path.replace('/industries/', '').replace(/-/g, ' ')}`;
  }
  if (path.startsWith('/blog/')) {
    return 'Blog Article';
  }
  return path;
}

function classifySource(referrer?: string | null): string {
  if (!referrer) return 'Direct';
  const r = referrer.toLowerCase();
  if (r.includes('google') || r.includes('bing') || r.includes('duckduckgo')) return 'Search';
  if (
    r.includes('facebook') ||
    r.includes('instagram') ||
    r.includes('linkedin') ||
    r.includes('twitter') ||
    r.includes('x.com') ||
    r.includes('youtube')
  ) {
    return 'Social & Video';
  }
  if (r.includes('localhost') || r.includes('127.0.0.1') || r.includes('trycloudflare')) {
    return 'Direct';
  }
  return 'Referral';
}

function formatDayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function formatDayLabel(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

@Controller('api/v1/analytics')
export class AnalyticsController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Post('visit')
  @UseGuards(VisitRateLimitGuard)
  async recordVisit(@Body() body: unknown, @Res() res: Response) {
    const parsed = visitSchema.parse(body);
    const cleanPath = parsed.path.split('?')[0].slice(0, 180);
    if (cleanPath.startsWith('/admin') || cleanPath.startsWith('/api')) {
      res.status(204).end();
      return;
    }

    let cleanRef: string | null = null;
    if (parsed.referrer) {
      try {
        const refUrl = new URL(parsed.referrer);
        cleanRef = sanitizePlainText(refUrl.hostname).slice(0, 100);
      } catch {
        cleanRef = sanitizePlainText(parsed.referrer).slice(0, 100);
      }
    }

    await this.prisma.pageVisit.create({
      data: {
        path: cleanPath,
        visitorId: parsed.visitorId,
        deviceType: parsed.deviceType,
        referrer: cleanRef,
      },
    });

    res.status(201).json({ recorded: true });
  }

  @Get('summary')
  @UseGuards(AdminAuthGuard)
  async summary(@Query('days') rawDaysParam?: string) {
    const rawDays = Number(rawDaysParam ?? 14);
    const rangeDays = Number.isFinite(rawDays)
      ? Math.min(90, Math.max(7, Math.round(rawDays)))
      : 14;

    const now = new Date();
    const startDate = new Date(now);
    startDate.setUTCHours(0, 0, 0, 0);
    startDate.setUTCDate(startDate.getUTCDate() - (rangeDays - 1));

    const todayKey = formatDayKey(now);

    const [visits, demoRequests, userCount, transactions] = await Promise.all([
      this.prisma.pageVisit.findMany({
        where: { createdAt: { gte: startDate } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.demoRequest.findMany({
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.adminUser.count(),
      this.prisma.posTransaction.findMany({
        select: { total: true },
      }),
    ]);

    const dayMap = new Map<
      string,
      { date: string; label: string; views: number; visitorsSet: Set<string>; demos: number }
    >();
    for (let i = 0; i < rangeDays; i++) {
      const d = new Date(startDate);
      d.setUTCDate(startDate.getUTCDate() + i);
      const key = formatDayKey(d);
      dayMap.set(key, {
        date: key,
        label: formatDayLabel(d),
        views: 0,
        visitorsSet: new Set<string>(),
        demos: 0,
      });
    }

    const uniqueVisitorsAll = new Set<string>();
    const pageCounts = new Map<string, number>();
    const deviceCounts: Record<'desktop' | 'mobile' | 'tablet', number> = {
      desktop: 0,
      mobile: 0,
      tablet: 0,
    };
    const sourceCounts = new Map<string, number>();
    let todayViews = 0;

    for (const v of visits) {
      const dayKey = formatDayKey(v.createdAt);
      uniqueVisitorsAll.add(v.visitorId);
      if (dayKey === todayKey) todayViews += 1;

      const bucket = dayMap.get(dayKey);
      if (bucket) {
        bucket.views += 1;
        bucket.visitorsSet.add(v.visitorId);
      }

      pageCounts.set(v.path, (pageCounts.get(v.path) ?? 0) + 1);

      if (v.deviceType === 'mobile') deviceCounts.mobile += 1;
      else if (v.deviceType === 'tablet') deviceCounts.tablet += 1;
      else deviceCounts.desktop += 1;

      const src = classifySource(v.referrer);
      sourceCounts.set(src, (sourceCounts.get(src) ?? 0) + 1);
    }

    for (const d of demoRequests) {
      const dayKey = formatDayKey(d.createdAt);
      const bucket = dayMap.get(dayKey);
      if (bucket) {
        bucket.demos += 1;
      }
    }

    const totalViews = visits.length;
    const totalUnique = uniqueVisitorsAll.size;
    const sandboxRevenue = roundCurrency(
      transactions.reduce((acc, t) => acc + (Number(t.total) || 0), 0)
    );
    const conversionRate =
      totalUnique > 0 ? Number(((demoRequests.length / totalUnique) * 100).toFixed(1)) : 0;

    const dailySeries = Array.from(dayMap.values()).map((b) => ({
      date: b.date,
      label: b.label,
      views: b.views,
      visitors: b.visitorsSet.size,
      demos: b.demos,
    }));

    const topPages = Array.from(pageCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([path, views]) => ({
        path,
        label: labelForPath(path),
        views,
        sharePercent: totalViews > 0 ? Number(((views / totalViews) * 100).toFixed(1)) : 0,
      }));

    const deviceBreakdown = (
      [
        { device: 'desktop' as const, label: 'Desktop', count: deviceCounts.desktop },
        { device: 'mobile' as const, label: 'Mobile', count: deviceCounts.mobile },
        { device: 'tablet' as const, label: 'Tablet', count: deviceCounts.tablet },
      ]
    ).map((item) => ({
      ...item,
      percent: totalViews > 0 ? Number(((item.count / totalViews) * 100).toFixed(1)) : 0,
    }));

    const trafficSources = Array.from(sourceCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([source, count]) => ({
        source,
        count,
        percent: totalViews > 0 ? Number(((count / totalViews) * 100).toFixed(1)) : 0,
      }));

    const recentVisits = visits.slice(0, 15).map((v) => ({
      id: v.id,
      path: v.path,
      deviceType: v.deviceType,
      referrer: v.referrer || 'Direct',
      createdAt: v.createdAt.toISOString(),
    }));

    return {
      rangeDays,
      totals: {
        pageViews: totalViews,
        uniqueVisitors: totalUnique,
        todayViews,
        demoRequests: demoRequests.length,
        registeredUsers: userCount,
        sandboxOrders: transactions.length,
        sandboxRevenue,
        conversionRate,
      },
      dailySeries,
      topPages,
      deviceBreakdown,
      trafficSources,
      recentVisits,
    };
  }
}
