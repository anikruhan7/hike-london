import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database';
import { requireAdminAuth } from '../../middleware/adminAuth';
import {
  createRateLimiter,
  getRouteParam,
  sanitizePlainText,
  validateRouteParam,
} from '../../middleware/security';

const router = Router();

const demoSubmitLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 25,
  message: 'Too many demo submissions. Please wait a few minutes before retrying.',
});

const createDemoSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(100),
  workEmail: z.string().trim().email('Please enter a valid work email').max(120),
  companyName: z.string().trim().min(2, 'Please enter your business name').max(120),
  phone: z.string().trim().max(40).optional().default(''),
  preferredDate: z
    .string()
    .trim()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, 'Preferred date must be YYYY-MM-DD')
    .optional()
    .default(''),
  preferredTime: z.string().trim().max(60).optional().default(''),
  storeCount: z.string().trim().min(1).max(40).default('1-2 stores'),
  interest: z.string().trim().min(1).max(120).default('Only eCommerce'),
  notes: z.string().trim().max(2000).optional().default(''),
  source: z.string().trim().max(40).optional().default('website'),
});

const updateStatusSchema = z.object({
  status: z.enum(['NEW', 'SCHEDULED', 'COMPLETED', 'CANCELLED']),
});

// Protected: customer contact PII is only visible to authenticated Admins
router.get('/', requireAdminAuth, async (_req, res, next) => {
  try {
    const requests = await prisma.demoRequest.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json(requests);
  } catch (err) {
    next(err);
  }
});

router.post('/', demoSubmitLimiter, async (req, res, next) => {
  try {
    const parsed = createDemoSchema.parse(req.body);
    const created = await prisma.demoRequest.create({
      data: {
        fullName: sanitizePlainText(parsed.fullName),
        workEmail: parsed.workEmail.toLowerCase(),
        companyName: sanitizePlainText(parsed.companyName),
        phone: parsed.phone ? sanitizePlainText(parsed.phone) : null,
        preferredDate: parsed.preferredDate || null,
        preferredTime: parsed.preferredTime ? sanitizePlainText(parsed.preferredTime) : null,
        storeCount: sanitizePlainText(parsed.storeCount),
        interest: sanitizePlainText(parsed.interest),
        notes: parsed.notes ? sanitizePlainText(parsed.notes) : null,
        source: sanitizePlainText(parsed.source),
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
    const parsed = updateStatusSchema.parse(req.body);
    const updated = await prisma.demoRequest.update({
      where: { id },
      data: { status: parsed.status },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAdminAuth, validateRouteParam('id'), async (req, res, next) => {
  try {
    const id = getRouteParam(req, 'id');
    await prisma.demoRequest.delete({ where: { id } });
    res.json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
});

export const demoRequestsRouter = router;
