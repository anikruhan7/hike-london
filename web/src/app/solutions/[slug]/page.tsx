import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Check, MonitorSmartphone, ShoppingBag } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookDemoTriggerButton } from '@/components/modals/BookDemoTriggerButton';
import { YouTubePlayerCard } from '@/components/shared/YouTubePlayerCard';
import { ScreenshotGallery } from '@/components/shared/ScreenshotGallery';

export const dynamic = 'force-dynamic';

export default async function SolutionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let solution;
  let allSolutions = [];
  try {
    [solution, allSolutions] = await Promise.all([
      apiClient.getSolutionBySlug(slug),
      apiClient.getSolutions(),
    ]);
  } catch {
    notFound();
  }

  const isEcom = solution.slug === 'ecommerce';
  const isPos = solution.slug === 'point-of-sale';
  const showMedia = true;

  return (
    <>
      {/* Hero */}
      <section className="w-full hl-hero-gradient text-white py-14 sm:py-16 lg:py-20">
        <div className="em-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <Badge variant="dark">Hike London Solution</Badge>
            <h1 className="text-[34px] sm:text-[44px] lg:text-[48px] font-medium tracking-[-0.02em] leading-tight">
              {solution.title}
            </h1>
            <p className="text-lg sm:text-xl text-[#6CE8D2] font-normal">{solution.tagline}</p>
            <p className="text-[15.5px] sm:text-[16px] text-[#CBD8E6] leading-relaxed max-w-[620px]">
              {solution.summary}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <BookDemoTriggerButton
                interest={isEcom ? 'Only E-commerce' : solution.title}
                label="Book a demo"
              />
              {isEcom ? (
                <Link
                  href="/demo-ecommerce"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#00A88F] px-6 text-sm font-semibold text-white hover:bg-[#008F7A] transition-colors hl-glass-hover"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Try Live E-commerce Sandbox
                </Link>
              ) : isPos ? (
                <Link
                  href="/demo-pos"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#00A88F] px-6 text-sm font-semibold text-white hover:bg-[#008F7A] transition-colors hl-glass-hover"
                >
                  <MonitorSmartphone className="h-4 w-4" />
                  Try Live POS Sandbox
                </Link>
              ) : (
                <>
                  <Link
                    href="/demo-ecommerce"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 text-sm font-medium text-white hover:bg-white/15 transition-colors"
                  >
                    <ShoppingBag className="h-4 w-4 text-[#6CE8D2]" />
                    E-commerce Sandbox
                  </Link>
                  <Link
                    href="/demo-pos"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 text-sm font-medium text-white hover:bg-white/15 transition-colors"
                  >
                    <MonitorSmartphone className="h-4 w-4 text-[#6CE8D2]" />
                    POS Sandbox
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
            {solution.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-2xl bg-[#0D294D]/90 border border-white/10 p-5 sm:p-6 flex items-center justify-between gap-4"
              >
                <span className="text-sm text-slate-300">{metric.label}</span>
                <span className="text-2xl font-semibold text-[#6CE8D2] shrink-0">
                  {metric.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* YouTube Product Demo Video + Product Screenshots Gallery */}
      {showMedia && (
        <section className="w-full bg-[#F6FAFB] py-14 sm:py-16 border-b border-slate-200/70">
          <div className="em-container space-y-14">
            <YouTubePlayerCard
              initialUrl={solution.youtubeUrl}
              title={`Watch ${solution.title} in Action`}
              subtitle={`See how Hike London ${solution.title} streamlines daily operations, boosts conversions, and syncs live with your store.`}
              badgeLabel="YouTube Product Walkthrough"
              entityType="solution"
              entitySlug={solution.slug}
            />

            {solution.screenshots && solution.screenshots.length > 0 && (
              <ScreenshotGallery
                screenshots={solution.screenshots}
                heading={`${solution.title} Product Screenshots`}
              />
            )}
          </div>
        </section>
      )}

      {/* Key Capabilities + Other Modules */}
      <section className="w-full bg-white py-14 sm:py-16">
        <div className="em-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#051B38]">
              Key capabilities included in {solution.title}
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {solution.highlights.map((item) => (
                <Card
                  key={item}
                  className="p-5 flex items-start gap-3.5 bg-[#F6FAFB] border-[#D3DAE4] hover:border-[#00A88F]/50 transition-colors"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#00A88F] text-white">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                  <p className="text-[15.5px] text-[#051B38] leading-relaxed">{item}</p>
                </Card>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <Card className="p-6 bg-[#F6FAFB] border-[#D3DAE4] sticky top-6">
              <h3 className="text-lg font-semibold text-[#051B38] mb-4">
                Explore other Hike London modules
              </h3>
              <ul className="space-y-2">
                {allSolutions
                  .filter((s) => s.slug !== solution.slug)
                  .map((s) => (
                    <li key={s.slug}>
                      <Link
                        href={`/solutions/${s.slug}`}
                        className="flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm text-[#1E293B] hover:bg-white hover:text-[#00A88F] hover:shadow-xs transition-all"
                      >
                        <span>{s.title}</span>
                        <ArrowRight className="h-4 w-4 text-slate-400" />
                      </Link>
                    </li>
                  ))}
              </ul>
            </Card>
          </div>
        </div>
      </section>
    </>
  );
}
