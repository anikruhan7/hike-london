import React from 'react';
import { apiClient } from '@/lib/api-client';
import { PartnersClient } from './PartnersClient';
import { CtaBanner } from '@/components/home/CtaBanner';
import type { PartnerDTO } from '@shared/types';

export const dynamic = 'force-dynamic';

export default async function PartnersPage() {
  let partners: PartnerDTO[] = [];
  try {
    partners = await apiClient.getPartners();
  } catch {
    partners = [];
  }

  return (
    <>
      <PartnersClient partners={partners} />
      <CtaBanner />
    </>
  );
}
