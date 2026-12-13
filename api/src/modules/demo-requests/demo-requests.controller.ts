import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { PrismaService } from '../../prisma/prisma.service';
import { AdminAuthGuard } from '../../common/guards/admin-auth.guard';
import { createRateLimitGuard } from '../../common/guards/rate-limit.guard';
import { SafeParamPipe } from '../../common/pipes/safe-param.pipe';
import { sanitizePlainText } from '../../middleware/security';

const DemoSubmitRateLimitGuard = createRateLimitGuard({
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

@Controller('api/v1/demo-requests')
export class DemoRequestsController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Get()
  @UseGuards(AdminAuthGuard)
  async list() {
    return this.prisma.demoRequest.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  @Post()
  @UseGuards(DemoSubmitRateLimitGuard)
  async create(@Body() body: unknown) {
    const parsed = createDemoSchema.parse(body);
    return this.prisma.demoRequest.create({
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
  }

  @Patch(':id')
  @UseGuards(AdminAuthGuard)
  async updateStatus(@Param('id', SafeParamPipe) id: string, @Body() body: unknown) {
    const parsed = updateStatusSchema.parse(body);
    return this.prisma.demoRequest.update({
      where: { id },
      data: { status: parsed.status },
    });
  }

  @Delete(':id')
  @UseGuards(AdminAuthGuard)
  async remove(@Param('id', SafeParamPipe) id: string) {
    await this.prisma.demoRequest.delete({ where: { id } });
    return { deleted: true, id };
  }
}
