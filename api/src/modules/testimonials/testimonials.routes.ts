import { Router } from 'express';
import { prisma } from '../../config/database';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const testimonials = await prisma.testimonial.findMany({
      orderBy: [{ featured: 'desc' }, { companyName: 'asc' }],
    });
    res.json(testimonials);
  } catch (err) {
    next(err);
  }
});

export const testimonialsRouter = router;
