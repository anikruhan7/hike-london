import React from 'react';
import { apiClient } from '@/lib/api-client';
import { RecentBlogsSection } from '@/components/home/RecentBlogsSection';
import { CtaBanner } from '@/components/home/CtaBanner';
import { Badge } from '@/components/ui/badge';
import type { BlogPostDTO } from '@shared/types';

export const dynamic = 'force-dynamic';

export default async function BlogIndexPage() {
  let posts: BlogPostDTO[] = [];
  try {
    posts = await apiClient.getBlogPosts();
  } catch {
    posts = [];
  }

  return (
    <>
      <section className="w-full hl-hero-gradient text-white py-16">
        <div className="em-container max-w-[780px] text-center space-y-4">
          <Badge variant="dark" className="mx-auto">
            Hike London Insights
          </Badge>
          <h1 className="text-[32px] sm:text-[44px] font-semibold tracking-[-0.02em]">
            E-commerce &amp; retail playbooks
          </h1>
          <p className="text-[15.5px] sm:text-[16px] text-[#CBD8E6]">
            Practical advice on launching high-converting E-commerce websites, live inventory sync,
            and scaling modern retail brands.
          </p>
        </div>
      </section>
      <RecentBlogsSection posts={posts} limit={0} />
      <CtaBanner />
    </>
  );
}
