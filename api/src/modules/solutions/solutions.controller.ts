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

const updateSolutionSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  tagline: z.string().trim().min(2).max(240).optional(),
  summary: z.string().trim().min(4).max(800).optional(),
  highlights: z.array(z.string().trim().min(1).max(240)).max(10).optional(),
  metrics: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        value: z.string().trim().min(1).max(40),
      })
    )
    .max(6)
    .optional(),
  youtubeUrl: safeUrlSchema.nullable().optional(),
  screenshots: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(120),
        caption: z.string().trim().max(300).default(''),
        imageUrl: safeUrlSchema.refine((v) => v.length > 0, 'Image URL required'),
      })
    )
    .max(12)
    .optional(),
});

function toSolutionDto(item: {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  iconName: string;
  youtubeUrl: string | null;
  screenshotsJson: string;
  highlightsJson: string;
  metricsJson: string;
  sortOrder: number;
}) {
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    tagline: item.tagline,
    summary: item.summary,
    iconName: item.iconName,
    youtubeUrl: item.youtubeUrl,
    screenshots: JSON.parse(item.screenshotsJson || '[]'),
    highlights: JSON.parse(item.highlightsJson || '[]'),
    metrics: JSON.parse(item.metricsJson || '[]'),
    sortOrder: item.sortOrder,
  };
}

@Controller('api/v1/solutions')
export class SolutionsController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Get()
  async list() {
    const items = await this.prisma.solution.findMany({
      orderBy: { sortOrder: 'asc' },
    });
    return items.map(toSolutionDto);
  }

  @Get(':slug')
  async getBySlug(@Param('slug', SafeParamPipe) slug: string) {
    const item = await this.prisma.solution.findUnique({ where: { slug } });
    if (!item) {
      throw new NotFoundException({ error: 'Solution not found' });
    }
    return toSolutionDto(item);
  }

  @Patch(':slug')
  @UseGuards(AdminAuthGuard)
  async update(
    @Param('slug', SafeParamPipe) slug: string,
    @Body() body: unknown
  ) {
    const parsed = updateSolutionSchema.parse(body);
    const cleanScreenshots = parsed.screenshots?.map((shot) => ({
      title: sanitizePlainText(shot.title),
      caption: sanitizePlainText(shot.caption),
      imageUrl: shot.imageUrl.trim(),
    }));

    const updated = await this.prisma.solution.update({
      where: { slug },
      data: {
        ...(parsed.title !== undefined ? { title: sanitizePlainText(parsed.title) } : {}),
        ...(parsed.tagline !== undefined ? { tagline: sanitizePlainText(parsed.tagline) } : {}),
        ...(parsed.summary !== undefined ? { summary: sanitizePlainText(parsed.summary) } : {}),
        ...(parsed.highlights !== undefined
          ? { highlightsJson: JSON.stringify(parsed.highlights.map(sanitizePlainText)) }
          : {}),
        ...(parsed.metrics !== undefined
          ? {
              metricsJson: JSON.stringify(
                parsed.metrics.map((m) => ({
                  label: sanitizePlainText(m.label),
                  value: sanitizePlainText(m.value),
                }))
              ),
            }
          : {}),
        ...(parsed.youtubeUrl !== undefined ? { youtubeUrl: parsed.youtubeUrl || null } : {}),
        ...(cleanScreenshots !== undefined
          ? { screenshotsJson: JSON.stringify(cleanScreenshots) }
          : {}),
      },
    });
    return toSolutionDto(updated);
  }
}
