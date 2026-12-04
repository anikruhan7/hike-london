import React from 'react';
import { apiClient } from '@/lib/api-client';
import { DEFAULT_SITE_CONTENT } from '@/lib/site-content-defaults';
import { HeroSection } from '@/components/home/HeroSection';
import { LogoStrip } from '@/components/home/LogoStrip';
import { ValuePropCards } from '@/components/home/ValuePropCards';
import { FeatureEcommerce } from '@/components/home/FeatureEcommerce';
import { FeatureInventory } from '@/components/home/FeatureInventory';
import { StatsStrip } from '@/components/home/StatsStrip';
import { FeaturePos } from '@/components/home/FeaturePos';
import { HomeVideoSection } from '@/components/home/HomeVideoSection';
import { CtaBanner } from '@/components/home/CtaBanner';
import { RecentBlogsSection } from '@/components/home/RecentBlogsSection';
import type { BlogPostDTO, ClientLogoDTO, SiteContentMap } from '@shared/types';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let clients: ClientLogoDTO[] = [];
  let posts: BlogPostDTO[] = [];
  let siteContent: SiteContentMap = DEFAULT_SITE_CONTENT;

  try {
    [clients, posts, siteContent] = await Promise.all([
      apiClient.getClientLogos(),
      apiClient.getBlogPosts(),
      apiClient.getSiteContent(),
    ]);
  } catch {
    // Graceful client-side fallback handled inside components
  }

  return (
    <>
      <HeroSection initialHero={siteContent.hero} />
      <LogoStrip initialClients={clients} initialHeading={siteContent.logoStrip.heading} />
      <ValuePropCards initialItems={siteContent.valueProps} />
      {/* E-commerce prominently highlighted as the lead showcase */}
      <FeatureEcommerce initialContent={siteContent.featureEcommerce} />
      <FeatureInventory initialContent={siteContent.featureInventory} />
      <StatsStrip initialStats={siteContent.statsStrip} />
      <FeaturePos initialContent={siteContent.featurePos} />
      <HomeVideoSection initialVideo={siteContent.featuredVideo} />
      <CtaBanner initialContent={siteContent.ctaBanner} />
      <RecentBlogsSection posts={posts} />
    </>
  );
}
