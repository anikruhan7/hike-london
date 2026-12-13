import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  NotFoundException,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { PrismaService } from '../../prisma/prisma.service';
import { AdminAuthGuard } from '../../common/guards/admin-auth.guard';
import { SafeParamPipe } from '../../common/pipes/safe-param.pipe';
import { isSafeMediaUrl, sanitizePlainText } from '../../middleware/security';

const blogInputSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(180),
  slug: z.string().trim().max(100).optional(),
  excerpt: z.string().trim().min(5, 'Excerpt is required').max(500),
  content: z.string().trim().min(10, 'Content is required').max(40000),
  coverVariant: z.string().trim().max(40).optional().default('mobile-storefront'),
  coverImageUrl: z
    .string()
    .trim()
    .max(500)
    .refine(isSafeMediaUrl, 'Invalid cover image URL')
    .nullable()
    .optional(),
  authorName: z.string().trim().min(2).max(80).default('Hike London Team'),
  authorRole: z.string().trim().max(80).optional().default('Retail & eCommerce Specialist'),
  readTimeMin: z.number().int().min(1).max(60).optional().default(5),
  tags: z.array(z.string().trim().min(1).max(40)).max(8).optional().default(['eCommerce']),
});

function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, 80);
}

function toBlogDto(post: {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverVariant: string;
  coverImageUrl: string | null;
  authorName: string;
  authorRole: string;
  readTimeMin: number;
  publishedAt: Date;
  tags: { label: string }[];
}) {
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    content: post.content,
    coverVariant: post.coverVariant,
    coverImageUrl: post.coverImageUrl,
    tags: post.tags.map((t) => t.label),
    authorName: post.authorName,
    authorRole: post.authorRole,
    readTimeMin: post.readTimeMin,
    publishedAt: post.publishedAt.toISOString(),
  };
}

@Controller('api/v1/blog')
export class BlogController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Get()
  async list() {
    const posts = await this.prisma.blogPost.findMany({
      include: { tags: true },
      orderBy: { publishedAt: 'desc' },
    });
    return posts.map(toBlogDto);
  }

  @Get(':slug')
  async getBySlug(@Param('slug', SafeParamPipe) slug: string) {
    const post = await this.prisma.blogPost.findUnique({
      where: { slug },
      include: { tags: true },
    });
    if (!post) {
      throw new NotFoundException({ error: 'Blog post not found' });
    }
    return toBlogDto(post);
  }

  @Post()
  @UseGuards(AdminAuthGuard)
  async create(@Body() body: unknown) {
    const parsed = blogInputSchema.parse(body);
    let baseSlug = parsed.slug ? slugify(parsed.slug) : slugify(parsed.title);
    if (!baseSlug) baseSlug = `post-${Date.now()}`;

    const existing = await this.prisma.blogPost.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const created = await this.prisma.blogPost.create({
      data: {
        slug: finalSlug,
        title: sanitizePlainText(parsed.title),
        excerpt: sanitizePlainText(parsed.excerpt),
        content: sanitizePlainText(parsed.content),
        coverVariant: parsed.coverVariant,
        coverImageUrl: parsed.coverImageUrl || null,
        authorName: sanitizePlainText(parsed.authorName),
        authorRole: sanitizePlainText(parsed.authorRole),
        readTimeMin: parsed.readTimeMin,
        tags: {
          create: parsed.tags.map((label) => ({ label: sanitizePlainText(label) })),
        },
      },
      include: { tags: true },
    });
    return toBlogDto(created);
  }

  @Put(':id')
  @UseGuards(AdminAuthGuard)
  async update(@Param('id', SafeParamPipe) id: string, @Body() body: unknown) {
    const parsed = blogInputSchema.parse(body);
    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.blogTag.deleteMany({ where: { postId: id } });
      return tx.blogPost.update({
        where: { id },
        data: {
          title: sanitizePlainText(parsed.title),
          ...(parsed.slug ? { slug: slugify(parsed.slug) } : {}),
          excerpt: sanitizePlainText(parsed.excerpt),
          content: sanitizePlainText(parsed.content),
          coverVariant: parsed.coverVariant,
          coverImageUrl: parsed.coverImageUrl || null,
          authorName: sanitizePlainText(parsed.authorName),
          authorRole: sanitizePlainText(parsed.authorRole),
          readTimeMin: parsed.readTimeMin,
          tags: {
            create: parsed.tags.map((label) => ({ label: sanitizePlainText(label) })),
          },
        },
        include: { tags: true },
      });
    });
    return toBlogDto(updated);
  }

  @Delete(':id')
  @UseGuards(AdminAuthGuard)
  async remove(@Param('id', SafeParamPipe) id: string) {
    await this.prisma.blogPost.delete({ where: { id } });
    return { deleted: true, id };
  }
}
