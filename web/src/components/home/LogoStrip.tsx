'use client';

import React, { useEffect, useState } from 'react';
import type { ClientLogoDTO } from '@shared/types';
import { apiClient } from '@/lib/api-client';
import { useSiteContent } from '@/components/providers/SiteContentContext';

const FALLBACK_CLIENTS: ClientLogoDTO[] = [
  { id: 'c1', name: 'Shopigo', logoUrl: '/images/clients/shopigo.png', sortOrder: 1 },
  { id: 'c2', name: 'DAHAN', logoUrl: '/images/clients/dahan.jpg', sortOrder: 2 },
  { id: 'c3', name: 'MeekaGo', logoUrl: '/images/clients/meekago.jpg', sortOrder: 3 },
  { id: 'c4', name: 'Rangs Motors Limited', logoUrl: '/images/clients/rangs-motors.jpg', sortOrder: 4 },
  { id: 'c5', name: 'Renaissance Holidays', logoUrl: '/images/clients/renaissance-holidays.jpg', sortOrder: 5 },
  { id: 'c6', name: 'MRC', logoUrl: '/images/clients/mrc.jpg', sortOrder: 6 },
  { id: 'c7', name: 'BNCC', logoUrl: '/images/clients/bncc.jpg', sortOrder: 7 },
];

export function LogoStrip({
  initialClients = [],
  initialHeading,
}: {
  initialClients?: ClientLogoDTO[];
  initialHeading?: string;
}) {
  const { content } = useSiteContent();
  const heading = initialHeading || content.logoStrip.heading;
  const [clients, setClients] = useState<ClientLogoDTO[]>(
    initialClients.length > 0 ? initialClients : FALLBACK_CLIENTS
  );

  useEffect(() => {
    if (initialClients.length === 0) {
      apiClient
        .getClientLogos()
        .then((data) => {
          if (data.length > 0) setClients(data);
        })
        .catch(() => {
          // Keep local fallback logos cleanly
        });
    }
  }, [initialClients.length]);

  return (
    <section
      aria-label="Clients powered by Hike London"
      className="w-full bg-[#F8FAFC] py-10 sm:py-12 border-y border-slate-200/80"
    >
      <div className="em-container space-y-6">
        <p className="text-center text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#0A356B]/80">
          {heading}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {clients.map((client) => (
            <div
              key={client.id}
              title={client.name}
              className="group flex h-20 w-[calc(50%-0.375rem)] sm:w-[calc(25%-0.75rem)] lg:w-[calc(14.285%-0.9rem)] items-center justify-center rounded-2xl bg-white px-3.5 py-3 shadow-xs border border-slate-200/80 hl-glass-hover hover:-translate-y-0.5 hover:border-[#00A88F]/45"
            >
              <img
                src={client.logoUrl}
                alt={client.name}
                className="max-h-14 max-w-full w-auto object-contain transition-transform duration-200 group-hover:scale-105"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
