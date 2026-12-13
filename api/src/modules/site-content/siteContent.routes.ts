import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database';
import { requireAdminAuth } from '../../middleware/adminAuth';
import { getRouteParam, sanitizePlainText } from '../../middleware/security';
import {
  DEFAULT_SITE_CONTENT,
  SITE_CONTENT_KEYS,
  type SiteContentKey,
} from './siteContent.defaults';

const router = Router();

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
      .refine((v) => v === '' || /^https?:\/\//i.test(v) || /^[a-zA-Z0-9_-]{11}$/.test(v), 'Invalid YouTube URL'),
  }),
};

export async function getMergedSiteContent() {
  const rows = await prisma.siteContent.findMany();
  const merged: Record<string, unknown> = structuredClone(DEFAULT_SITE_CONTENT);
  for (const row of rows) {
    if (SITE_CONTENT_KEYS.includes(row.key as SiteContentKey)) {
      try {
        const parsed = JSON.parse(row.valueJson);
        const defVal = merged[row.key];
        if (
          parsed &&
          typeof parsed === 'object' &&
          !Array.isArray(parsed) &&
          defVal &&
          typeof defVal === 'object' &&
          !Array.isArray(defVal)
        ) {
          merged[row.key] = { ...defVal, ...parsed };
        } else {
          merged[row.key] = parsed;
        }
      } catch {
        // Keep clean default on malformed JSON
      }
    }
  }
  return merged as typeof DEFAULT_SITE_CONTENT;
}

router.get('/', async (_req, res, next) => {
  try {
    const content = await getMergedSiteContent();
    res.json(content);
  } catch (err) {
    next(err);
  }
});

router.put('/:key', requireAdminAuth, async (req, res, next) => {
  try {
    const key = getRouteParam(req, 'key') as SiteContentKey;
    if (!SITE_CONTENT_KEYS.includes(key)) {
      res.status(400).json({ error: 'Unknown content section key.' });
      return;
    }

    const parsed = sectionSchemas[key].parse(req.body);
    await prisma.siteContent.upsert({
      where: { key },
      update: { valueJson: JSON.stringify(parsed) },
      create: { key, valueJson: JSON.stringify(parsed) },
    });

    const content = await getMergedSiteContent();
    res.json({ updatedKey: key, content });
  } catch (err) {
    next(err);
  }
});

router.put('/', requireAdminAuth, async (req, res, next) => {
  try {
    const body = req.body as Record<string, unknown>;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid site content payload.' });
      return;
    }

    const updates: { key: SiteContentKey; valueJson: string }[] = [];
    for (const key of SITE_CONTENT_KEYS) {
      if (body[key] !== undefined) {
        const parsed = sectionSchemas[key].parse(body[key]);
        updates.push({ key, valueJson: JSON.stringify(parsed) });
      }
    }

    if (updates.length === 0) {
      res.status(400).json({ error: 'No valid sections provided to update.' });
      return;
    }

    await prisma.$transaction(
      updates.map((u) =>
        prisma.siteContent.upsert({
          where: { key: u.key },
          update: { valueJson: u.valueJson },
          create: { key: u.key, valueJson: u.valueJson },
        })
      )
    );

    const content = await getMergedSiteContent();
    res.json({ updatedCount: updates.length, content });
  } catch (err) {
    next(err);
  }
});

router.post('/reset', requireAdminAuth, async (_req, res, next) => {
  try {
    await prisma.$transaction(
      SITE_CONTENT_KEYS.map((key) =>
        prisma.siteContent.upsert({
          where: { key },
          update: { valueJson: JSON.stringify(DEFAULT_SITE_CONTENT[key]) },
          create: { key, valueJson: JSON.stringify(DEFAULT_SITE_CONTENT[key]) },
        })
      )
    );
    res.json({ reset: true, content: DEFAULT_SITE_CONTENT });
  } catch (err) {
    next(err);
  }
});

export const siteContentRouter = router;
