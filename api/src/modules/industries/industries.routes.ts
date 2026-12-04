import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database';
import { requireAdminAuth } from '../../middleware/adminAuth';
import {
  getRouteParam,
  isSafeMediaUrl,
  sanitizePlainText,
  validateRouteParam,
} from '../../middleware/security';

const router = Router();

const safeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(isSafeMediaUrl, 'Invalid media URL protocol');

const updateIndustrySchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  tagline: z.string().trim().min(2).max(240).optional(),
  summary: z.string().trim().min(4).max(800).optional(),
  painPoints: z.array(z.string().trim().min(1).max(240)).max(10).optional(),
  capabilities: z.array(z.string().trim().min(1).max(240)).max(10).optional(),
  coverImageUrl: safeUrlSchema.nullable().optional(),
  youtubeUrl: safeUrlSchema.nullable().optional(),
});

function toIndustryDto(item: {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  iconName: string;
  coverImageUrl: string | null;
  youtubeUrl: string | null;
  painPointsJson: string;
  capabilitiesJson: string;
  sortOrder: number;
}) {
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    tagline: item.tagline,
    summary: item.summary,
    iconName: item.iconName,
    coverImageUrl: item.coverImageUrl,
    youtubeUrl: item.youtubeUrl,
    painPoints: JSON.parse(item.painPointsJson || '[]'),
    capabilities: JSON.parse(item.capabilitiesJson || '[]'),
    sortOrder: item.sortOrder,
  };
}

router.get('/', async (_req, res, next) => {
  try {
    const items = await prisma.industry.findMany({
      orderBy: { sortOrder: 'asc' },
    });
    res.json(items.map(toIndustryDto));
  } catch (err) {
    next(err);
  }
});

router.get('/:slug', validateRouteParam('slug'), async (req, res, next) => {
  try {
    const slug = getRouteParam(req, 'slug');
    const item = await prisma.industry.findUnique({
      where: { slug },
    });
    if (!item) {
      res.status(404).json({ error: 'Industry not found' });
      return;
    }
    res.json(toIndustryDto(item));
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/:slug',
  requireAdminAuth,
  validateRouteParam('slug'),
  async (req, res, next) => {
    try {
      const slug = getRouteParam(req, 'slug');
      const parsed = updateIndustrySchema.parse(req.body);
      const updated = await prisma.industry.update({
        where: { slug },
        data: {
          ...(parsed.title !== undefined ? { title: sanitizePlainText(parsed.title) } : {}),
          ...(parsed.tagline !== undefined ? { tagline: sanitizePlainText(parsed.tagline) } : {}),
          ...(parsed.summary !== undefined ? { summary: sanitizePlainText(parsed.summary) } : {}),
          ...(parsed.painPoints !== undefined
            ? { painPointsJson: JSON.stringify(parsed.painPoints.map(sanitizePlainText)) }
            : {}),
          ...(parsed.capabilities !== undefined
            ? { capabilitiesJson: JSON.stringify(parsed.capabilities.map(sanitizePlainText)) }
            : {}),
          ...(parsed.coverImageUrl !== undefined
            ? { coverImageUrl: parsed.coverImageUrl || null }
            : {}),
          ...(parsed.youtubeUrl !== undefined
            ? { youtubeUrl: parsed.youtubeUrl || null }
            : {}),
        },
      });
      res.json(toIndustryDto(updated));
    } catch (err) {
      next(err);
    }
  }
);

export const industriesRouter = router;
