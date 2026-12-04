import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database';
import { requireAdminAuth } from '../../middleware/adminAuth';
import { getRouteParam, sanitizePlainText, validateRouteParam } from '../../middleware/security';
import { roundCurrency } from '../../utils/commerceMath';

const router = Router();

const updatePricingSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  subtitle: z.string().trim().min(1).max(200).optional(),
  originalPrice: z.number().nonnegative().max(100000).optional(),
  salePrice: z.number().nonnegative().max(100000).optional(),
  badgeText: z.string().trim().max(40).optional(),
  ctaLabel: z.string().trim().max(60).optional(),
  isPopular: z.boolean().optional(),
  features: z.array(z.string().trim().min(1).max(200)).max(25).optional(),
});

function toPricingDto(plan: {
  id: string;
  slug: string;
  packCode: string;
  name: string;
  subtitle: string;
  billingType: string;
  originalPrice: number;
  salePrice: number;
  billingLabel: string;
  badgeText: string;
  currency: string;
  isPopular: boolean;
  ctaLabel: string;
  featuresJson: string;
  sortOrder: number;
}) {
  return {
    id: plan.id,
    slug: plan.slug,
    packCode: plan.packCode,
    name: plan.name,
    subtitle: plan.subtitle,
    billingType: plan.billingType,
    originalPrice: plan.originalPrice,
    salePrice: plan.salePrice,
    billingLabel: plan.billingLabel,
    badgeText: plan.badgeText,
    currency: plan.currency,
    isPopular: plan.isPopular,
    ctaLabel: plan.ctaLabel,
    features: JSON.parse(plan.featuresJson || '[]'),
    sortOrder: plan.sortOrder,
  };
}

router.get('/', async (_req, res, next) => {
  try {
    const plans = await prisma.pricingPlan.findMany({
      orderBy: { sortOrder: 'asc' },
    });
    res.json(plans.map(toPricingDto));
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/:id',
  requireAdminAuth,
  validateRouteParam('id'),
  async (req, res, next) => {
    try {
      const id = getRouteParam(req, 'id');
      const parsed = updatePricingSchema.parse(req.body);
      const updated = await prisma.pricingPlan.update({
        where: { id },
        data: {
          ...(parsed.name !== undefined ? { name: sanitizePlainText(parsed.name) } : {}),
          ...(parsed.subtitle !== undefined
            ? { subtitle: sanitizePlainText(parsed.subtitle) }
            : {}),
          ...(parsed.originalPrice !== undefined
            ? { originalPrice: roundCurrency(parsed.originalPrice) }
            : {}),
          ...(parsed.salePrice !== undefined
            ? { salePrice: roundCurrency(parsed.salePrice) }
            : {}),
          ...(parsed.badgeText !== undefined
            ? { badgeText: sanitizePlainText(parsed.badgeText) }
            : {}),
          ...(parsed.ctaLabel !== undefined
            ? { ctaLabel: sanitizePlainText(parsed.ctaLabel) }
            : {}),
          ...(parsed.isPopular !== undefined ? { isPopular: parsed.isPopular } : {}),
          ...(parsed.features !== undefined
            ? { featuresJson: JSON.stringify(parsed.features.map(sanitizePlainText)) }
            : {}),
        },
      });
      res.json(toPricingDto(updated));
    } catch (err) {
      next(err);
    }
  }
);

export const pricingRouter = router;
