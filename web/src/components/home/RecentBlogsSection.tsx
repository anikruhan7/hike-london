'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { BlogPostDTO } from '@shared/types';
import { apiClient } from '@/lib/api-client';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

function BlogCoverArt({ variant, coverImageUrl, title }: { variant: string; coverImageUrl?: string | null; title: string }) {
  if (coverImageUrl) {
    return (
      <div className="h-[205px] w-full overflow-hidden bg-slate-100 relative">
        <img
          src={coverImageUrl}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  if (variant === 'vs-ecommerce') {
    return (
      <div className="h-[205px] w-full grid grid-cols-2 relative overflow-hidden">
        <div className="bg-[#F6FAFB] flex flex-col items-center justify-center p-4">
          <span className="rounded-full bg-[#051B38] text-[#6CE8D2] px-3 py-1 text-xs font-bold">
            Hike London
          </span>
        </div>
        <div className="bg-[#00A88F] flex flex-col items-center justify-center p-4">
          <span className="rounded-full bg-white text-[#051B38] px-3 py-1 text-xs font-bold">
            E-commerce POS
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[205px] w-full hl-hero-gradient relative flex items-center justify-center overflow-hidden p-5">
      <div className="rounded-xl hl-glass-dark px-5 py-3 text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-[#6CE8D2]">Hike London Insights</p>
        <p className="text-sm font-semibold text-white mt-1">E-commerce &amp; Retail Playbook</p>
      </div>
    </div>
  );
}

export function RecentBlogsSection({
  posts: initialPosts,
  limit = 3,
}: {
  posts: BlogPostDTO[];
  limit?: number;
}) {
  const [posts, setPosts] = useState<BlogPostDTO[]>(initialPosts);

  useEffect(() => {
    if (initialPosts.length === 0) {
      apiClient
        .getBlogPosts()
        .then((data) => {
          if (data.length > 0) setPosts(data);
        })
        .catch(() => {
          // Graceful fallback
        });
    }
  }, [initialPosts.length]);

  const visiblePosts = limit > 0 ? posts.slice(0, limit) : posts;

  return (
    <section className="w-full bg-[#F6FAFB] py-20">
      <div className="em-container">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12">
          <div className="space-y-2">
            <h2 className="text-[30px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#051B38]">
              Recent blog posts
            </h2>
            <p className="text-sm text-[#475569]">
              Practical guides and insights on E-commerce, cloud POS, and retail growth.
            </p>
          </div>
          <Link
            href="/blog"
            className="text-sm font-semibold text-[#00A88F] hover:text-[#006E5E] hover:underline"
          >
            View all articles →
          </Link>
        </div>

        {visiblePosts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-2">
            <p className="text-slate-600 text-sm">
              New retail playbooks and E-commerce insights are coming soon.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {visiblePosts.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="group block h-full">
                <Card className="h-full overflow-hidden rounded-2xl border-[#D3DAE4] bg-white transition-all group-hover:-translate-y-1 group-hover:shadow-lg group-hover:border-[#00A88F]/50">
                  <BlogCoverArt
                    variant={post.coverVariant}
                    coverImageUrl={post.coverImageUrl}
                    title={post.title}
                  />
                  <div className="p-6 space-y-3.5">
                    <div className="flex flex-wrap gap-2">
                      {post.tags.map((tag) => (
                        <Badge key={tag} variant="default">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <h3 className="text-[18px] font-semibold leading-snug text-[#051B38] group-hover:text-[#00A88F] transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-sm text-[#475569] line-clamp-2">{post.excerpt}</p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
