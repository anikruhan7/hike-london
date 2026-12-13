import {
  Body,
  Controller,
  Get,
  Inject,
  NotFoundException,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { PrismaService } from '../../prisma/prisma.service';
import { AdminAuthGuard } from '../../common/guards/admin-auth.guard';
import { SafeParamPipe } from '../../common/pipes/safe-param.pipe';
import { isSafeMediaUrl, sanitizePlainText } from '../../middleware/security';

const safeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(isSafeMediaUrl, 'Invalid media URL protocol');

const updateIndustrySchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  tagline: z.string().trim().min(2).max(240).optional(),
  summary: z.string().trim().min(4).max(800).optional(),
  painPoints: z.array(z.string().trim().min(1).max(240)).max(10).optional(),
  capabilities: z.array(z.string().trim().min(1).max(240)).max(10).optional(),
  coverImageUrl: safeUrlSchema.nullable().optional(),
  youtubeUrl: safeUrlSchema.nullable().optional(),
});

function toIndustryDto(item: {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  iconName: string;
  coverImageUrl: string | null;
  youtubeUrl: string | null;
  painPointsJson: string;
  capabilitiesJson: string;
  sortOrder: number;
}) {
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    tagline: item.tagline,
    summary: item.summary,
    iconName: item.iconName,
    coverImageUrl: item.coverImageUrl,
    youtubeUrl: item.youtubeUrl,
    painPoints: JSON.parse(item.painPointsJson || '[]'),
    capabilities: JSON.parse(item.capabilitiesJson || '[]'),
    sortOrder: item.sortOrder,
  };
}

@Controller('api/v1/industries')
export class IndustriesController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Get()
  async list() {
    const items = await this.prisma.industry.findMany({
      orderBy: { sortOrder: 'asc' },
    });
    return items.map(toIndustryDto);
  }

  @Get(':slug')
  async getBySlug(@Param('slug', SafeParamPipe) slug: string) {
    const item = await this.prisma.industry.findUnique({ where: { slug } });
    if (!item) {
      throw new NotFoundException({ error: 'Industry not found' });
    }
    return toIndustryDto(item);
  }

  @Patch(':slug')
  @UseGuards(AdminAuthGuard)
  async update(
    @Param('slug', SafeParamPipe) slug: string,
    @Body() body: unknown
  ) {
    const parsed = updateIndustrySchema.parse(body);
    const updated = await this.prisma.industry.update({
      where: { slug },
      data: {
        ...(parsed.title !== undefined ? { title: sanitizePlainText(parsed.title) } : {}),
        ...(parsed.tagline !== undefined ? { tagline: sanitizePlainText(parsed.tagline) } : {}),
        ...(parsed.summary !== undefined ? { summary: sanitizePlainText(parsed.summary) } : {}),
        ...(parsed.painPoints !== undefined
          ? { painPointsJson: JSON.stringify(parsed.painPoints.map(sanitizePlainText)) }
          : {}),
        ...(parsed.capabilities !== undefined
          ? { capabilitiesJson: JSON.stringify(parsed.capabilities.map(sanitizePlainText)) }
          : {}),
        ...(parsed.coverImageUrl !== undefined
          ? { coverImageUrl: parsed.coverImageUrl || null }
          : {}),
        ...(parsed.youtubeUrl !== undefined ? { youtubeUrl: parsed.youtubeUrl || null } : {}),
      },
    });
    return toIndustryDto(updated);
  }
}
