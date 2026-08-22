/**
 * Currency formatting — the app is localized to Indian Rupees (₹).
 * All monetary values are stored in INR in the database; these helpers are the
 * single source of truth for how money is rendered across the UI.
 */

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrFormatterWithPaise = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format a numeric amount as an INR currency string, e.g. 2075 → "₹2,075".
 * Accepts numbers or numeric strings (Prisma Decimals serialize as strings).
 */
export function formatINR(
  value: number | string | null | undefined,
  options?: { withPaise?: boolean },
): string {
  const num = typeof value === "string" ? Number(value) : (value ?? 0);
  const safe = Number.isFinite(num) ? num : 0;
  return options?.withPaise
    ? inrFormatterWithPaise.format(safe)
    : inrFormatter.format(safe);
}

/** The rupee symbol. */
export const RUPEE = "₹";

/**
 * Daily estimated travel cost in Indian Rupees (₹) by cost tier:
 * Tier 1 (Budget): ~₹4,500/day
 * Tier 2 (Affordable): ~₹7,500/day
 * Tier 3 (Moderate): ~₹11,500/day
 * Tier 4 (Upscale): ~₹16,500/day
 * Tier 5 (Luxury): ~₹24,000/day
 */
export const TIER_DAILY_COSTS: Record<number, number> = {
  1: 4500,
  2: 7500,
  3: 11500,
  4: 16500,
  5: 24000,
};

export function cityDailyCost(costIndex: number | null | undefined): number {
  const level = Math.min(Math.max(Math.round(costIndex ?? 3), 1), 5);
  return TIER_DAILY_COSTS[level] ?? 11500;
}

/** Render a 1–5 cost index as a realistic estimated INR daily rate, e.g. 4 → "₹16,500 / day". */
export function costTier(costIndex: number | null | undefined): string {
  const cost = cityDailyCost(costIndex);
  return `₹${cost.toLocaleString("en-IN")}/day`;
}
