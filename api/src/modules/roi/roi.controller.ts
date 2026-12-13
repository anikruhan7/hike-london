import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { z } from 'zod';
import { calculateRetailRoi } from '../../utils/commerceMath';

const roiSchema = z.object({
  storeCount: z.number().int().min(1).max(200),
  monthlyOrders: z.number().int().min(50).max(500000),
  staffHoursWeekly: z.number().min(1).max(200),
  averageOrderValue: z.number().min(5).max(50000),
});

@Controller('api/v1/roi')
export class RoiController {
  @Post('calculate')
  @HttpCode(200)
  calculate(@Body() body: unknown) {
    const parsed = roiSchema.parse(body);
    return calculateRetailRoi({
      storeCount: parsed.storeCount,
      monthlyOrders: parsed.monthlyOrders,
      staffHoursWeekly: parsed.staffHoursWeekly,
      averageOrderValue: parsed.averageOrderValue,
    });
  }
}
