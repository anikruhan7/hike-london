import React from 'react';
import { apiClient } from '@/lib/api-client';
import { PricingClient } from './PricingClient';
import { CtaBanner } from '@/components/home/CtaBanner';
import type { PricingPlanDTO } from '@shared/types';

export const dynamic = 'force-dynamic';

export default async function PricingPage() {
  let plans: PricingPlanDTO[] = [];
  try {
    plans = await apiClient.getPricing();
  } catch {
    plans = [];
  }

  return (
    <>
      <PricingClient plans={plans} />
      <CtaBanner />
    </>
  );
}
