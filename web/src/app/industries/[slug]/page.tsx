import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertCircle, ArrowRight, Check, ShoppingBag } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookDemoTriggerButton } from '@/components/modals/BookDemoTriggerButton';
import { YouTubePlayerCard } from '@/components/shared/YouTubePlayerCard';

export const dynamic = 'force-dynamic';

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let industry;
  let allIndustries = [];
  try {
    [industry, allIndustries] = await Promise.all([
      apiClient.getIndustryBySlug(slug),
      apiClient.getIndustries(),
    ]);
  } catch {
    notFound();
  }

  return (
    <>
      {/* Full-Bleed Industry Cover Image Hero */}
      <section className="relative w-full bg-[#051B38] text-white py-14 sm:py-18 lg:py-22 overflow-hidden">
        {industry.coverImageUrl && (
          <>
            <img
              src={industry.coverImageUrl}
              alt={`${industry.title} retail environment`}
              className="absolute inset-0 h-full w-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#051B38] via-[#051B38]/90 to-[#0A356B]/70" />
          </>
        )}

        <div className="relative z-10 em-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <Badge variant="dark">Hike London Sector · {industry.title}</Badge>
            <h1 className="text-[32px] sm:text-[42px] lg:text-[48px] font-semibold tracking-[-0.02em] leading-tight">
              E-commerce &amp; POS tailored for {industry.title}
            </h1>
            <p className="text-lg sm:text-xl text-[#6CE8D2]">{industry.tagline}</p>
            <p className="text-[15.5px] sm:text-[16px] text-[#CBD8E6] leading-relaxed max-w-2xl">
              {industry.summary}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <BookDemoTriggerButton
                interest={`${industry.title} Demo`}
                label={`Book a ${industry.title} demo`}
              />
              <Link
                href="/demo-ecommerce"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#00A88F] px-5 text-sm font-semibold text-white hover:bg-[#008F7A] transition-colors hl-glass-hover"
              >
                <ShoppingBag className="h-4 w-4" />
                Live E-commerce Sandbox
              </Link>
            </div>
          </div>

          {/* Crisp Framed Industry Cover Preview Card */}
          {industry.coverImageUrl && (
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-[#0A2549]">
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={industry.coverImageUrl}
                    alt={`${industry.title} cover preview`}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
                <div className="px-5 py-3.5 flex items-center justify-between text-xs text-slate-200 bg-[#051B38]/90">
                  <span className="font-semibold text-[#6CE8D2]">{industry.title}</span>
                  <span>Unified Webstore · POS · Live Stock</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Industry Challenges & Hike London Solutions */}
      <section className="w-full bg-[#F6FAFB] py-14 sm:py-16">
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

          {/* Dedicated Industry Demo Ad (YouTube Video) Section */}
          <YouTubePlayerCard
            initialUrl={industry.youtubeUrl}
            title={`${industry.title} Video Demo Ad`}
            subtitle={`Watch or attach a custom YouTube demo ad showing Hike London in action for ${industry.title} businesses.`}
            badgeLabel="Demo Ad · YouTube Video"
            entityType="industry"
            entitySlug={industry.slug}
          />

          {/* Other Industries in Custom Non-Reference Sequence */}
          <div>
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
                    className="flex items-center justify-between rounded-xl border border-[#D3DAE4] bg-white px-4 py-3 text-sm font-medium text-[#051B38] hover:border-[#00A88F] hover:text-[#00A88F] hover:-translate-y-0.5 transition-all"
                  >
                    <span className="truncate">{i.title}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 ml-1" />
                  </Link>
                ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
