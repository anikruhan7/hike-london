import {
  Controller,
  Get,
  Inject,
  NotFoundException,
  Param,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { PrismaService } from '../../prisma/prisma.service';
import { AdminAuthGuard } from '../../common/guards/admin-auth.guard';
import { SiteContentService } from '../site-content/site-content.service';

function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsv(headers: string[], rows: Record<string, unknown>[]): string {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const dataLines = rows.map((row) =>
    headers.map((key) => escapeCsvCell(row[key])).join(',')
  );
  return [headerLine, ...dataLines].join('\r\n');
}

@Controller('api/v1/exports')
@UseGuards(AdminAuthGuard)
export class ExportsController {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(SiteContentService) private readonly siteContentService: SiteContentService
  ) {}

  @Get(':dataset')
  async exportDataset(
    @Param('dataset') rawDataset: string,
    @Query('format') rawFormat: string | undefined,
    @Res() res: Response
  ) {
    const dataset = (rawDataset || '').toLowerCase();
    const format = String(rawFormat || 'csv').toLowerCase() === 'json' ? 'json' : 'csv';
    const stamp = new Date().toISOString().slice(0, 10);

    if (dataset === 'site-content') {
      const [siteContent, solutions, industries, clients, partners, pricing] = await Promise.all([
        this.siteContentService.getMergedSiteContent(),
        this.prisma.solution.findMany({ orderBy: { sortOrder: 'asc' } }),
        this.prisma.industry.findMany({ orderBy: { sortOrder: 'asc' } }),
        this.prisma.clientLogo.findMany({ orderBy: { sortOrder: 'asc' } }),
        this.prisma.partner.findMany(),
        this.prisma.pricingPlan.findMany({ orderBy: { sortOrder: 'asc' } }),
      ]);
      const payload = {
        exportedAt: new Date().toISOString(),
        siteContent,
        solutions,
        industries,
        clients,
        partners,
        pricing,
      };
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="hike-london-site-backup-${stamp}.json"`
      );
      res.send(JSON.stringify(payload, null, 2));
      return;
    }

    let headers: string[] = [];
    let rows: Record<string, unknown>[] = [];

    if (dataset === 'demos') {
      const list = await this.prisma.demoRequest.findMany({ orderBy: { createdAt: 'desc' } });
      headers = [
        'id',
        'fullName',
        'workEmail',
        'companyName',
        'phone',
        'preferredDate',
        'preferredTime',
        'storeCount',
        'interest',
        'status',
        'notes',
        'createdAt',
      ];
      rows = list.map((d) => ({
        id: d.id,
        fullName: d.fullName,
        workEmail: d.workEmail,
        companyName: d.companyName,
        phone: d.phone || '',
        preferredDate: d.preferredDate || '',
        preferredTime: d.preferredTime || '',
        storeCount: d.storeCount,
        interest: d.interest,
        status: d.status,
        notes: d.notes || '',
        createdAt: d.createdAt.toISOString(),
      }));
    } else if (dataset === 'users') {
      const list = await this.prisma.adminUser.findMany({
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          companyName: true,
          phone: true,
          createdAt: true,
        },
      });
      headers = ['id', 'fullName', 'email', 'role', 'companyName', 'phone', 'createdAt'];
      rows = list.map((u) => ({
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        role: u.role,
        companyName: u.companyName || '',
        phone: u.phone || '',
        createdAt: u.createdAt.toISOString(),
      }));
    } else if (dataset === 'visitors') {
      const list = await this.prisma.pageVisit.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5000,
      });
      headers = ['id', 'path', 'visitorId', 'deviceType', 'referrer', 'createdAt'];
      rows = list.map((v) => ({
        id: v.id,
        path: v.path,
        visitorId: v.visitorId,
        deviceType: v.deviceType,
        referrer: v.referrer || 'Direct',
        createdAt: v.createdAt.toISOString(),
      }));
    } else if (dataset === 'blogs') {
      const list = await this.prisma.blogPost.findMany({
        orderBy: { publishedAt: 'desc' },
        include: { tags: true },
      });
      headers = [
        'id',
        'slug',
        'title',
        'excerpt',
        'authorName',
        'authorRole',
        'readTimeMin',
        'tags',
        'coverImageUrl',
        'publishedAt',
      ];
      rows = list.map((b) => ({
        id: b.id,
        slug: b.slug,
        title: b.title,
        excerpt: b.excerpt,
        authorName: b.authorName,
        authorRole: b.authorRole,
        readTimeMin: b.readTimeMin,
        tags: b.tags.map((t) => t.label).join('; '),
        coverImageUrl: b.coverImageUrl || '',
        publishedAt: b.publishedAt.toISOString(),
      }));
    } else if (dataset === 'pricing') {
      const list = await this.prisma.pricingPlan.findMany({ orderBy: { sortOrder: 'asc' } });
      headers = [
        'packCode',
        'name',
        'subtitle',
        'billingType',
        'currency',
        'originalPrice',
        'salePrice',
        'billingLabel',
        'badgeText',
        'isPopular',
        'ctaLabel',
      ];
      rows = list.map((p) => ({
        packCode: p.packCode,
        name: p.name,
        subtitle: p.subtitle,
        billingType: p.billingType,
        currency: p.currency,
        originalPrice: p.originalPrice,
        salePrice: p.salePrice,
        billingLabel: p.billingLabel,
        badgeText: p.badgeText,
        isPopular: p.isPopular,
        ctaLabel: p.ctaLabel,
      }));
    } else if (dataset === 'orders') {
      const list = await this.prisma.posTransaction.findMany({
        orderBy: { createdAt: 'desc' },
        include: { items: true, store: true },
      });
      headers = [
        'receiptNo',
        'store',
        'itemsCount',
        'subtotal',
        'discount',
        'total',
        'pointsEarned',
        'paymentMethod',
        'createdAt',
      ];
      rows = list.map((o) => ({
        receiptNo: o.receiptNo,
        store: o.store.name,
        itemsCount: o.items.reduce((sum, i) => sum + i.quantity, 0),
        subtotal: o.subtotal,
        discount: o.discount,
        total: o.total,
        pointsEarned: o.pointsEarned,
        paymentMethod: o.paymentMethod,
        createdAt: o.createdAt.toISOString(),
      }));
    } else {
      throw new NotFoundException({ error: 'Unknown export dataset.' });
    }

    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="hike-london-${dataset}-${stamp}.json"`
      );
      res.send(
        JSON.stringify({ exportedAt: new Date().toISOString(), count: rows.length, rows }, null, 2)
      );
      return;
    }

    const csv = toCsv(headers, rows);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="hike-london-${dataset}-${stamp}.csv"`
    );
    res.send('\uFEFF' + csv);
  }
}
