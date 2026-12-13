'use client';

import React, { useEffect, useState } from 'react';
import { Loader2, RotateCcw, Save } from 'lucide-react';
import type { SiteContentMap } from '@shared/types';
import { apiClient } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type SectionTab = 'hero' | 'valueStats' | 'features' | 'bannerFooter';

interface AdminSiteContentPanelProps {
  siteContent: SiteContentMap;
  onUpdated: (next: SiteContentMap) => void;
  onNotify: (type: 'ok' | 'err', msg: string) => void;
}

export function AdminSiteContentPanel({
  siteContent,
  onUpdated,
  onNotify,
}: AdminSiteContentPanelProps) {
  const [section, setSection] = useState<SectionTab>('hero');
  const [draft, setDraft] = useState<SiteContentMap>(siteContent);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(siteContent);
  }, [siteContent]);

  async function savePartial(partial: Partial<SiteContentMap>, label: string) {
    setSaving(true);
    try {
      const res = await apiClient.updateAllSiteContent(partial);
      onUpdated(res.content);
      onNotify('ok', `${label} saved live to website.`);
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    setSaving(true);
    try {
      const res = await apiClient.resetSiteContent();
      onUpdated(res.content);
      setDraft(res.content);
      onNotify('ok', 'All site content restored to Hike London defaults.');
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'Reset failed.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Sub-Section Switcher + Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5">
          {[
            { key: 'hero' as SectionTab, label: 'Hero & Metrics' },
            { key: 'valueStats' as SectionTab, label: 'Value Props & Stats' },
            { key: 'features' as SectionTab, label: 'Feature Sections' },
            { key: 'bannerFooter' as SectionTab, label: 'Banner, Logo Strip & Footer' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSection(tab.key)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                section === tab.key
                  ? 'bg-[#0A356B] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-[#0A356B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Button
          variant="secondary"
          size="sm"
          disabled={saving}
          onClick={() => void handleReset()}
          className="rounded-xl border-[#0A356B]/25 bg-white text-[#0A356B] hover:border-rose-400 hover:text-rose-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restore Defaults
        </Button>
      </div>

      {/* 1. HERO SECTION */}
      {section === 'hero' && (
        <Card className="p-6 bg-white rounded-2xl border-slate-200/80 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#051B38]">Homepage Hero &amp; Preview Telemetry</h2>
            <p className="text-xs text-slate-500">
              Every headline word, button label, and preview figure updates live immediately.
            </p>
          </div>

          <div className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">Top Promo Pill</label>
              <Input
                value={draft.hero.badgeText}
                onChange={(e) =>
                  setDraft({ ...draft, hero: { ...draft.hero, badgeText: e.target.value } })
                }
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Headline Prefix</label>
                <Input
                  value={draft.hero.headlineBefore}
                  onChange={(e) =>
                    setDraft({ ...draft, hero: { ...draft.hero, headlineBefore: e.target.value } })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#006958]">Highlighted Word (Teal)</label>
                <Input
                  value={draft.hero.headlineHighlight}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, headlineHighlight: e.target.value },
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Headline Suffix</label>
                <Input
                  value={draft.hero.headlineAfter}
                  onChange={(e) =>
                    setDraft({ ...draft, hero: { ...draft.hero, headlineAfter: e.target.value } })
                  }
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">Hero Subtitle</label>
              <Textarea
                value={draft.hero.subtitle}
                onChange={(e) =>
                  setDraft({ ...draft, hero: { ...draft.hero, subtitle: e.target.value } })
                }
                className="min-h-[82px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Primary Button Label</label>
                <Input
                  value={draft.hero.primaryCtaLabel}
                  onChange={(e) =>
                    setDraft({ ...draft, hero: { ...draft.hero, primaryCtaLabel: e.target.value } })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Secondary Button Label</label>
                <Input
                  value={draft.hero.secondaryCtaLabel}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, secondaryCtaLabel: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Preview Sales</label>
                <Input
                  value={draft.hero.salesMetric}
                  onChange={(e) =>
                    setDraft({ ...draft, hero: { ...draft.hero, salesMetric: e.target.value } })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Conversion Text</label>
                <Input
                  value={draft.hero.conversionMetric}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, conversionMetric: e.target.value },
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Orders Text</label>
                <Input
                  value={draft.hero.ordersMetric}
                  onChange={(e) =>
                    setDraft({ ...draft, hero: { ...draft.hero, ordersMetric: e.target.value } })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Click &amp; Collect</label>
                <Input
                  value={draft.hero.clickCollectMetric}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, clickCollectMetric: e.target.value },
                    })
                  }
                />
              </div>
            </div>
          </div>

          <Button
            variant="teal"
            disabled={saving}
            onClick={() => void savePartial({ hero: draft.hero }, 'Hero section')}
            className="rounded-xl"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Hero Section
          </Button>
        </Card>
      )}

      {/* 2. VALUE PROPS & STATS STRIP */}
      {section === 'valueStats' && (
        <div className="space-y-5">
          <Card className="p-6 bg-white rounded-2xl border-slate-200/80 space-y-4">
            <h2 className="text-base font-semibold text-[#051B38]">3 Value Proposition Cards</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {draft.valueProps.map((item, idx) => (
                <div key={idx} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#006958]">
                    Card #{idx + 1}
                  </p>
                  <Input
                    value={item.title}
                    onChange={(e) => {
                      const next = [...draft.valueProps];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setDraft({ ...draft, valueProps: next });
                    }}
                    className="bg-white"
                  />
                  <Textarea
                    value={item.description}
                    onChange={(e) => {
                      const next = [...draft.valueProps];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setDraft({ ...draft, valueProps: next });
                    }}
                    className="bg-white min-h-[86px]"
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 bg-white rounded-2xl border-slate-200/80 space-y-4">
            <h2 className="text-base font-semibold text-[#051B38]">Animated Metrics Strip (3 Counters)</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {draft.statsStrip.map((stat, idx) => (
                <div key={idx} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#0A356B]">
                    Metric #{idx + 1}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-500">Number</label>
                      <Input
                        type="number"
                        step="0.1"
                        value={stat.target}
                        onChange={(e) => {
                          const next = [...draft.statsStrip];
                          next[idx] = { ...next[idx], target: Number(e.target.value) || 0 };
                          setDraft({ ...draft, statsStrip: next });
                        }}
                        className="bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-500">Decimals</label>
                      <Input
                        type="number"
                        min={0}
                        max={2}
                        value={stat.decimals}
                        onChange={(e) => {
                          const next = [...draft.statsStrip];
                          next[idx] = { ...next[idx], decimals: Number(e.target.value) || 0 };
                          setDraft({ ...draft, statsStrip: next });
                        }}
                        className="bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-500">Suffix</label>
                      <Input
                        value={stat.suffix}
                        onChange={(e) => {
                          const next = [...draft.statsStrip];
                          next[idx] = { ...next[idx], suffix: e.target.value };
                          setDraft({ ...draft, statsStrip: next });
                        }}
                        placeholder="m+"
                        className="bg-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500">Caption</label>
                    <Input
                      value={stat.label}
                      onChange={(e) => {
                        const next = [...draft.statsStrip];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setDraft({ ...draft, statsStrip: next });
                      }}
                      className="bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>
            <Button
              variant="teal"
              disabled={saving}
              onClick={() =>
                void savePartial(
                  { valueProps: draft.valueProps, statsStrip: draft.statsStrip },
                  'Value props & metrics'
                )
              }
              className="rounded-xl"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Value Props &amp; Stats
            </Button>
          </Card>
        </div>
      )}

      {/* 3. HOMEPAGE FEATURE SECTIONS */}
      {section === 'features' && (
        <div className="space-y-5">
          {/* E-commerce */}
          <Card className="p-6 bg-white rounded-2xl border-slate-200/80 space-y-3.5">
            <h2 className="text-base font-semibold text-[#051B38]">1. E-commerce Feature Showcase</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Badge</label>
                <Input
                  value={draft.featureEcommerce.badgeText}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      featureEcommerce: { ...draft.featureEcommerce, badgeText: e.target.value },
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Heading</label>
                <Input
                  value={draft.featureEcommerce.heading}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      featureEcommerce: { ...draft.featureEcommerce, heading: e.target.value },
                    })
                  }
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">Description</label>
              <Textarea
                value={draft.featureEcommerce.description}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    featureEcommerce: { ...draft.featureEcommerce, description: e.target.value },
                  })
                }
                className="min-h-[72px]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">Bullet Points (one per line)</label>
              <Textarea
                value={draft.featureEcommerce.bullets.join('\n')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    featureEcommerce: {
                      ...draft.featureEcommerce,
                      bullets: e.target.value.split('\n').filter((line) => line.trim().length > 0),
                    },
                  })
                }
                className="min-h-[96px]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">CTA Button Text</label>
                <Input
                  value={draft.featureEcommerce.ctaLabel}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      featureEcommerce: { ...draft.featureEcommerce, ctaLabel: e.target.value },
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Promo Code Pill</label>
                <Input
                  value={draft.featureEcommerce.promoCodeLabel}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      featureEcommerce: {
                        ...draft.featureEcommerce,
                        promoCodeLabel: e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Launch Offer Card</label>
                <Input
                  value={draft.featureEcommerce.launchOfferLabel}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      featureEcommerce: {
                        ...draft.featureEcommerce,
                        launchOfferLabel: e.target.value,
                      },
                    })
                  }
                />
              </div>
            </div>
          </Card>

          {/* Inventory & POS side by side */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <Card className="p-6 bg-white rounded-2xl border-slate-200/80 space-y-3">
              <h2 className="text-base font-semibold text-[#051B38]">2. Inventory Feature Showcase</h2>
              <Input
                value={draft.featureInventory.heading}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    featureInventory: { ...draft.featureInventory, heading: e.target.value },
                  })
                }
                placeholder="Heading"
              />
              <Textarea
                value={draft.featureInventory.description}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    featureInventory: { ...draft.featureInventory, description: e.target.value },
                  })
                }
                className="min-h-[72px]"
              />
              <Textarea
                value={draft.featureInventory.bullets.join('\n')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    featureInventory: {
                      ...draft.featureInventory,
                      bullets: e.target.value.split('\n').filter((l) => l.trim().length > 0),
                    },
                  })
                }
                className="min-h-[82px]"
              />
              <Input
                value={draft.featureInventory.ctaLabel}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    featureInventory: { ...draft.featureInventory, ctaLabel: e.target.value },
                  })
                }
              />
            </Card>

            <Card className="p-6 bg-white rounded-2xl border-slate-200/80 space-y-3">
              <h2 className="text-base font-semibold text-[#051B38]">3. Point of Sale Showcase</h2>
              <Input
                value={draft.featurePos.heading}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    featurePos: { ...draft.featurePos, heading: e.target.value },
                  })
                }
                placeholder="Heading"
              />
              <Textarea
                value={draft.featurePos.description}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    featurePos: { ...draft.featurePos, description: e.target.value },
                  })
                }
                className="min-h-[72px]"
              />
              <Textarea
                value={draft.featurePos.bullets.join('\n')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    featurePos: {
                      ...draft.featurePos,
                      bullets: e.target.value.split('\n').filter((l) => l.trim().length > 0),
                    },
                  })
                }
                className="min-h-[82px]"
              />
              <Input
                value={draft.featurePos.ctaLabel}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    featurePos: { ...draft.featurePos, ctaLabel: e.target.value },
                  })
                }
              />
            </Card>
          </div>

          <Button
            variant="teal"
            disabled={saving}
            onClick={() =>
              void savePartial(
                {
                  featureEcommerce: draft.featureEcommerce,
                  featureInventory: draft.featureInventory,
                  featurePos: draft.featurePos,
                },
                'Feature sections'
              )
            }
            className="rounded-xl"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save All Feature Sections
          </Button>
        </div>
      )}

      {/* 4. BANNER, LOGO STRIP & CONTACT/FOOTER */}
      {section === 'bannerFooter' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <Card className="p-6 bg-white rounded-2xl border-slate-200/80 space-y-4">
            <h2 className="text-base font-semibold text-[#051B38]">Logo Strip &amp; Bottom CTA Banner</h2>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">Client LogoStrip Heading</label>
              <Input
                value={draft.logoStrip.heading}
                onChange={(e) =>
                  setDraft({ ...draft, logoStrip: { heading: e.target.value } })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">CTA Badge</label>
              <Input
                value={draft.ctaBanner.badgeText}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    ctaBanner: { ...draft.ctaBanner, badgeText: e.target.value },
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">CTA Heading</label>
              <Input
                value={draft.ctaBanner.heading}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    ctaBanner: { ...draft.ctaBanner, heading: e.target.value },
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">CTA Description</label>
              <Textarea
                value={draft.ctaBanner.description}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    ctaBanner: { ...draft.ctaBanner, description: e.target.value },
                  })
                }
                className="min-h-[76px]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">CTA Button Text</label>
              <Input
                value={draft.ctaBanner.buttonLabel}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    ctaBanner: { ...draft.ctaBanner, buttonLabel: e.target.value },
                  })
                }
              />
            </div>
          </Card>

          <Card className="p-6 bg-white rounded-2xl border-slate-200/80 space-y-4">
            <h2 className="text-base font-semibold text-[#051B38]">Footer &amp; Contact Information</h2>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">Footer Brand Tagline</label>
              <Textarea
                value={draft.contactFooter.tagline}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contactFooter: { ...draft.contactFooter, tagline: e.target.value },
                  })
                }
                className="min-h-[72px]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Sales Phone</label>
                <Input
                  value={draft.contactFooter.phone}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      contactFooter: { ...draft.contactFooter, phone: e.target.value },
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Sales Email</label>
                <Input
                  value={draft.contactFooter.email}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      contactFooter: { ...draft.contactFooter, email: e.target.value },
                    })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Office Address</label>
                <Input
                  value={draft.contactFooter.address}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      contactFooter: { ...draft.contactFooter, address: e.target.value },
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">Business Hours</label>
                <Input
                  value={draft.contactFooter.hours}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      contactFooter: { ...draft.contactFooter, hours: e.target.value },
                    })
                  }
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">Facebook Page URL</label>
              <Input
                value={draft.contactFooter.facebookUrl || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contactFooter: { ...draft.contactFooter, facebookUrl: e.target.value },
                  })
                }
                placeholder="https://www.facebook.com/hikelondonlimited"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">Copyright Notice</label>
              <Input
                value={draft.contactFooter.copyrightText}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contactFooter: { ...draft.contactFooter, copyrightText: e.target.value },
                  })
                }
              />
            </div>
            <Button
              variant="teal"
              disabled={saving}
              onClick={() =>
                void savePartial(
                  {
                    logoStrip: draft.logoStrip,
                    ctaBanner: draft.ctaBanner,
                    contactFooter: draft.contactFooter,
                  },
                  'Banner & footer details'
                )
              }
              className="rounded-xl w-full sm:w-auto"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Banner &amp; Footer
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}
