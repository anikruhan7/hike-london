'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, User, X } from 'lucide-react';
import { HikeLondonLogo } from '@/components/brand/EasyManagerLogo';
import { Button } from '@/components/ui/button';
import { useBookDemo } from '@/components/modals/BookDemoContext';

const SOLUTIONS_LINKS = [
  { label: 'E-commerce', href: '/solutions/ecommerce' },
  { label: 'Point of Sale', href: '/solutions/point-of-sale' },
  { label: 'Inventory Management', href: '/solutions/inventory-management' },
  { label: 'Loyalty Rewards', href: '/solutions/loyalty-rewards' },
  { label: 'Accounting', href: '/solutions/accounting' },
  { label: 'Customer Management', href: '/solutions/customer-management' },
];

const INDUSTRIES_LINKS = [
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

const RESOURCES_LINKS = [
  { label: 'Live E-commerce Sandbox', href: '/demo-ecommerce' },
  { label: 'Live POS Sandbox', href: '/demo-pos' },
  { label: 'ROI Calculator', href: '/roi-calculator' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact Us', href: '/contact' },
];

type DropdownKey = 'solutions' | 'industries' | 'resources' | null;

export function Navbar() {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<DropdownKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const { openDemoModal } = useBookDemo();

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full hl-glass-nav border-b border-slate-200/75">
      <div className="em-container flex h-[76px] sm:h-[84px] items-center justify-between gap-4 sm:gap-6">
        {/* Left: True-Transparent Official Hike London Logo */}
        <Link href="/" className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A88F] rounded-lg">
          <HikeLondonLogo size="md" />
        </Link>

        {/* Center: Desktop Navigation with hover + click dropdowns */}
        <nav
          ref={navRef}
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-[15px] font-medium text-[#051B38]"
        >
          {/* Solutions dropdown */}
          <div
            className="relative py-4"
            onMouseEnter={() => setOpenMenu('solutions')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === 'solutions' ? null : 'solutions'))
              }
              className="inline-flex items-center gap-1.5 hover:text-[#00A88F] transition-colors"
              aria-expanded={openMenu === 'solutions'}
            >
              <span>Solutions</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-150 ${
                  openMenu === 'solutions' ? 'rotate-180 text-[#00A88F]' : ''
                }`}
              />
            </button>
            {openMenu === 'solutions' && (
              <div className="absolute left-0 top-[52px] w-[245px] rounded-2xl border border-slate-200/80 bg-white/95 backdrop-blur-xl py-2 shadow-[0_18px_40px_rgba(5,27,56,0.12)]">
                {SOLUTIONS_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpenMenu(null)}
                    className="block px-4 py-2.5 text-[14.5px] font-normal text-[#051B38] hover:bg-[#E6FAF6]/70 hover:text-[#008F7A] transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Industries dropdown */}
          <div
            className="relative py-4"
            onMouseEnter={() => setOpenMenu('industries')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === 'industries' ? null : 'industries'))
              }
              className="inline-flex items-center gap-1.5 hover:text-[#00A88F] transition-colors"
              aria-expanded={openMenu === 'industries'}
            >
              <span>Industries</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-150 ${
                  openMenu === 'industries' ? 'rotate-180 text-[#00A88F]' : ''
                }`}
              />
            </button>
            {openMenu === 'industries' && (
              <div className="absolute left-0 top-[52px] w-[255px] rounded-2xl border border-slate-200/80 bg-white/95 backdrop-blur-xl py-2 shadow-[0_18px_40px_rgba(5,27,56,0.12)]">
                {INDUSTRIES_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpenMenu(null)}
                    className="block px-4 py-2 text-[14px] font-normal text-[#051B38] hover:bg-[#E6FAF6]/70 hover:text-[#008F7A] transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Resources dropdown */}
          <div
            className="relative py-4"
            onMouseEnter={() => setOpenMenu('resources')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === 'resources' ? null : 'resources'))
              }
              className="inline-flex items-center gap-1.5 hover:text-[#00A88F] transition-colors"
              aria-expanded={openMenu === 'resources'}
            >
              <span>Resources</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-150 ${
                  openMenu === 'resources' ? 'rotate-180 text-[#00A88F]' : ''
                }`}
              />
            </button>
            {openMenu === 'resources' && (
              <div className="absolute left-0 top-[52px] w-[245px] rounded-2xl border border-slate-200/80 bg-white/95 backdrop-blur-xl py-2 shadow-[0_18px_40px_rgba(5,27,56,0.12)]">
                {RESOURCES_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpenMenu(null)}
                    className="block px-4 py-2.5 text-[14.5px] font-normal text-[#051B38] hover:bg-[#E6FAF6]/70 hover:text-[#008F7A] transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/partners"
            className={`transition-colors ${pathname === '/partners' ? 'text-[#00A88F] font-semibold' : 'hover:text-[#00A88F]'}`}
          >
            Partners
          </Link>
          <Link
            href="/pricing"
            className={`transition-colors ${pathname === '/pricing' ? 'text-[#00A88F] font-semibold' : 'hover:text-[#00A88F]'}`}
          >
            Pricing
          </Link>
        </nav>

        {/* Right: Sign In / Account + Primary Book a demo CTA */}
        <div className="hidden lg:flex items-center gap-3">
          <Link
            href="/account"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#0A356B]/20 bg-white px-4 h-[44px] text-sm font-semibold text-[#0A356B] hover:border-[#007F6B] hover:bg-[#E6FAF6]/60 hover:text-[#006958] transition-all"
          >
            <User className="h-4 w-4 text-[#007F6B]" />
            Sign In
          </Link>
          <Button
            onClick={() => openDemoModal('Only E-commerce')}
            className="h-[44px] px-6 text-[15px] rounded-xl hl-glass-hover"
          >
            Book a demo
          </Button>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-[#051B38] hover:border-[#00A88F] hover:text-[#00A88F] transition-colors"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200/80 bg-white/95 backdrop-blur-xl px-5 py-5 space-y-5 shadow-xl max-h-[82vh] overflow-y-auto">
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#00A88F]">
              Solutions
            </p>
            <div className="grid grid-cols-2 gap-2">
              {SOLUTIONS_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-[#F6FAFB] px-3 py-2.5 text-sm font-medium text-[#051B38] hover:bg-[#E6FAF6] hover:text-[#008F7A] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#00A88F]">
              Industries
            </p>
            <div className="grid grid-cols-2 gap-2">
              {INDUSTRIES_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-[#F6FAFB] px-3 py-2 text-sm text-[#051B38] hover:bg-[#E6FAF6] hover:text-[#008F7A] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#00A88F]">
              Explore &amp; Sandboxes
            </p>
            <div className="grid grid-cols-2 gap-2 text-sm font-medium">
              <Link
                href="/demo-ecommerce"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-[#E6FAF6] px-3 py-2.5 text-[#006E5E] font-semibold"
              >
                E-commerce Sandbox
              </Link>
              <Link
                href="/demo-pos"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-[#F6FAFB] px-3 py-2.5 text-[#051B38]"
              >
                POS Sandbox
              </Link>
              <Link href="/pricing" onClick={() => setMobileOpen(false)} className="rounded-lg bg-[#F6FAFB] px-3 py-2.5 text-[#051B38]">
                Pricing (60% OFF)
              </Link>
              <Link href="/partners" onClick={() => setMobileOpen(false)} className="rounded-lg bg-[#F6FAFB] px-3 py-2.5 text-[#051B38]">
                Partners
              </Link>
              <Link href="/roi-calculator" onClick={() => setMobileOpen(false)} className="rounded-lg bg-[#F6FAFB] px-3 py-2.5 text-[#051B38]">
                ROI Calculator
              </Link>
              <Link href="/blog" onClick={() => setMobileOpen(false)} className="rounded-lg bg-[#F6FAFB] px-3 py-2.5 text-[#051B38]">
                Blog
              </Link>
              <Link href="/contact" onClick={() => setMobileOpen(false)} className="rounded-lg bg-[#F6FAFB] px-3 py-2.5 text-[#051B38]">
                Contact Us
              </Link>
              <Link href="/account" onClick={() => setMobileOpen(false)} className="rounded-lg border border-[#0A356B]/20 bg-white px-3 py-2.5 text-[#0A356B] font-semibold">
                Sign In / Register
              </Link>
            </div>
          </div>

          <Button
            onClick={() => {
              setMobileOpen(false);
              openDemoModal('Only E-commerce');
            }}
            className="w-full h-12 rounded-xl text-base"
          >
            Book a demo
          </Button>
        </div>
      )}
    </header>
  );
}
