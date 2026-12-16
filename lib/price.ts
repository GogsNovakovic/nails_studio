/**
 * The shared price formatter (DS §7.7) and the duration parser (PRD §10, D6).
 * Used by `lib/fill.ts` for `{price:id}` tokens and by the price row.
 * Pure: no React, no class names, no currency sign in `content/`.
 */

import type { Price } from "@/content/prices";

/** A formatted price split for the price row: "€1–5" in Price style, the unit beside it. */
export type PriceParts = {
  readonly amount: string;
  readonly unit?: string;
};

/** A parsed duration: "+10 min" is an add-on of 10 minutes. */
export type ParsedDuration = {
  readonly minutes: number;
  readonly addOn: boolean;
};

/** Throws unless `value` is a whole number of euros, 0 or more (D8c). */
function assertAmount(value: number): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(
      `Price must be a non-negative whole number of euros, got ${String(value)}`,
    );
  }
}

/**
 * `25` → `{ amount: "€25" }`;
 * `{ min: 1, max: 5, unit: "per finger" }` → `{ amount: "€1–5", unit: "per finger" }`
 * (en dash, no spaces). Throws on a non-integer, negative or NaN amount.
 */
export function formatPriceParts(price: Price): PriceParts {
  if (typeof price === "number") {
    assertAmount(price);
    return { amount: `€${price}` };
  }
  assertAmount(price.min);
  assertAmount(price.max);
  return { amount: `€${price.min}–${price.max}`, unit: price.unit };
}

/** `25` → "€25"; the Nail Art range → "€1–5 per finger" (F3.4). */
export function formatPrice(price: Price): string {
  const { amount, unit } = formatPriceParts(price);
  return unit === undefined ? amount : `${amount} ${unit}`;
}

const DURATION = /^(\+)?([1-9]\d*) min$/;

/** "45 min" → `{ minutes: 45, addOn: false }`; "+10 min" → `{ minutes: 10, addOn: true }`. Throws otherwise. */
export function parseDuration(text: string): ParsedDuration {
  const match = DURATION.exec(text);
  if (match === null) {
    throw new SyntaxError(
      `Duration must look like "45 min" or "+10 min", got ${JSON.stringify(text)}`,
    );
  }
  return { minutes: Number(match[2]), addOn: match[1] === "+" };
}
