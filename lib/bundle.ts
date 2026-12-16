/**
 * Bundle calculator logic (F4.1 to F4.4): a pure function of the selected
 * categories. Offers and copy come from `content/offers.ts` (brief §5.3).
 * The result is a discount or a hint, never 0% (F4.3, D8h).
 *
 * `line` and `hint` are the copy templates from `offerCopy`, unfilled; the
 * component passes them to `fill` (and `offerCopy.numeral` with `{ value }`).
 */

import {
  offerCopy,
  offers,
  type BundleCategory,
  type OfferId,
} from "@/content/offers";

type ResultKey = keyof typeof offerCopy.result;
type HintKey = keyof typeof offerCopy.hint;

export type BundleResult =
  | {
      readonly kind: "discount";
      readonly offerId: OfferId;
      /** Discount in percent, from `content/offers.ts`. */
      readonly value: number;
      /** Result line template, shown under the `{value}%` numeral. */
      readonly line: (typeof offerCopy.result)[ResultKey];
    }
  | {
      readonly kind: "hint";
      /** Hint template; no numeral is shown. */
      readonly hint: (typeof offerCopy.hint)[HintKey];
    };

/** Result line per offer (brief §5.3). */
const resultKeyByOffer = {
  "nails-feet": "nailsFeet",
  "nails-lashes": "nailsLashes",
  "all-three": "allThree",
} as const satisfies Record<OfferId, ResultKey>;

/** Every category that appears in an offer, so the list follows `content/offers.ts`. */
const bundleCategories: ReadonlySet<BundleCategory> = new Set(
  offers.flatMap((offer) => offer.categories),
);

/** Hint for a selection that matches no offer, keyed by nails/feet/lashes flags. */
function hintKey(selected: ReadonlySet<BundleCategory>): HintKey {
  const nails = selected.has("nails");
  const feet = selected.has("feet");
  const lashes = selected.has("lashes");
  if (!nails && !feet && !lashes) return "none";
  if (nails && !feet && !lashes) return "nails";
  if (!nails && feet && !lashes) return "feet";
  if (!nails && !feet && lashes) return "lashes";
  if (!nails && feet && lashes) return "feetLashes";
  // Only reachable if content gains a selection with no offer and no hint.
  throw new Error(
    `No offer and no hint for the selection ${[...selected].join(" + ")}`,
  );
}

/**
 * The offer whose categories equal the selection exactly (order and duplicates
 * ignored), or the hint for that selection. Throws on a category that has no
 * bundle (for example "waxing" passed past the type).
 */
export function getDiscount(selection: Iterable<BundleCategory>): BundleResult {
  const selected = new Set<BundleCategory>();
  for (const category of selection) {
    if (!bundleCategories.has(category)) {
      throw new TypeError(`Not a bundle category: ${String(category)}`);
    }
    selected.add(category);
  }

  const offer = offers.find(
    (candidate) =>
      candidate.categories.length === selected.size &&
      candidate.categories.every((category) => selected.has(category)),
  );

  if (offer !== undefined) {
    return {
      kind: "discount",
      offerId: offer.id,
      value: offer.value,
      line: offerCopy.result[resultKeyByOffer[offer.id]],
    };
  }

  return { kind: "hint", hint: offerCopy.hint[hintKey(selected)] };
}
