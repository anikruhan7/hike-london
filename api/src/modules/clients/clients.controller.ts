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
import { SafeParamPipe } from '../../common/pipes/safe-param.pipe';
import { isSafeMediaUrl, sanitizePlainText } from '../../middleware/security';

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

@Controller('api/v1/clients')
export class ClientsController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Get()
  async list() {
    return this.prisma.clientLogo.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  @Post()
  @UseGuards(AdminAuthGuard)
  async create(@Body() body: unknown) {
    const parsed = clientLogoSchema.parse(body);
    return this.prisma.clientLogo.create({
      data: {
        name: sanitizePlainText(parsed.name),
        logoUrl: parsed.logoUrl,
        websiteUrl: parsed.websiteUrl || null,
        sortOrder: parsed.sortOrder,
      },
    });
  }

  @Patch(':id')
  @UseGuards(AdminAuthGuard)
  async update(@Param('id', SafeParamPipe) id: string, @Body() body: unknown) {
    const parsed = clientLogoSchema.partial().parse(body);
    return this.prisma.clientLogo.update({
      where: { id },
      data: {
        ...(parsed.name !== undefined ? { name: sanitizePlainText(parsed.name) } : {}),
        ...(parsed.logoUrl !== undefined ? { logoUrl: parsed.logoUrl } : {}),
        ...(parsed.websiteUrl !== undefined ? { websiteUrl: parsed.websiteUrl || null } : {}),
        ...(parsed.sortOrder !== undefined ? { sortOrder: parsed.sortOrder } : {}),
      },
    });
  }

  @Delete(':id')
  @UseGuards(AdminAuthGuard)
  async remove(@Param('id', SafeParamPipe) id: string) {
    await this.prisma.clientLogo.delete({ where: { id } });
    return { deleted: true, id };
  }
}
