import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { Badge } from '@/components/ui/badge';
import { CtaBanner } from '@/components/home/CtaBanner';

export const dynamic = 'force-dynamic';

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let post;
  try {
    post = await apiClient.getBlogPostBySlug(slug);
  } catch {
    notFound();
  }

  const blocks = post.content.split('\n\n');

  return (
    <>
      <section className="w-full hl-hero-gradient text-white py-14">
        <div className="mx-auto max-w-[820px] px-6 space-y-5">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm text-[#6CE8D2] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to all articles
          </Link>
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Badge key={tag} variant="dark">
                {tag}
              </Badge>
            ))}
          </div>
          <h1 className="text-[32px] sm:text-[42px] font-semibold leading-tight tracking-[-0.02em]">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300">
            <span>
              By <strong className="text-white">{post.authorName}</strong> · {post.authorRole}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-4 w-4 text-[#6CE8D2]" />
              {post.readTimeMin} min read
            </span>
          </div>
        </div>
      </section>

      <article className="w-full bg-white py-14">
        <div className="mx-auto max-w-[820px] px-6 space-y-6 text-[16.5px] leading-[1.8] text-[#334155]">
          {post.coverImageUrl && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm mb-4">
              <img
                src={post.coverImageUrl}
                alt={post.title}
                className="w-full max-h-[420px] object-cover"
              />
            </div>
          )}
          <p className="text-lg font-medium text-[#051B38] leading-relaxed border-l-4 border-[#00A88F] pl-5">
            {post.excerpt}
          </p>
          {blocks.map((block, index) => {
            if (block.startsWith('### ')) {
              return (
                <h2
                  key={index}
                  className="text-2xl font-semibold text-[#09152B] pt-4 tracking-tight"
                >
                  {block.replace('### ', '')}
                </h2>
              );
            }
            return <p key={index}>{block}</p>;
          })}
        </div>
      </article>

      <CtaBanner />
    </>
  );
}
