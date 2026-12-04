'use client';

import React, { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import type { PricingPlanDTO } from '@shared/types';
import { calculatePricingSavings, formatCompactPrice } from '@shared/math';
import { apiClient } from '@/lib/api-client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface AdminPricingPanelProps {
  plans: PricingPlanDTO[];
  onRefresh: () => Promise<void>;
  onNotify: (type: 'ok' | 'err', msg: string) => void;
}

type PlanDraft = {
  name: string;
  subtitle: string;
  originalPrice: string;
  salePrice: string;
  badgeText: string;
  ctaLabel: string;
  isPopular: boolean;
  featuresText: string;
};

export function AdminPricingPanel({ plans, onRefresh, onNotify }: AdminPricingPanelProps) {
  const [drafts, setDrafts] = useState<Record<string, PlanDraft>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    const next: Record<string, PlanDraft> = {};
    for (const p of plans) {
      next[p.id] = {
        name: p.name,
        subtitle: p.subtitle,
        originalPrice: String(p.originalPrice),
        salePrice: String(p.salePrice),
        badgeText: p.badgeText,
        ctaLabel: p.ctaLabel,
        isPopular: p.isPopular,
        featuresText: p.features.join('\n'),
      };
    }
    setDrafts(next);
  }, [plans]);

  async function handleSave(plan: PricingPlanDTO) {
    const d = drafts[plan.id];
    if (!d) return;
    setSavingId(plan.id);
    try {
      await apiClient.updatePricingPlan(plan.id, {
        name: d.name.trim(),
        subtitle: d.subtitle.trim(),
        originalPrice: Number(d.originalPrice) || 0,
        salePrice: Number(d.salePrice) || 0,
        badgeText: d.badgeText.trim(),
        ctaLabel: d.ctaLabel.trim(),
        isPopular: d.isPopular,
        features: d.featuresText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      });
      onNotify('ok', `${plan.packCode} (${d.name}) updated live.`);
      await onRefresh();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'Unable to update pricing plan.');
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {plans.map((plan) => {
        const d = drafts[plan.id];
        if (!d) return null;
        const orig = Number(d.originalPrice) || 0;
        const sale = Number(d.salePrice) || 0;
        const savings = calculatePricingSavings(orig, sale);

        return (
          <Card key={plan.id} className="p-5 sm:p-6 bg-white rounded-2xl border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant={plan.billingType === 'LIFETIME' ? 'dark' : 'teal'}>
                  {plan.packCode}
                </Badge>
                <span className="text-xs font-medium text-slate-500">{plan.billingLabel}</span>
              </div>
              <span className="text-xs font-bold text-[#006958] bg-[#E6FAF6] px-2.5 py-0.5 rounded-full">
                {savings.discountPercent}% OFF · Save {plan.currency}
                {formatCompactPrice(savings.savingsAmount)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#334155]">Plan Name</label>
                <Input
                  value={d.name}
                  onChange={(e) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [plan.id]: { ...d, name: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#334155]">Subtitle</label>
                <Input
                  value={d.subtitle}
                  onChange={(e) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [plan.id]: { ...d, subtitle: e.target.value },
                    }))
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#334155]">
                  Original ({plan.currency})
                </label>
                <Input
                  type="number"
                  step="0.5"
                  min={0}
                  value={d.originalPrice}
                  onChange={(e) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [plan.id]: { ...d, originalPrice: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#006958]">
                  Sale ({plan.currency})
                </label>
                <Input
                  type="number"
                  step="0.5"
                  min={0}
                  value={d.salePrice}
                  onChange={(e) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [plan.id]: { ...d, salePrice: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#334155]">Badge</label>
                <Input
                  value={d.badgeText}
                  onChange={(e) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [plan.id]: { ...d, badgeText: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#334155]">CTA Label</label>
                <Input
                  value={d.ctaLabel}
                  onChange={(e) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [plan.id]: { ...d, ctaLabel: e.target.value },
                    }))
                  }
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#334155]">
                Included Features (one per line)
              </label>
              <Textarea
                value={d.featuresText}
                onChange={(e) =>
                  setDrafts((prev) => ({
                    ...prev,
                    [plan.id]: { ...d, featuresText: e.target.value },
                  }))
                }
                className="min-h-[110px] text-xs"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#334155] cursor-pointer">
                <input
                  type="checkbox"
                  checked={d.isPopular}
                  onChange={(e) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [plan.id]: { ...d, isPopular: e.target.checked },
                    }))
                  }
                  className="h-4 w-4 rounded accent-[#007F6B]"
                />
                Highlight as Popular
              </label>

              <Button
                variant="teal"
                size="sm"
                disabled={savingId === plan.id}
                onClick={() => void handleSave(plan)}
                className="rounded-xl"
              >
                {savingId === plan.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                Save Plan
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
