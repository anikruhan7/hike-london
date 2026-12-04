'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  CheckCircle2,
  Heart,
  Loader2,
  Minus,
  MonitorSmartphone,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type { ProductDTO } from '@shared/types';
import {
  calculateOrderTotals,
  DEFAULT_PROMO_DISCOUNT_RATE,
  UK_STANDARD_DELIVERY_GBP,
} from '@shared/math';
import { apiClient } from '@/lib/api-client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface BagLine {
  product: ProductDTO;
  quantity: number;
}

const CATEGORY_STYLES: Record<string, { gradient: string; accent: string }> = {
  Beauty: { gradient: 'from-[#F1F5F9] to-[#E2ECF4]', accent: 'text-[#0A356B]' },
  'Food & Gourmet': { gradient: 'from-[#F0FAF8] to-[#E2F2EF]', accent: 'text-[#006E5E]' },
  Catering: { gradient: 'from-[#F1F5F9] to-[#E6EEF5]', accent: 'text-[#051B38]' },
  Apparel: { gradient: 'from-[#EEF2F7] to-[#E2E8F0]', accent: 'text-[#0A356B]' },
  Footwear: { gradient: 'from-[#F1F5F9] to-[#E2E8F0]', accent: 'text-[#051B38]' },
  Homeware: { gradient: 'from-[#F0FAF8] to-[#E8EFF5]', accent: 'text-[#006E5E]' },
  Gifts: { gradient: 'from-[#F1F5F9] to-[#E6EEF5]', accent: 'text-[#0A356B]' },
  Outdoors: { gradient: 'from-[#F0FAF8] to-[#E2ECF4]', accent: 'text-[#006E5E]' },
};

export default function DemoEcommercePage() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [bag, setBag] = useState<BagLine[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [fulfillment, setFulfillment] = useState<'COLLECT' | 'DELIVERY'>('COLLECT');
  const [promoInput, setPromoInput] = useState('EASY10');
  const [promoApplied, setPromoApplied] = useState(true);
  const [promoNotice, setPromoNotice] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState<{
    receiptNo: string;
    total: number;
    vatIncluded: number;
    pointsEarned: number;
    fulfillment: 'COLLECT' | 'DELIVERY';
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadCatalog() {
    setLoading(true);
    try {
      const data = await apiClient.getProducts();
      setProducts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load storefront catalog');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadCatalog();
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setBagOpen(false);
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  function toggleWishlist(id: string) {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function addToBag(product: ProductDTO) {
    setOrderConfirmation(null);
    setError(null);
    setBag((prev) => {
      const existing = prev.find((l) => l.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stockOnHand) return prev;
        return prev.map((l) =>
          l.product.id === product.id ? { ...l, quantity: l.quantity + 1 } : l
        );
      }
      if (product.stockOnHand <= 0) return prev;
      return [...prev, { product, quantity: 1 }];
    });
    setBagOpen(true);
  }

  function updateQty(productId: string, delta: number) {
    setBag((prev) =>
      prev
        .map((l) =>
          l.product.id === productId
            ? {
                ...l,
                quantity: Math.min(l.product.stockOnHand, l.quantity + delta),
              }
            : l
        )
        .filter((l) => l.quantity > 0)
    );
  }

  function handleApplyPromo() {
    const code = promoInput.trim().toUpperCase();
    if (code === 'EASY10') {
      setPromoApplied(true);
      setPromoNotice('Promo code EASY10 applied (10% off subtotal).');
    } else if (!code) {
      setPromoApplied(false);
      setPromoNotice('Promo code removed.');
    } else {
      setPromoApplied(false);
      setPromoNotice('Invalid code. Try EASY10 for 10% off.');
    }
  }

  const orderMath = useMemo(
    () =>
      calculateOrderTotals(
        bag.map((l) => ({
          unitPrice: l.product.price,
          quantity: l.quantity,
          loyaltyPointsPerUnit: l.product.loyaltyPoints,
        })),
        {
          discountRate: promoApplied ? DEFAULT_PROMO_DISCOUNT_RATE : 0,
          fulfillment,
          deliveryFeeGbp: UK_STANDARD_DELIVERY_GBP,
        }
      ),
    [bag, promoApplied, fulfillment]
  );

  async function handleCheckout() {
    if (bag.length === 0) return;
    setCheckingOut(true);
    setError(null);
    try {
      const tx = await apiClient.checkoutPos({
        items: bag.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
        applyVipDiscount: promoApplied,
        fulfillment,
        paymentMethod: 'CARD',
      });
      setOrderConfirmation({
        receiptNo: tx.receiptNo,
        total: tx.total,
        vatIncluded: tx.vatIncluded ?? orderMath.vatIncluded,
        pointsEarned: tx.pointsEarned,
        fulfillment,
      });
      setBag([]);
      setBagOpen(false);
      await loadCatalog();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <>
      {/* Storefront Sandbox Header + Switcher */}
      <section className="w-full hl-hero-gradient text-white py-10 sm:py-12">
        <div className="em-container space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="dark">Live E-commerce Storefront Sandbox</Badge>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-300">
                  ● Real-Time Inventory Sync Active
                </span>
              </div>
              <h1 className="text-[28px] sm:text-4xl font-semibold tracking-tight">
                Hike London Online Storefront Demo
              </h1>
              <p className="text-sm sm:text-[15px] text-[#CBD8E6] max-w-2xl leading-relaxed">
                Experience how customers browse, apply promo codes, pick Click &amp; Collect or UK
                Delivery, and check out online. Every order updates live stock shared with the{' '}
                <Link href="/demo-pos" className="text-[#6CE8D2] underline font-medium">
                  POS Terminal Sandbox
                </Link>
                .
              </p>
            </div>

            {/* Sandbox Switcher */}
            <div className="shrink-0">
              <Link
                href="/demo-pos"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
              >
                <MonitorSmartphone className="h-4 w-4 text-[#6CE8D2]" />
                Switch to In-Store POS →
              </Link>
            </div>
          </div>

          {/* Storefront Search + Bag Toolbar */}
          <div className="rounded-2xl hl-glass-dark p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search beauty, food, catering, apparel or SKU..."
                className="w-full h-11 rounded-xl bg-white pl-10 pr-4 text-sm text-[#051B38] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00A88F]"
              />
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2.5 text-xs font-medium text-slate-200">
                <Heart className="h-4 w-4 text-rose-400" />
                Saved ({wishlist.length})
              </span>
              <Button
                variant="teal"
                onClick={() => setBagOpen(true)}
                className="h-11 px-4 text-sm font-semibold rounded-xl"
              >
                <ShoppingBag className="h-4 w-4" />
                Shopping Bag ({orderMath.totalUnits})
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Storefront Catalog Grid */}
      <section className="w-full bg-[#F8FAFC] py-10 min-h-[520px]">
        <div className="em-container space-y-6">
          {/* Promo Strip */}
          <div className="rounded-2xl hl-sidebar-gradient p-4 sm:p-5 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-sm">
            <div className="flex items-start sm:items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl hl-ai-icon-dark">
                <Sparkles className="h-5 w-5 text-[#6CE8D2]" />
              </span>
              <div>
                <p className="text-sm font-semibold">
                  Free Click &amp; Collect Ready in 15 Minutes · Use Code{' '}
                  <code className="rounded bg-white/15 px-1.5 py-0.5 text-[#6CE8D2]">EASY10</code>{' '}
                  for 10% OFF
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  Earn unified Hike London loyalty points usable both online and in-store.
                </p>
              </div>
            </div>
            <Badge variant="dark" className="w-fit shrink-0">
              Live Multi-Channel Stock
            </Badge>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#061224] text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-[#00A88F] hover:text-[#00A88F]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {orderConfirmation && (
            <div className="rounded-2xl bg-[#E6FAF6] border border-[#00A88F]/35 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-[#00A88F] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#051B38]">
                    Online Order Confirmed · #{orderConfirmation.receiptNo}
                  </p>
                  <p className="text-xs text-slate-700 mt-0.5 tabular-nums">
                    Paid £{orderConfirmation.total.toFixed(2)} (incl. £
                    {orderConfirmation.vatIncluded.toFixed(2)} VAT ·{' '}
                    {orderConfirmation.fulfillment === 'COLLECT'
                      ? 'Click & Collect'
                      : 'Tracked UK Delivery'}
                    ) · Earned +{orderConfirmation.pointsEarned} loyalty points. Stock updated
                    across all channels.
                  </p>
                </div>
              </div>
              <Link
                href="/demo-pos"
                className="text-xs font-semibold text-[#006E5E] underline shrink-0"
              >
                Verify synced stock in POS →
              </Link>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-20 text-slate-500 gap-2">
              <Loader2 className="h-5 w-5 animate-spin text-[#00A88F]" />
              Loading live online catalog...
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {filteredProducts.map((p) => {
                const style = CATEGORY_STYLES[p.category] || {
                  gradient: 'from-slate-500/12 to-teal-500/18',
                  accent: 'text-[#051B38]',
                };
                const liked = wishlist.includes(p.id);
                const inBagQty = bag.find((l) => l.product.id === p.id)?.quantity || 0;

                return (
                  <Card
                    key={p.id}
                    className="group overflow-hidden rounded-2xl border-slate-200/90 bg-white flex flex-col justify-between hl-glass-hover hover:-translate-y-1 hover:shadow-xl hover:border-[#00A88F]/50"
                  >
                    <div>
                      <div
                        className={`h-44 w-full bg-gradient-to-br ${style.gradient} p-4 flex flex-col justify-between relative`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${style.accent}`}
                          >
                            {p.category}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(p.id)}
                            aria-label={`Save ${p.name}`}
                            className="h-8 w-8 rounded-full bg-white/90 flex items-center justify-center shadow-sm hover:scale-110 transition-transform"
                          >
                            <Heart
                              className={`h-4 w-4 ${
                                liked ? 'fill-[#E05359] text-[#E05359]' : 'text-slate-400'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="text-center my-auto">
                          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/95 shadow-sm text-[#051B38] font-bold text-xs">
                            {p.category.slice(0, 4).toUpperCase()}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[10.5px]">
                          <span className="font-mono text-slate-600">{p.sku}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 font-semibold tabular-nums ${
                              p.stockOnHand > 5
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {p.stockOnHand} available
                          </span>
                        </div>
                      </div>

                      <div className="p-5 space-y-2">
                        <h3 className="font-semibold text-[#051B38] text-[15.5px] leading-snug">
                          {p.name}
                        </h3>
                        <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Award className="h-3.5 w-3.5 text-[#00A88F]" />
                          Earn +{p.loyaltyPoints} loyalty points
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
                      <span className="text-xl font-bold text-[#051B38] tabular-nums">
                        £{p.price.toFixed(2)}
                      </span>
                      <Button
                        variant={inBagQty > 0 ? 'teal' : 'default'}
                        disabled={p.stockOnHand <= 0 || inBagQty >= p.stockOnHand}
                        onClick={() => addToBag(p)}
                        className="h-9 px-3.5 text-xs font-semibold rounded-xl"
                      >
                        {p.stockOnHand <= 0
                          ? 'Out of Stock'
                          : inBagQty > 0
                            ? `In Bag (${inBagQty}) +`
                            : 'Add to Bag'}
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Slide-Over Shopping Bag & Express Web Checkout Drawer */}
      {bagOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
          className="fixed inset-0 z-50 flex justify-end bg-[#040C18]/65 backdrop-blur-xs overscroll-contain"
          onClick={() => setBagOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white h-[100svh] shadow-2xl flex flex-col overscroll-contain"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 sm:px-6 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-[#00A88F]" />
                <h2 className="text-lg font-semibold text-[#051B38]">
                  Your Online Bag ({orderMath.totalUnits})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close shopping bag"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              {bag.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <ShoppingBag className="h-10 w-10 text-slate-300 mx-auto" />
                  <p className="text-sm text-slate-500">Your shopping bag is empty.</p>
                  <Button variant="outline" onClick={() => setBagOpen(false)}>
                    Continue browsing products
                  </Button>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {bag.map((line) => (
                      <div
                        key={line.product.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#051B38] truncate">
                            {line.product.name}
                          </p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            £{line.product.price.toFixed(2)} each · +{line.product.loyaltyPoints} pts
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateQty(line.product.id, -1)}
                            aria-label={`Decrease quantity for ${line.product.name}`}
                            className="h-8 w-8 rounded-lg border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-100"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-sm font-semibold tabular-nums">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={line.quantity >= line.product.stockOnHand}
                            onClick={() => updateQty(line.product.id, 1)}
                            aria-label={`Increase quantity for ${line.product.name}`}
                            className="h-8 w-8 rounded-lg border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-100 disabled:opacity-40"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setBag([])}
                      className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Clear bag
                    </button>
                  </div>

                  {/* Fulfillment Toggle */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Fulfillment Method
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setFulfillment('COLLECT')}
                        className={`rounded-xl border p-3 text-left text-xs transition-all ${
                          fulfillment === 'COLLECT'
                            ? 'border-[#00A88F] bg-[#E6FAF6] text-[#051B38]'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        <Store className="h-4 w-4 text-[#00A88F] mb-1" />
                        <p className="font-semibold">Click &amp; Collect</p>
                        <p className="text-[11px] text-slate-500">Free · 15 mins</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setFulfillment('DELIVERY')}
                        className={`rounded-xl border p-3 text-left text-xs transition-all ${
                          fulfillment === 'DELIVERY'
                            ? 'border-[#00A88F] bg-[#E6FAF6] text-[#051B38]'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        <Truck className="h-4 w-4 text-[#00A88F] mb-1" />
                        <p className="font-semibold">UK Delivery</p>
                        <p className="text-[11px] text-slate-500">
                          £{UK_STANDARD_DELIVERY_GBP.toFixed(2)} · Next day
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Promo Code */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1">
                      <Tag className="h-3.5 w-3.5 text-[#00A88F]" /> Promo Code
                    </label>
                    <div className="flex gap-2">
                      <Input
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="EASY10"
                        className="h-10"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleApplyPromo}
                        className="h-10 shrink-0"
                      >
                        {promoApplied ? 'Applied ✓' : 'Apply'}
                      </Button>
                    </div>
                    {promoNotice && (
                      <p className="text-[11.5px] text-slate-600">{promoNotice}</p>
                    )}
                  </div>
                </>
              )}
            </div>

            {bag.length > 0 && (
              <div className="border-t border-slate-200 p-5 sm:p-6 bg-[#F8FAFC] space-y-3">
                <div className="space-y-1.5 text-sm tabular-nums">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span>£{orderMath.subtotal.toFixed(2)}</span>
                  </div>
                  {promoApplied && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>Promo EASY10 (10% OFF)</span>
                      <span>-£{orderMath.discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-600">
                    <span>{fulfillment === 'COLLECT' ? 'Click & Collect' : 'UK Delivery'}</span>
                    <span>
                      {orderMath.shippingFee === 0 ? 'FREE' : `£${orderMath.shippingFee.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Includes UK VAT (20%)</span>
                    <span>£{orderMath.vatIncluded.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Loyalty Points Earned</span>
                    <span className="font-semibold text-[#00A88F]">
                      +{orderMath.pointsEarned} pts
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-[#051B38] pt-2 border-t border-slate-200">
                    <span>Total</span>
                    <span>£{orderMath.total.toFixed(2)}</span>
                  </div>
                </div>

                {error && (
                  <p className="rounded-lg bg-rose-50 border border-rose-200 p-2.5 text-xs text-rose-700">
                    {error}
                  </p>
                )}

                <Button
                  variant="teal"
                  disabled={checkingOut}
                  onClick={() => void handleCheckout()}
                  className="w-full h-12 text-base font-semibold rounded-xl"
                >
                  {checkingOut ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Processing Web Order...
                    </>
                  ) : (
                    `Place Online Order · £${orderMath.total.toFixed(2)}`
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
