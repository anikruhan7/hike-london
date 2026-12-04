'use client';

import React, { useState } from 'react';
import type { PartnerDTO } from '@shared/types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

const CATEGORIES = ['All', 'Payments', 'Accounting', 'Marketplaces', 'Shipping', 'Marketing'];

export function PartnersClient({ partners }: { partners: PartnerDTO[] }) {
  const [category, setCategory] = useState('All');

  const filtered =
    category === 'All'
      ? partners
      : partners.filter((p) => p.category === category);

  return (
    <>
      <section className="w-full hl-hero-gradient text-white py-16">
        <div className="em-container max-w-[780px] text-center space-y-4">
          <Badge variant="dark" className="mx-auto">
            Connected Ecosystem
          </Badge>
          <h1 className="text-[36px] sm:text-[46px] font-medium tracking-[-0.02em]">
            Partners &amp; Integrations
          </h1>
          <p className="text-[16px] text-[#CBD8E6]">
            Connect Hike London natively with leading card terminals, cloud accounting, shipping
            carriers, and global marketplaces.
          </p>
        </div>
      </section>

      <section className="w-full bg-[#F6FAFB] py-16">
        <div className="em-container space-y-8">
          <div className="flex justify-center">
            <Tabs value={category} onValueChange={setCategory}>
              <TabsList className="flex-wrap h-auto gap-1">
                {CATEGORIES.map((cat) => (
                  <TabsTrigger key={cat} value={cat}>
                    {cat}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filtered.map((partner) => (
              <Card
                key={partner.id}
                className="p-6 flex flex-col justify-between hover:border-[#00A88F]/60 hover:shadow-md transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="teal">{partner.category}</Badge>
                    <span className="text-[11px] font-medium text-slate-400">
                      {partner.badgeText}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-[#051B38]">{partner.name}</h2>
                  <p className="text-sm text-[#475569] leading-relaxed">{partner.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
