'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { HikeLondonLogo } from '@/components/brand/EasyManagerLogo';
import { useSiteContent } from '@/components/providers/SiteContentContext';

const FOOTER_SOLUTIONS = [
  { label: 'E-commerce', href: '/solutions/ecommerce' },
  { label: 'Point of Sale', href: '/solutions/point-of-sale' },
  { label: 'Inventory Management', href: '/solutions/inventory-management' },
  { label: 'Loyalty Rewards', href: '/solutions/loyalty-rewards' },
  { label: 'Accounting', href: '/solutions/accounting' },
  { label: 'Customer Management', href: '/solutions/customer-management' },
];

const FOOTER_INDUSTRIES = [
  { label: 'Beauty Shop', href: '/industries/beauty-shop' },
  { label: 'Food', href: '/industries/food' },
  { label: 'Catering', href: '/industries/catering' },
  { label: 'Clothing and Footwear', href: '/industries/clothing-and-footwear' },
  { label: 'Homeware and Cookshop', href: '/industries/homeware-and-cookshop' },
  { label: 'Gifts and Hobbies', href: '/industries/gifts-and-hobbies' },
  { label: 'Sports and Outdoors', href: '/industries/sports-and-outdoors' },
  { label: 'Pet and Aquatic', href: '/industries/pet-and-aquatic' },
  { label: 'Hardware and DIY', href: '/industries/hardware-and-diy' },
  { label: 'Angling', href: '/industries/angling' },
];

const FOOTER_PLATFORM = [
  { label: 'Live E-commerce Sandbox', href: '/demo-ecommerce' },
  { label: 'Live POS Sandbox', href: '/demo-pos' },
  { label: 'Pricing (60% OFF)', href: '/pricing' },
  { label: 'ROI Calculator', href: '/roi-calculator' },
  { label: 'Blog & Insights', href: '/blog' },
  { label: 'Partners', href: '/partners' },
  { label: 'Contact & Demo Booking', href: '/contact' },
];

export function Footer() {
  const { content } = useSiteContent();
  const cf = content.contactFooter;
  const phoneHref = `tel:${cf.phone.replace(/[^+\d]/g, '')}`;

  return (
    <footer className="bg-[#061224] text-white border-t border-white/10">
      {/* Main 4-Column Responsive Grid (Zero duplicated strips or repeated links) */}
      <div className="em-container py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Brand Identity & London Sales Office */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-block">
              <HikeLondonLogo variant="light" size="md" />
            </Link>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              {cf.tagline}
            </p>
            <div className="rounded-2xl hl-glass-dark p-4 space-y-2.5 text-xs text-slate-200 max-w-sm">
              <a
                href={phoneHref}
                className="flex items-center gap-2 text-[#6CE8D2] hover:underline"
              >
                <Phone className="h-3.5 w-3.5 shrink-0" />
                {cf.phone}
              </a>
              <a
                href={`mailto:${cf.email}`}
                className="flex items-center gap-2 text-[#6CE8D2] hover:underline"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" />
                {cf.email}
              </a>
              <p className="flex items-center gap-2 text-slate-300">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#00A88F]" />
                {cf.address}
              </p>
              <p className="text-[11px] text-slate-400 pt-1.5 border-t border-white/10">
                {cf.hours}
              </p>
            </div>
          </div>

          {/* Column 2: Solutions */}
          <div className="lg:col-span-2">
            <h3 className="text-[15px] font-semibold text-white mb-4 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00A88F]" />
              Solutions
            </h3>
            <ul className="space-y-2.5 text-[14px]">
              {FOOTER_SOLUTIONS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-300 hover:text-[#6CE8D2] transition-colors inline-block py-0.5"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Industries */}
          <div className="lg:col-span-3">
            <h3 className="text-[15px] font-semibold text-white mb-4 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00A88F]" />
              Industries
            </h3>
            <ul className="space-y-2 text-[14px]">
              {FOOTER_INDUSTRIES.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-300 hover:text-[#6CE8D2] transition-colors inline-block py-0.5"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Platform & Resources */}
          <div className="lg:col-span-3">
            <h3 className="text-[15px] font-semibold text-white mb-4 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00A88F]" />
              Platform
            </h3>
            <ul className="space-y-2.5 text-[14px]">
              {FOOTER_PLATFORM.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-300 hover:text-[#6CE8D2] transition-colors inline-block py-0.5"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Developer Credit Bar (extra mobile bottom padding clears fixed MobileBottomNav) */}
      <div className="border-t border-white/10 bg-[#040B16] pb-[72px] lg:pb-0">
        <div className="em-container py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p className="text-center sm:text-left">
            {cf.copyrightText}
          </p>
          <a
            href="https://www.tactsoftltd.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Design and Developed by Tactsoft Limited"
            className="group inline-flex items-center gap-2 rounded-full bg-white/[0.07] border border-white/[0.18] px-3.5 py-1.5 text-[12.5px] font-semibold text-slate-200 transition-all duration-150 hover:border-[#00A88F] hover:bg-white/[0.13] hover:-translate-y-[1px]"
          >
            <span className="text-slate-300 font-medium">Design and Developed by</span>
            <span className="inline-flex items-center gap-1.5 text-white tracking-tight">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#22E0C1] text-[#051B38] text-[11px] font-extrabold leading-none">
                T
              </span>
              <span className="group-hover:text-[#6CE8D2] transition-colors">
                Tactsoft Limited
              </span>
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
