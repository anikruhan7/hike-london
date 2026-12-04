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

const partnerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  category: z.string().trim().min(2).max(50).default('Technology'),
  description: z.string().trim().min(5).max(500),
  badgeText: z.string().trim().min(2).max(40).default('Official Partner'),
  logoUrl: z
    .string()
    .trim()
    .max(500)
    .refine(isSafeMediaUrl, 'Invalid logo URL')
    .nullable()
    .optional(),
  featured: z.boolean().optional().default(false),
});

router.get('/', async (req, res, next) => {
  try {
    const rawCat = typeof req.query.category === 'string' ? req.query.category.trim() : undefined;
    const category = rawCat && rawCat.length <= 50 ? rawCat : undefined;
    const partners = await prisma.partner.findMany({
      where: category && category !== 'All' ? { category } : undefined,
      orderBy: [{ featured: 'desc' }, { name: 'asc' }],
    });
    res.json(partners);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAdminAuth, async (req, res, next) => {
  try {
    const parsed = partnerSchema.parse(req.body);
    const created = await prisma.partner.create({
      data: {
        name: sanitizePlainText(parsed.name),
        category: sanitizePlainText(parsed.category),
        description: sanitizePlainText(parsed.description),
        badgeText: sanitizePlainText(parsed.badgeText),
        logoUrl: parsed.logoUrl || null,
        featured: parsed.featured,
      },
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireAdminAuth, validateRouteParam('id'), async (req, res, next) => {
  try {
    const id = getRouteParam(req, 'id');
    const parsed = partnerSchema.parse(req.body);
    const updated = await prisma.partner.update({
      where: { id },
      data: {
        name: sanitizePlainText(parsed.name),
        category: sanitizePlainText(parsed.category),
        description: sanitizePlainText(parsed.description),
        badgeText: sanitizePlainText(parsed.badgeText),
        logoUrl: parsed.logoUrl || null,
        featured: parsed.featured,
      },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAdminAuth, validateRouteParam('id'), async (req, res, next) => {
  try {
    const id = getRouteParam(req, 'id');
    await prisma.partner.delete({ where: { id } });
    res.json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
});

export const partnersRouter = router;
