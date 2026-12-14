/**
 * Bundle offers: PRD §2.1, F4, brief §5.3.
 * Values are percentages; copy reads them through `{offer:id}` tokens.
 * Waxing has no bundle.
 */

import type { CategoryId } from "./prices";

export type BundleCategory = Extract<CategoryId, "nails" | "feet" | "lashes">;

export type OfferId = "nails-feet" | "nails-lashes" | "all-three";

export type Offer = {
  readonly id: OfferId;
  readonly categories: readonly BundleCategory[];
  /** Discount in percent. */
  readonly value: number;
};

export const offers = [
  { id: "nails-feet", categories: ["nails", "feet"], value: 10 },
  { id: "nails-lashes", categories: ["nails", "lashes"], value: 10 },
  { id: "all-three", categories: ["nails", "feet", "lashes"], value: 15 },
] as const satisfies readonly Offer[];

/**
 * Result copy for all eight selections (brief §5.3).
 * - In a discount state, `numeral` (`{value}%`, a runtime token) shows above the
 *   result line, and screen readers hear both as one sentence.
 * - In a hint state there is no numeral, never "0%" (F4.3).
 */
export const offerCopy = {
  numeral: "{value}%",
  hint: {
    none: "Pick two or more to see your discount.",
    nails:
      "Add feet for {offer:nails-feet}% off, or lashes for {offer:nails-lashes}% off.",
    feet: "Add nails for {offer:nails-feet}% off.",
    lashes: "Add nails for {offer:nails-lashes}% off.",
    feetLashes:
      "Feet and lashes have no bundle on their own. Add nails for {offer:all-three}% off all three.",
  },
  result: {
    nailsFeet:
      "off nails and feet. Add lashes for {offer:all-three}% off all three.",
    nailsLashes:
      "off nails and lashes. Add feet for {offer:all-three}% off all three.",
    allThree: "off nails, feet and lashes.",
  },
} as const;
