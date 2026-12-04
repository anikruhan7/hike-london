import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database';
import { requireAdminAuth } from '../../middleware/adminAuth';
import {
  getRouteParam,
  isSafeMediaUrl,
  sanitizePlainText,
  validateRouteParam,
} from '../../middleware/security';

const router = Router();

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

router.get('/', async (_req, res, next) => {
  try {
    const posts = await prisma.blogPost.findMany({
      include: { tags: true },
      orderBy: { publishedAt: 'desc' },
    });
    res.json(posts.map(toBlogDto));
  } catch (err) {
    next(err);
  }
});

router.get('/:slug', validateRouteParam('slug'), async (req, res, next) => {
  try {
    const slug = getRouteParam(req, 'slug');
    const post = await prisma.blogPost.findUnique({
      where: { slug },
      include: { tags: true },
    });
    if (!post) {
      res.status(404).json({ error: 'Blog post not found' });
      return;
    }
    res.json(toBlogDto(post));
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAdminAuth, async (req, res, next) => {
  try {
    const parsed = blogInputSchema.parse(req.body);
    let baseSlug = parsed.slug ? slugify(parsed.slug) : slugify(parsed.title);
    if (!baseSlug) baseSlug = `post-${Date.now()}`;

    const existing = await prisma.blogPost.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const created = await prisma.blogPost.create({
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
    res.status(201).json(toBlogDto(created));
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireAdminAuth, validateRouteParam('id'), async (req, res, next) => {
  try {
    const id = getRouteParam(req, 'id');
    const parsed = blogInputSchema.parse(req.body);
    const updated = await prisma.$transaction(async (tx) => {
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
    res.json(toBlogDto(updated));
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAdminAuth, validateRouteParam('id'), async (req, res, next) => {
  try {
    const id = getRouteParam(req, 'id');
    await prisma.blogPost.delete({ where: { id } });
    res.json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
});

export const blogRouter = router;
