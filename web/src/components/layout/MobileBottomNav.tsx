'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, MonitorSmartphone, ShoppingBag, Tag, User } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Home', href: '/', icon: Home, exact: true },
  { label: 'E-com', href: '/demo-ecommerce', icon: ShoppingBag, exact: false },
  { label: 'POS', href: '/demo-pos', icon: MonitorSmartphone, exact: false },
  { label: 'Pricing', href: '/pricing', icon: Tag, exact: false },
  { label: 'Account', href: '/account', icon: User, exact: false },
];

/**
 * Clean Frosted Dock mobile bottom navigation bar (Option 1).
 * Shown only below lg (< 1024px) for effortless thumb-zone navigation across the public site.
 */
export function MobileBottomNav() {
  const pathname = usePathname() || '/';

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur-md shadow-[0_-6px_24px_rgba(6,18,36,0.06)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-[62px] max-w-lg mx-auto px-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 transition-colors ${
                active ? 'text-[#007F6B] font-semibold' : 'text-slate-500 hover:text-[#0A356B]'
              }`}
            >
              <span
                className={`absolute top-0 h-[2.5px] w-8 rounded-b-full transition-colors ${
                  active ? 'bg-[#007F6B]' : 'bg-transparent'
                }`}
              />
              <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.3 : 1.9} />
              <span className="text-[11px] leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
