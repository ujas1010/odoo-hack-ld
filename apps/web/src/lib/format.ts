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

/** The rupee symbol, for tier indicators (e.g. "₹₹₹" cost bands). */
export const RUPEE = "₹";

/** Render a 1–5 cost index as a rupee tier band, e.g. 3 → "₹₹₹". */
export function costTier(costIndex: number | null | undefined): string {
  const level = Math.min(Math.max(Math.round(costIndex ?? 2), 1), 5);
  return RUPEE.repeat(level);
}
