import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Quote,
  Sparkles,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { getIndustryRichDetail } from '@/lib/industry-details';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookDemoTriggerButton } from '@/components/modals/BookDemoTriggerButton';
import { YouTubePlayerCard } from '@/components/shared/YouTubePlayerCard';
import { LogoStrip } from '@/components/home/LogoStrip';
import { RecentBlogsSection } from '@/components/home/RecentBlogsSection';
import type { BlogPostDTO, ClientLogoDTO } from '@shared/types';

export const dynamic = 'force-dynamic';

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let industry;
  let allIndustries = [];
  let clients: ClientLogoDTO[] = [];
  let posts: BlogPostDTO[] = [];

  try {
    [industry, allIndustries, clients, posts] = await Promise.all([
      apiClient.getIndustryBySlug(slug),
      apiClient.getIndustries(),
      apiClient.getClientLogos().catch(() => []),
      apiClient.getBlogPosts().catch(() => []),
    ]);
  } catch {
    notFound();
  }

  const detail = getIndustryRichDetail(industry.slug, industry.title);

  return (
    <>
      {/* 1. Hero Section (Saledock-style split layout, clean single demo CTA — zero Sandbox button) */}
      <section className="relative w-full bg-[#051B38] text-white py-14 sm:py-18 lg:py-22 overflow-hidden">
        {industry.coverImageUrl && (
          <>
            <img
              src={industry.coverImageUrl}
              alt={`${industry.title} retail environment`}
              className="absolute inset-0 h-full w-full object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#051B38] via-[#051B38]/92 to-[#0A356B]/75" />
          </>
        )}

        <div className="relative z-10 em-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <Badge variant="dark">Hike London Sector · {industry.title}</Badge>
            <h1 className="text-[32px] sm:text-[42px] lg:text-[48px] font-semibold tracking-[-0.02em] leading-tight">
              {detail.heroTitle}
            </h1>
            <p className="text-lg sm:text-xl text-[#6CE8D2]">{industry.tagline}</p>
            <p className="text-[15.5px] sm:text-[16px] text-[#CBD8E6] leading-relaxed max-w-2xl">
              {industry.summary}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <BookDemoTriggerButton
                interest={`${industry.title} Demo`}
                label="Book a personalised demo"
              />
              <Link
                href="/pricing"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 text-sm font-medium text-white hover:bg-white/15 transition-colors"
              >
                Explore 60% OFF Pricing
                <ArrowRight className="h-4 w-4 text-[#6CE8D2]" />
              </Link>
            </div>
          </div>

          {/* Crisp Framed Industry Cover Photo */}
          {industry.coverImageUrl && (
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-[#0A2549]">
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={industry.coverImageUrl}
                    alt={`${industry.title} retail showcase`}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
                <div className="px-5 py-3.5 flex items-center justify-between text-xs text-slate-200 bg-[#051B38]/95">
                  <span className="font-semibold text-[#6CE8D2]">{industry.title}</span>
                  <span>Unified E-commerce · Cloud POS · AI</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. Integrated Trusted Client Logo Strip */}
      {clients.length > 0 && (
        <LogoStrip
          initialClients={clients}
          initialHeading="Trusted by Leading E-commerce & Enterprise Clients"
        />
      )}

      {/* 3. Value Proposition Intro + 3-Column Benefit Cards */}
      <section className="w-full bg-white py-14 sm:py-16 border-b border-slate-100">
        <div className="em-container space-y-10">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <Badge variant="teal">{industry.title} Retail Lifecycle</Badge>
            <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.02em] text-[#051B38] leading-tight">
              {detail.introHeading}
            </h2>
            <p className="text-[15.5px] sm:text-[16px] text-[#475569] leading-relaxed">
              {detail.introSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {detail.benefitCards.map((card) => (
              <Card
                key={card.title}
                className="p-6 sm:p-7 rounded-2xl border border-slate-200/90 bg-white shadow-xs hover:border-[#00A88F]/50 hover:shadow-md transition-all space-y-2.5"
              >
                <h3 className="text-lg font-semibold text-[#051B38]">{card.title}</h3>
                <p className="text-sm text-[#475569] leading-relaxed">{card.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Alternating Feature Blocks 1 & 2 */}
      <section className="w-full bg-[#F8FAFC] py-14 sm:py-16 lg:py-20">
        <div className="em-container space-y-16 lg:space-y-22">
          {detail.blocks.slice(0, 2).map((block, idx) => {
            const imageFirst = idx % 2 === 0;
            return (
              <div
                key={block.heading}
                className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12"
              >
                <div
                  className={`lg:col-span-6 ${
                    imageFirst ? 'order-1' : 'order-1 lg:order-2'
                  }`}
                >
                  <div className="rounded-3xl bg-white p-3.5 sm:p-4 border border-slate-200/90 shadow-md overflow-hidden">
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl">
                      <img
                        src={block.imageUrl}
                        alt={block.imageAlt}
                        className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                      />
                    </div>
                  </div>
                </div>

                <div
                  className={`lg:col-span-6 space-y-5 ${
                    imageFirst ? 'order-2' : 'order-2 lg:order-1'
                  }`}
                >
                  <Badge variant="teal">{block.eyebrow}</Badge>
                  <h2 className="text-[26px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#051B38] leading-tight">
                    {block.heading}
                  </h2>
                  <p className="text-[15.5px] leading-[1.68] text-[#334155]">{block.body}</p>
                  <ul className="space-y-3 pt-1">
                    {block.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-3 text-[14.5px] sm:text-[15px] text-[#1E293B]"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#00A88F] text-white">
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-1">
                    <Link
                      href={block.linkHref}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#007F6B] hover:text-[#051B38] hover:underline"
                    >
                      {block.linkLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Mid-Page Customer Success Quote Card */}
      <section className="w-full bg-white py-12 sm:py-14">
        <div className="em-container max-w-4xl">
          <div className="rounded-3xl border border-[#00A88F]/25 bg-gradient-to-br from-[#F0FAF8] via-white to-[#F4F8FD] p-8 sm:p-11 text-center shadow-sm space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0A2549] px-4 py-1 text-[11px] font-bold uppercase tracking-widest text-[#6CE8D2]">
              <Quote className="h-3.5 w-3.5" />
              {detail.testimonial.brandLabel}
            </span>
            <blockquote className="text-lg sm:text-2xl font-medium text-[#051B38] leading-relaxed">
              &ldquo;{detail.testimonial.quote}&rdquo;
            </blockquote>
            <div className="pt-1">
              <p className="text-sm font-bold text-[#051B38]">{detail.testimonial.author}</p>
              <p className="text-xs text-[#475569] mt-0.5">{detail.testimonial.role}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Alternating Feature Blocks 3, 4 & 5 (Customer Experience, Bespoke E-commerce, Cloud POS) */}
      <section className="w-full bg-white py-10 sm:py-14 lg:py-18">
        <div className="em-container space-y-16 lg:space-y-22">
          {detail.blocks.slice(2).map((block, idx) => {
            const imageFirst = idx % 2 === 0;
            return (
              <div
                key={block.heading}
                className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12"
              >
                <div
                  className={`lg:col-span-6 ${
                    imageFirst ? 'order-1' : 'order-1 lg:order-2'
                  }`}
                >
                  <div className="rounded-3xl bg-[#F8FAFC] p-3.5 sm:p-4 border border-slate-200/90 shadow-md overflow-hidden">
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl">
                      <img
                        src={block.imageUrl}
                        alt={block.imageAlt}
                        className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                      />
                    </div>
                  </div>
                </div>

                <div
                  className={`lg:col-span-6 space-y-5 ${
                    imageFirst ? 'order-2' : 'order-2 lg:order-1'
                  }`}
                >
                  <Badge variant="teal">{block.eyebrow}</Badge>
                  <h2 className="text-[26px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#051B38] leading-tight">
                    {block.heading}
                  </h2>
                  <p className="text-[15.5px] leading-[1.68] text-[#334155]">{block.body}</p>
                  <ul className="space-y-3 pt-1">
                    {block.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-3 text-[14.5px] sm:text-[15px] text-[#1E293B]"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#00A88F] text-white">
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-1">
                    <Link
                      href={block.linkHref}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#007F6B] hover:text-[#051B38] hover:underline"
                    >
                      {block.linkLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Sector Pain Points & Solutions + Dedicated Industry Video Showcase */}
      <section className="w-full bg-[#F6FAFB] py-14 sm:py-16 border-t border-slate-200/70">
        <div className="em-container space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            <Card className="p-7 sm:p-8 space-y-5 bg-white border-[#D3DAE4]">
              <h2 className="text-2xl font-semibold text-[#051B38]">
                Common challenges in {industry.title}
              </h2>
              <ul className="space-y-4">
                {industry.painPoints.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-[15px] text-[#334155]">
                    <AlertCircle className="h-5 w-5 text-[#E05359] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="p-7 sm:p-8 space-y-5 bg-white border-[#00A88F]/40 shadow-sm">
              <h2 className="text-2xl font-semibold text-[#051B38]">
                How Hike London solves them
              </h2>
              <ul className="space-y-4">
                {industry.capabilities.map((cap) => (
                  <li key={cap} className="flex items-start gap-3 text-[15px] text-[#051B38]">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#00A88F] text-white">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Dedicated Industry Video Showcase Section (kept on every industry page; zero Add button) */}
          <YouTubePlayerCard
            initialUrl={industry.youtubeUrl}
            title={`${industry.title} Video Walkthrough`}
            subtitle={`Watch how Hike London powers seamless E-commerce, cloud POS, and real-time inventory for ${industry.title} businesses.`}
            badgeLabel="Sector Video Showcase"
            entityType="industry"
            entitySlug={industry.slug}
          />
        </div>
      </section>

      {/* 8. Full-Width Bottom Conversion CTA Banner */}
      <section className="w-full bg-gradient-to-r from-[#051B38] via-[#0A356B] to-[#006E5E] text-white py-14 sm:py-16">
        <div className="em-container max-w-3xl text-center space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-4 py-1 text-xs font-semibold text-[#6CE8D2]">
            <Sparkles className="h-3.5 w-3.5" />
            Smart Technology · Stronger Business
          </span>
          <h2 className="text-[28px] sm:text-[38px] font-semibold tracking-[-0.02em] leading-tight">
            {detail.ctaHeading}
          </h2>
          <p className="text-[15.5px] sm:text-[16.5px] text-slate-200 leading-relaxed">
            {detail.ctaSubtitle}
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <BookDemoTriggerButton
              interest={`${industry.title} Demo`}
              label="Book a demo"
            />
          </div>
        </div>
      </section>

      {/* 9. Recent Blog Posts */}
      {posts.length > 0 && <RecentBlogsSection posts={posts} />}

      {/* 10. Explore Other Industries */}
      <section className="w-full bg-[#F8FAFC] py-12 border-t border-slate-200/70">
        <div className="em-container">
          <h3 className="text-lg font-semibold text-[#051B38] mb-4">
            Other industries powered by Hike London
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {allIndustries
              .filter((i) => i.slug !== industry.slug)
              .map((i) => (
                <Link
                  key={i.slug}
                  href={`/industries/${i.slug}`}
                  className="flex items-center justify-between rounded-xl border border-[#D3DAE4] bg-white px-4 py-3 text-sm font-medium text-[#051B38] hover:border-[#00A88F] hover:text-[#007F6B] hover:-translate-y-0.5 transition-all"
                >
                  <span className="truncate">{i.title}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 ml-1" />
                </Link>
              ))}
          </div>
        </div>
      </section>
    </>
  );
}
