/**
 * Hike London API — Deterministic Commerce & Retail Mathematics Engine
 *
 * Mirrors shared/math/index.ts using exact integer-pence arithmetic (1 GBP = 100 pence)
 * so server transactions and client previews match to the exact penny.
 */

export const UK_VAT_RATE = 0.2;
export const UK_STANDARD_DELIVERY_GBP = 4.95;
export const DEFAULT_PROMO_DISCOUNT_RATE = 0.1;
export const WEEKS_PER_YEAR = 52;
export const MONTHS_PER_YEAR = 12;
export const WEEKS_PER_MONTH = WEEKS_PER_YEAR / MONTHS_PER_YEAR;
export const UK_RETAIL_HOURLY_RATE_GBP = 16;

export function toPence(amountGbp: number): number {
  if (!Number.isFinite(amountGbp)) return 0;
  return Math.round(amountGbp * 100);
}

export function fromPence(pence: number): number {
  if (!Number.isFinite(pence)) return 0;
  return Math.round(pence) / 100;
}

export function roundCurrency(amountGbp: number): number {
  return fromPence(toPence(amountGbp));
}

export interface OrderMathLineInput {
  unitPrice: number;
  quantity: number;
  loyaltyPointsPerUnit?: number;
}

export interface OrderMathOptions {
  discountRate?: number;
  fulfillment?: 'COLLECT' | 'DELIVERY';
  deliveryFeeGbp?: number;
}

export interface OrderMathResult {
  totalUnits: number;
  subtotal: number;
  discount: number;
  shippingFee: number;
  vatIncluded: number;
  total: number;
  pointsEarned: number;
}

export function calculateOrderTotals(
  lines: OrderMathLineInput[],
  options: OrderMathOptions = {}
): OrderMathResult {
  const discountRate = Math.min(Math.max(options.discountRate ?? 0, 0), 1);
  const fulfillment = options.fulfillment ?? 'COLLECT';
  const deliveryFeePence = toPence(options.deliveryFeeGbp ?? UK_STANDARD_DELIVERY_GBP);

  let totalUnits = 0;
  let subtotalPence = 0;
  let pointsEarned = 0;

  for (const line of lines) {
    const qty = Math.max(0, Math.floor(line.quantity));
    if (qty === 0) continue;
    totalUnits += qty;
    subtotalPence += toPence(line.unitPrice) * qty;
    pointsEarned += Math.max(0, Math.floor(line.loyaltyPointsPerUnit ?? 0)) * qty;
  }

  const discountPence = Math.round(subtotalPence * discountRate);
  const discountedSubtotalPence = Math.max(0, subtotalPence - discountPence);
  const shippingPence = fulfillment === 'DELIVERY' && subtotalPence > 0 ? deliveryFeePence : 0;
  const totalPence = discountedSubtotalPence + shippingPence;
  const vatIncludedPence = Math.round((totalPence * UK_VAT_RATE) / (1 + UK_VAT_RATE));

  return {
    totalUnits,
    subtotal: fromPence(subtotalPence),
    discount: fromPence(discountPence),
    shippingFee: fromPence(shippingPence),
    vatIncluded: fromPence(vatIncludedPence),
    total: fromPence(totalPence),
    pointsEarned,
  };
}

export interface RoiModelInput {
  storeCount: number;
  monthlyOrders: number;
  staffHoursWeekly: number;
  averageOrderValue: number;
}

export interface RoiModelOutput {
  monthlyHoursSaved: number;
  annualLaborSavings: number;
  projectedRevenueLift: number;
  totalAnnualImpact: number;
  estimatedPaybackWeeks: number;
  annualSoftwareCost: number;
  roiMultiple: number;
  liftPercent: number;
}

export function calculateRetailRoi(input: RoiModelInput): RoiModelOutput {
  const storeCount = Math.min(Math.max(Math.round(input.storeCount), 1), 200);
  const monthlyOrders = Math.min(Math.max(Math.round(input.monthlyOrders), 50), 500000);
  const staffHoursWeekly = Math.min(Math.max(input.staffHoursWeekly, 1), 200);
  const averageOrderValue = Math.min(Math.max(input.averageOrderValue, 5), 50000);

  const currentMonthlyAdminHours = staffHoursWeekly * WEEKS_PER_MONTH;
  const automationEfficiency = Math.min(0.75, 0.55 + (storeCount - 1) * 0.02);
  const interStoreSyncBonusHours = Math.min(storeCount - 1, 15) * 6;
  const monthlyHoursSaved = Math.round(
    currentMonthlyAdminHours * automationEfficiency + interStoreSyncBonusHours
  );

  const annualLaborSavings = Math.round(
    monthlyHoursSaved * MONTHS_PER_YEAR * UK_RETAIL_HOURLY_RATE_GBP
  );

  const liftRate = Math.min(0.095, 0.06 + Math.log2(storeCount) * 0.011);
  const annualGrossRevenue = monthlyOrders * averageOrderValue * MONTHS_PER_YEAR;
  const projectedRevenueLift = Math.round(annualGrossRevenue * liftRate);

  const totalAnnualImpact = annualLaborSavings + projectedRevenueLift;

  const monthlySoftwareCost =
    storeCount === 1 ? 105 : storeCount <= 3 ? 150 : 150 + (storeCount - 3) * 45;
  const annualSoftwareCost = monthlySoftwareCost * MONTHS_PER_YEAR;

  const estimatedPaybackWeeks = Math.max(
    1,
    Math.ceil((annualSoftwareCost / Math.max(totalAnnualImpact, 1)) * WEEKS_PER_YEAR)
  );

  const roiMultiple = Number((totalAnnualImpact / Math.max(annualSoftwareCost, 1)).toFixed(1));

  return {
    monthlyHoursSaved,
    annualLaborSavings,
    projectedRevenueLift,
    totalAnnualImpact,
    estimatedPaybackWeeks,
    annualSoftwareCost,
    roiMultiple,
    liftPercent: Number((liftRate * 100).toFixed(1)),
  };
}
