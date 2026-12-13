import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { PrismaService } from '../../prisma/prisma.service';
import { AdminAuthGuard } from '../../common/guards/admin-auth.guard';
import { SafeParamPipe } from '../../common/pipes/safe-param.pipe';
import { isSafeMediaUrl, sanitizePlainText } from '../../middleware/security';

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

@Controller('api/v1/partners')
export class PartnersController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Get()
  async list(@Query('category') rawCategory?: string) {
    const rawCat = typeof rawCategory === 'string' ? rawCategory.trim() : undefined;
    const category = rawCat && rawCat.length <= 50 ? rawCat : undefined;
    return this.prisma.partner.findMany({
      where: category && category !== 'All' ? { category } : undefined,
      orderBy: [{ featured: 'desc' }, { name: 'asc' }],
    });
  }

  @Post()
  @UseGuards(AdminAuthGuard)
  async create(@Body() body: unknown) {
    const parsed = partnerSchema.parse(body);
    return this.prisma.partner.create({
      data: {
        name: sanitizePlainText(parsed.name),
        category: sanitizePlainText(parsed.category),
        description: sanitizePlainText(parsed.description),
        badgeText: sanitizePlainText(parsed.badgeText),
        logoUrl: parsed.logoUrl || null,
        featured: parsed.featured,
      },
    });
  }

  @Put(':id')
  @UseGuards(AdminAuthGuard)
  async update(@Param('id', SafeParamPipe) id: string, @Body() body: unknown) {
    const parsed = partnerSchema.parse(body);
    return this.prisma.partner.update({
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
  }

  @Delete(':id')
  @UseGuards(AdminAuthGuard)
  async remove(@Param('id', SafeParamPipe) id: string) {
    await this.prisma.partner.delete({ where: { id } });
    return { deleted: true, id };
  }
}
