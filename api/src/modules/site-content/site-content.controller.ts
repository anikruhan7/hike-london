import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { PrismaService } from '../../prisma/prisma.service';
import { AdminAuthGuard } from '../../common/guards/admin-auth.guard';
import { sanitizePlainText } from '../../middleware/security';
import {
  DEFAULT_SITE_CONTENT,
  SITE_CONTENT_KEYS,
  type SiteContentKey,
} from './siteContent.defaults';
import { SiteContentService } from './site-content.service';

const cleanStr = (max = 500) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => sanitizePlainText(v));

const sectionSchemas: Record<SiteContentKey, z.ZodTypeAny> = {
  hero: z.object({
    badgeText: cleanStr(120),
    headlineBefore: cleanStr(100),
    headlineHighlight: cleanStr(60),
    headlineAfter: cleanStr(120),
    subtitle: cleanStr(400),
    primaryCtaLabel: cleanStr(60),
    secondaryCtaLabel: cleanStr(60),
    salesMetric: cleanStr(40),
    conversionMetric: cleanStr(80),
    ordersMetric: cleanStr(40),
    clickCollectMetric: cleanStr(40),
  }),
  logoStrip: z.object({
    heading: cleanStr(140),
  }),
  valueProps: z
    .array(
      z.object({
        title: cleanStr(120),
        description: cleanStr(350),
      })
    )
    .min(1)
    .max(6),
  featureEcommerce: z.object({
    badgeText: cleanStr(80),
    heading: cleanStr(140),
    description: cleanStr(500),
    bullets: z.array(cleanStr(220)).min(1).max(8),
    ctaLabel: cleanStr(80),
    promoCodeLabel: cleanStr(80),
    launchOfferLabel: cleanStr(80),
  }),
  featureInventory: z.object({
    heading: cleanStr(140),
    description: cleanStr(500),
    bullets: z.array(cleanStr(220)).min(1).max(8),
    ctaLabel: cleanStr(80),
  }),
  statsStrip: z
    .array(
      z.object({
        target: z.number().min(0).max(1000000),
        decimals: z.number().int().min(0).max(2),
        suffix: cleanStr(20),
        label: cleanStr(100),
      })
    )
    .min(1)
    .max(6),
  featurePos: z.object({
    heading: cleanStr(140),
    description: cleanStr(500),
    bullets: z.array(cleanStr(220)).min(1).max(8),
    ctaLabel: cleanStr(80),
  }),
  ctaBanner: z.object({
    badgeText: cleanStr(100),
    heading: cleanStr(140),
    description: cleanStr(400),
    buttonLabel: cleanStr(60),
  }),
  contactFooter: z.object({
    tagline: cleanStr(360),
    phone: cleanStr(50),
    email: cleanStr(120),
    address: cleanStr(160),
    hours: cleanStr(160),
    facebookUrl: z
      .string()
      .trim()
      .max(300)
      .refine((v) => v === '' || /^https?:\/\//i.test(v), 'Invalid Facebook URL')
      .optional()
      .default('https://www.facebook.com/hikelondonlimited'),
    copyrightText: cleanStr(200),
  }),
  featuredVideo: z.object({
    title: cleanStr(140),
    subtitle: cleanStr(320),
    youtubeUrl: z
      .string()
      .trim()
      .max(500)
      .refine(
        (v) => v === '' || /^https?:\/\//i.test(v) || /^[a-zA-Z0-9_-]{11}$/.test(v),
        'Invalid YouTube URL'
      ),
  }),
};

@Controller('api/v1/site-content')
export class SiteContentController {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(SiteContentService) private readonly siteContentService: SiteContentService
  ) {}

  @Get()
  async getAll() {
    return this.siteContentService.getMergedSiteContent();
  }

  @Put(':key')
  @UseGuards(AdminAuthGuard)
  async updateOne(@Param('key') rawKey: string, @Body() body: unknown) {
    const key = rawKey as SiteContentKey;
    if (!SITE_CONTENT_KEYS.includes(key)) {
      throw new BadRequestException({ error: 'Unknown content section key.' });
    }

    const parsed = sectionSchemas[key].parse(body);
    await this.prisma.siteContent.upsert({
      where: { key },
      update: { valueJson: JSON.stringify(parsed) },
      create: { key, valueJson: JSON.stringify(parsed) },
    });

    const content = await this.siteContentService.getMergedSiteContent();
    return { updatedKey: key, content };
  }

  @Put()
  @UseGuards(AdminAuthGuard)
  async updateMany(@Body() body: Record<string, unknown>) {
    if (!body || typeof body !== 'object') {
      throw new BadRequestException({ error: 'Invalid site content payload.' });
    }

    const updates: { key: SiteContentKey; valueJson: string }[] = [];
    for (const key of SITE_CONTENT_KEYS) {
      if (body[key] !== undefined) {
        const parsed = sectionSchemas[key].parse(body[key]);
        updates.push({ key, valueJson: JSON.stringify(parsed) });
      }
    }

    if (updates.length === 0) {
      throw new BadRequestException({ error: 'No valid sections provided to update.' });
    }

    await this.prisma.$transaction(
      updates.map((u) =>
        this.prisma.siteContent.upsert({
          where: { key: u.key },
          update: { valueJson: u.valueJson },
          create: { key: u.key, valueJson: u.valueJson },
        })
      )
    );

    const content = await this.siteContentService.getMergedSiteContent();
    return { updatedCount: updates.length, content };
  }

  @Post('reset')
  @HttpCode(200)
  @UseGuards(AdminAuthGuard)
  async reset() {
    await this.prisma.$transaction(
      SITE_CONTENT_KEYS.map((key) =>
        this.prisma.siteContent.upsert({
          where: { key },
          update: { valueJson: JSON.stringify(DEFAULT_SITE_CONTENT[key]) },
          create: { key, valueJson: JSON.stringify(DEFAULT_SITE_CONTENT[key]) },
        })
      )
    );
    return { reset: true, content: DEFAULT_SITE_CONTENT };
  }
}
