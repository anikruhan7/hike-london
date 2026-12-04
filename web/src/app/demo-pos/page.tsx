'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ProductDTO } from '@shared/types';
import { calculateOrderTotals, DEFAULT_PROMO_DISCOUNT_RATE } from '@shared/math';
import { apiClient } from '@/lib/api-client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

interface CartLine {
  product: ProductDTO;
  quantity: number;
}

export default function DemoPosPage() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [vipDiscount, setVipDiscount] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [receipt, setReceipt] = useState<{
    receiptNo: string;
    total: number;
    vatIncluded: number;
    pointsEarned: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadProducts() {
    setLoading(true);
    try {
      const data = await apiClient.getProducts();
      setProducts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load live inventory');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProducts();
  }, []);

  function addToCart(product: ProductDTO) {
    setReceipt(null);
    setError(null);
    setCart((prev) => {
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
  }

  function updateQty(productId: string, delta: number) {
    setCart((prev) =>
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

  const orderMath = useMemo(
    () =>
      calculateOrderTotals(
        cart.map((l) => ({
          unitPrice: l.product.price,
          quantity: l.quantity,
          loyaltyPointsPerUnit: l.product.loyaltyPoints,
        })),
        {
          discountRate: vipDiscount ? DEFAULT_PROMO_DISCOUNT_RATE : 0,
          fulfillment: 'COLLECT',
        }
      ),
    [cart, vipDiscount]
  );

  async function handleCheckout() {
    if (cart.length === 0) return;
    setCheckingOut(true);
    setError(null);
    try {
      const tx = await apiClient.checkoutPos({
        items: cart.map((l) => ({
          productId: l.product.id,
          quantity: l.quantity,
        })),
        applyVipDiscount: vipDiscount,
        fulfillment: 'COLLECT',
        paymentMethod: 'CARD',
      });
      setReceipt({
        receiptNo: tx.receiptNo,
        total: tx.total,
        vatIncluded: tx.vatIncluded ?? orderMath.vatIncluded,
        pointsEarned: tx.pointsEarned,
      });
      setCart([]);
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <>
      <section className="w-full hl-hero-gradient text-white py-10 sm:py-12">
        <div className="em-container flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2.5">
            <Badge variant="dark">Live Interactive POS Sandbox</Badge>
            <h1 className="text-[28px] sm:text-4xl font-semibold tracking-tight">
              Hike London Interactive POS Terminal
            </h1>
            <p className="text-sm sm:text-[15px] text-[#CBD8E6] max-w-2xl leading-relaxed">
              Tap any product tile to ring up an in-store sale. Checkout updates real-time stock
              levels instantly across both your till and the{' '}
              <Link href="/demo-ecommerce" className="text-[#6CE8D2] underline font-medium">
                E-commerce Storefront Sandbox
              </Link>
              .
            </p>
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
            <Link
              href="/demo-ecommerce"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#00A88F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#008F7A] transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              Switch to E-commerce Sandbox →
            </Link>
            <div className="rounded-xl hl-glass-dark px-4 py-2.5 text-xs text-slate-200">
              <p className="font-semibold text-[#6CE8D2]">Register #01 · London Flagship</p>
              <p className="text-slate-300">Live Omnichannel Stock Sync Active</p>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full bg-[#F8FAFC] py-10 sm:py-12">
        <div className="em-container grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-start">
          {/* Product Grid */}
          <div className="lg:col-span-8">
            {loading ? (
              <div className="flex items-center justify-center py-20 text-slate-500 gap-2">
                <Loader2 className="h-5 w-5 animate-spin text-[#00A88F]" />
                Loading live store inventory...
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {products.map((p) => {
                  const inTillQty = cart.find((l) => l.product.id === p.id)?.quantity || 0;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={p.stockOnHand <= 0 || inTillQty >= p.stockOnHand}
                      onClick={() => addToCart(p)}
                      className="text-left rounded-2xl border border-slate-200/90 bg-white p-5 hover:border-[#00A88F] hover:shadow-md transition-all disabled:opacity-50"
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-[11px] text-slate-400">{p.sku}</span>
                        <Badge variant="teal">{p.stockOnHand} in stock</Badge>
                      </div>
                      <h3 className="font-semibold text-[#051B38] text-[15px] leading-snug">
                        {p.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">{p.category}</p>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-lg font-bold text-[#00A88F] tabular-nums">
                          £{p.price.toFixed(2)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                          <Award className="h-3.5 w-3.5 text-[#E05359]" /> +{p.loyaltyPoints} pts
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Live Basket Panel */}
          <Card className="lg:col-span-4 p-5 sm:p-6 space-y-5 lg:sticky lg:top-24 rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-[#00A88F]" />
                <h2 className="text-lg font-semibold text-[#051B38]">
                  Current Sale ({orderMath.totalUnits})
                </h2>
              </div>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCart([])}
                  className="text-xs text-slate-400 hover:text-[#E05359] inline-flex items-center gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Clear
                </button>
              )}
            </div>

            {receipt && (
              <div className="rounded-xl bg-[#E6FAF6] border border-[#00A88F]/35 p-4 text-sm text-[#051B38] space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#00A88F]" />
                  Sale Completed ({receipt.receiptNo})
                </p>
                <p className="text-xs text-slate-700 tabular-nums">
                  Paid £{receipt.total.toFixed(2)} (incl. £{receipt.vatIncluded.toFixed(2)} VAT) ·
                  Earned +{receipt.pointsEarned} loyalty points. Inventory synced.
                </p>
              </div>
            )}

            {cart.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-400">
                Tap any product tile to add items to the till.
              </p>
            ) : (
              <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                {cart.map((line) => (
                  <div
                    key={line.product.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#F8FAFC] border border-slate-200/70 p-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#051B38] truncate">{line.product.name}</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        £{line.product.price.toFixed(2)} each
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(line.product.id, -1)}
                        aria-label={`Decrease ${line.product.name}`}
                        className="h-8 w-8 rounded-lg border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-100"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center font-semibold tabular-nums">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={line.quantity >= line.product.stockOnHand}
                        onClick={() => updateQty(line.product.id, 1)}
                        aria-label={`Increase ${line.product.name}`}
                        className="h-8 w-8 rounded-lg border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-100 disabled:opacity-40"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* VIP 10% Toggle */}
            <div className="flex items-center justify-between rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#051B38]">
                <Sparkles className="h-4 w-4 text-[#00A88F]" />
                VIP GROUP · 10% OFF
              </span>
              <Switch checked={vipDiscount} onCheckedChange={setVipDiscount} />
            </div>

            <div className="space-y-2 border-t border-slate-200 pt-4 text-sm tabular-nums">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>£{orderMath.subtotal.toFixed(2)}</span>
              </div>
              {vipDiscount && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>VIP Discount (10%)</span>
                  <span>-£{orderMath.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-slate-500">
                <span>Includes UK VAT (20%)</span>
                <span>£{orderMath.vatIncluded.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Loyalty points earned</span>
                <span className="font-semibold text-[#00A88F]">+{orderMath.pointsEarned} pts</span>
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
              disabled={cart.length === 0 || checkingOut}
              onClick={() => void handleCheckout()}
              className="w-full h-12 text-base font-semibold rounded-xl"
            >
              {checkingOut ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Processing...
                </>
              ) : (
                `PAY £${orderMath.total.toFixed(2)}`
              )}
            </Button>
          </Card>
        </div>
      </section>
    </>
  );
}
