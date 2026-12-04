/**
 * Hike London — Deterministic Commerce & Retail Mathematics Engine
 *
 * Uses exact integer-pence arithmetic (1 GBP = 100 pence) to eliminate
 * IEEE-754 floating-point drift across checkout totals, discounts, shipping,
 * VAT breakdowns, pricing savings, and multi-store ROI estimation.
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

export function formatGbp(amountGbp: number, includeDecimals = true): string {
  const safe = roundCurrency(amountGbp);
  if (!includeDecimals && Number.isInteger(safe)) {
    return safe.toLocaleString('en-GB');
  }
  return safe.toLocaleString('en-GB', {
    minimumFractionDigits: Number.isInteger(safe) && !includeDecimals ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export function formatCompactPrice(amountGbp: number): string {
  const safe = roundCurrency(amountGbp);
  return Number.isInteger(safe)
    ? safe.toLocaleString('en-GB')
    : safe.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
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

/**
 * Computes exact order totals using integer-pence arithmetic.
 * Guarantees subtotal - discount + shippingFee === total to the penny.
 */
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

  // UK prices include 20% VAT: VAT portion = total * (r / (1 + r)) = total / 6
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

export interface PricingSavingsResult {
  savingsAmount: number;
  discountPercent: number;
}

export function calculatePricingSavings(
  originalPrice: number,
  salePrice: number
): PricingSavingsResult {
  const origPence = Math.max(0, toPence(originalPrice));
  const salePence = Math.max(0, toPence(salePrice));
  if (origPence <= 0 || salePence >= origPence) {
    return { savingsAmount: 0, discountPercent: 0 };
  }
  const savingsPence = origPence - salePence;
  const discountPercent = Math.round((savingsPence / origPence) * 100);
  return {
    savingsAmount: fromPence(savingsPence),
    discountPercent,
  };
}

export function calculateLifetimeBreakEvenMonths(
  lifetimePrice: number,
  monthlyPrice: number
): number {
  if (monthlyPrice <= 0 || lifetimePrice <= 0) return 0;
  return Number((lifetimePrice / monthlyPrice).toFixed(1));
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

/**
 * Bounded, monotonic retail ROI estimation model aligned with Hike London 60% OFF plans:
 * - Pack 03 Business Pro (1 store): £105/mo
 * - Pack 04 Elite (2-3 stores): £150/mo
 * - Multi-branch scale (4+ stores): £150/mo + £45/mo per additional store
 */
export function calculateRetailRoi(input: RoiModelInput): RoiModelOutput {
  const storeCount = Math.min(Math.max(Math.round(input.storeCount), 1), 200);
  const monthlyOrders = Math.min(Math.max(Math.round(input.monthlyOrders), 50), 500000);
  const staffHoursWeekly = Math.min(Math.max(input.staffHoursWeekly, 1), 200);
  const averageOrderValue = Math.min(Math.max(input.averageOrderValue, 5), 50000);

  // Automation saves 55% of manual admin hours for 1 store, scaling up to 75% for multi-branch chains
  const currentMonthlyAdminHours = staffHoursWeekly * WEEKS_PER_MONTH;
  const automationEfficiency = Math.min(0.75, 0.55 + (storeCount - 1) * 0.02);
  const interStoreSyncBonusHours = Math.min(storeCount - 1, 15) * 6;
  const monthlyHoursSaved = Math.round(
    currentMonthlyAdminHours * automationEfficiency + interStoreSyncBonusHours
  );

  const annualLaborSavings = Math.round(
    monthlyHoursSaved * MONTHS_PER_YEAR * UK_RETAIL_HOURLY_RATE_GBP
  );

  // Diminishing-returns omnichannel conversion lift: 6.0% base up to 9.5% cap via log2(stores)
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

export interface PasswordStrengthResult {
  score: number;
  maxScore: number;
  isValid: boolean;
  entropyBits: number;
  label: 'Weak' | 'Fair' | 'Strong' | 'Very strong';
  checks: {
    length: boolean;
    englishOnly: boolean;
    upper: boolean;
    lower: boolean;
    number: boolean;
    special: boolean;
  };
}

const ENGLISH_PASSWORD_REGEX = /^[A-Za-z0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]+$/;

/**
 * Evaluates password against Hike London security policy:
 * - 6 to 20 characters
 * - English ASCII characters only (no spaces or non-English scripts)
 * - At least 1 uppercase letter (A-Z)
 * - At least 1 lowercase letter (a-z)
 * - At least 1 number (0-9)
 */
export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    length: password.length >= 6 && password.length <= 20,
    englishOnly: password.length > 0 && ENGLISH_PASSWORD_REGEX.test(password),
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  let charsetSize = 0;
  if (checks.lower) charsetSize += 26;
  if (checks.upper) charsetSize += 26;
  if (checks.number) charsetSize += 10;
  if (checks.special) charsetSize += 32;

  const entropyBits =
    password.length > 0 && charsetSize > 0
      ? Math.round(password.length * Math.log2(charsetSize))
      : 0;

  const requiredChecks = [
    checks.length,
    checks.englishOnly,
    checks.upper,
    checks.lower,
    checks.number,
  ];
  const isValid = requiredChecks.every(Boolean);

  let score = 0;
  if (checks.length && checks.englishOnly) score += 1;
  if (checks.upper && checks.lower) score += 1;
  if (checks.number) score += 1;
  if (isValid && (password.length >= 10 || checks.special)) score += 1;

  const label: PasswordStrengthResult['label'] =
    score <= 1 ? 'Weak' : score === 2 ? 'Fair' : score === 3 ? 'Strong' : 'Very strong';

  return { score, maxScore: 4, isValid, entropyBits, label, checks };
}

export function generateSuggestedPassword(seedIndex = 0): string {
  const words = ['Hike', 'London', 'Retail', 'Swift', 'Apex', 'Bright', 'Prime', 'Cloud'];
  const tails = ['Store', 'Shop', 'Desk', 'Hub', 'Flow', 'Peak', 'Core', 'Link'];
  const w = words[Math.abs(seedIndex) % words.length];
  const t = tails[Math.abs(seedIndex * 3 + 1) % tails.length];
  const digits = 24 + ((Math.abs(seedIndex) * 17 + 41) % 75);
  return `${w}${digits}${t}`;
}
