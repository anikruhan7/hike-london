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

const clientLogoSchema = z.object({
  name: z.string().trim().min(2).max(100),
  logoUrl: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine(isSafeMediaUrl, 'Invalid logo URL'),
  websiteUrl: z
    .string()
    .trim()
    .max(300)
    .refine(isSafeMediaUrl, 'Invalid website URL')
    .nullable()
    .optional(),
  sortOrder: z.number().int().min(0).max(999).optional().default(10),
});

router.get('/', async (_req, res, next) => {
  try {
    const logos = await prisma.clientLogo.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    res.json(logos);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAdminAuth, async (req, res, next) => {
  try {
    const parsed = clientLogoSchema.parse(req.body);
    const created = await prisma.clientLogo.create({
      data: {
        name: sanitizePlainText(parsed.name),
        logoUrl: parsed.logoUrl,
        websiteUrl: parsed.websiteUrl || null,
        sortOrder: parsed.sortOrder,
      },
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', requireAdminAuth, validateRouteParam('id'), async (req, res, next) => {
  try {
    const id = getRouteParam(req, 'id');
    const parsed = clientLogoSchema.partial().parse(req.body);
    const updated = await prisma.clientLogo.update({
      where: { id },
      data: {
        ...(parsed.name !== undefined ? { name: sanitizePlainText(parsed.name) } : {}),
        ...(parsed.logoUrl !== undefined ? { logoUrl: parsed.logoUrl } : {}),
        ...(parsed.websiteUrl !== undefined ? { websiteUrl: parsed.websiteUrl || null } : {}),
        ...(parsed.sortOrder !== undefined ? { sortOrder: parsed.sortOrder } : {}),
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
    await prisma.clientLogo.delete({ where: { id } });
    res.json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
});

export const clientsRouter = router;
