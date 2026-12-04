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

const updateSolutionSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  tagline: z.string().trim().min(2).max(240).optional(),
  summary: z.string().trim().min(4).max(800).optional(),
  highlights: z.array(z.string().trim().min(1).max(240)).max(10).optional(),
  metrics: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        value: z.string().trim().min(1).max(40),
      })
    )
    .max(6)
    .optional(),
  youtubeUrl: safeUrlSchema.nullable().optional(),
  screenshots: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(120),
        caption: z.string().trim().max(300).default(''),
        imageUrl: safeUrlSchema.refine((v) => v.length > 0, 'Image URL required'),
      })
    )
    .max(12)
    .optional(),
});

function toSolutionDto(item: {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  iconName: string;
  youtubeUrl: string | null;
  screenshotsJson: string;
  highlightsJson: string;
  metricsJson: string;
  sortOrder: number;
}) {
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    tagline: item.tagline,
    summary: item.summary,
    iconName: item.iconName,
    youtubeUrl: item.youtubeUrl,
    screenshots: JSON.parse(item.screenshotsJson || '[]'),
    highlights: JSON.parse(item.highlightsJson || '[]'),
    metrics: JSON.parse(item.metricsJson || '[]'),
    sortOrder: item.sortOrder,
  };
}

router.get('/', async (_req, res, next) => {
  try {
    const items = await prisma.solution.findMany({
      orderBy: { sortOrder: 'asc' },
    });
    res.json(items.map(toSolutionDto));
  } catch (err) {
    next(err);
  }
});

router.get('/:slug', validateRouteParam('slug'), async (req, res, next) => {
  try {
    const slug = getRouteParam(req, 'slug');
    const item = await prisma.solution.findUnique({
      where: { slug },
    });
    if (!item) {
      res.status(404).json({ error: 'Solution not found' });
      return;
    }
    res.json(toSolutionDto(item));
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
      const parsed = updateSolutionSchema.parse(req.body);
      const cleanScreenshots = parsed.screenshots?.map((shot) => ({
        title: sanitizePlainText(shot.title),
        caption: sanitizePlainText(shot.caption),
        imageUrl: shot.imageUrl.trim(),
      }));

      const updated = await prisma.solution.update({
        where: { slug },
        data: {
          ...(parsed.title !== undefined ? { title: sanitizePlainText(parsed.title) } : {}),
          ...(parsed.tagline !== undefined ? { tagline: sanitizePlainText(parsed.tagline) } : {}),
          ...(parsed.summary !== undefined ? { summary: sanitizePlainText(parsed.summary) } : {}),
          ...(parsed.highlights !== undefined
            ? { highlightsJson: JSON.stringify(parsed.highlights.map(sanitizePlainText)) }
            : {}),
          ...(parsed.metrics !== undefined
            ? {
                metricsJson: JSON.stringify(
                  parsed.metrics.map((m) => ({
                    label: sanitizePlainText(m.label),
                    value: sanitizePlainText(m.value),
                  }))
                ),
              }
            : {}),
          ...(parsed.youtubeUrl !== undefined
            ? { youtubeUrl: parsed.youtubeUrl || null }
            : {}),
          ...(cleanScreenshots !== undefined
            ? { screenshotsJson: JSON.stringify(cleanScreenshots) }
            : {}),
        },
      });
      res.json(toSolutionDto(updated));
    } catch (err) {
      next(err);
    }
  }
);

export const solutionsRouter = router;
