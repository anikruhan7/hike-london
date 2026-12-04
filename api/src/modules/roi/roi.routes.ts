import { Router } from 'express';
import { z } from 'zod';
import { calculateRetailRoi } from '../../utils/commerceMath';

const router = Router();

const roiSchema = z.object({
  storeCount: z.number().int().min(1).max(200),
  monthlyOrders: z.number().int().min(50).max(500000),
  staffHoursWeekly: z.number().min(1).max(200),
  averageOrderValue: z.number().min(5).max(50000),
});

router.post('/calculate', (req, res, next) => {
  try {
    const parsed = roiSchema.parse(req.body);
    const result = calculateRetailRoi(parsed);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export const roiRouter = router;
