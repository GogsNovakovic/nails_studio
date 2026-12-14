/**
 * Price list with durations: PRD §2.1, quoted in brief §5.2, never changed.
 * Tab labels and row order are fixed. Ids are the `{price:id}` / `{time:id}`
 * token keys (brief §2).
 *
 * Data shape (DS §7.7):
 * - a fixed price is a number (`25`), turned into display text by the shared
 *   price formatter in `lib/price.ts` (T1.4);
 * - a range price is `{ min, max, unit }`; the same formatter builds the range,
 *   and the unit sits beside it;
 * - no currency sign lives in this file;
 * - minutes are stored exactly as the PRD writes them, lower case:
 *   "45 min", or "+10 min" for add-ons.
 */

export type CategoryId = "nails" | "feet" | "lashes" | "waxing";

export type PriceRange = {
  readonly min: number;
  readonly max: number;
  readonly unit: string;
};

export type Price = number | PriceRange;

/** "45 min" for a standalone treatment, "+10 min" for an add-on. */
export type Duration = `${number} min` | `+${number} min`;

export type PriceItem = {
  readonly id: `${CategoryId}.${string}`;
  readonly name: string;
  readonly price: Price;
  readonly time: Duration;
};

export type PriceCategory = {
  readonly id: CategoryId;
  /** Tab label (brief §5.8 `prices.tabs`). */
  readonly label: string;
  /** Category note, shown above the first row (`prices.nails.note`). */
  readonly note?: string;
  readonly items: readonly PriceItem[];
};

export const priceCategories = [
  {
    id: "nails",
    label: "Nails",
    note: "Every hand treatment includes a hot towel and hand cream.",
    items: [
      {
        id: "nails.file-polish",
        name: "File & Polish",
        price: 20,
        time: "20 min",
      },
      { id: "nails.manicure", name: "Manicure", price: 25, time: "30 min" },
      {
        id: "nails.shellac-manicure",
        name: "Shellac Manicure",
        price: 32,
        time: "45 min",
      },
      {
        id: "nails.shellac-polish",
        name: "Shellac Polish (no manicure)",
        price: 26,
        time: "30 min",
      },
      {
        id: "nails.biab-full-set",
        name: "BIAB Full Set",
        price: 43,
        time: "60 min",
      },
      {
        id: "nails.biab-french-tip",
        name: "BIAB with French Tip",
        price: 45,
        time: "75 min",
      },
      {
        id: "nails.acrylic-refill-normal",
        name: "Acrylic Refill, Normal Colour",
        price: 40,
        time: "60 min",
      },
      {
        id: "nails.acrylic-refill-shellac",
        name: "Acrylic Refill, Shellac",
        price: 45,
        time: "75 min",
      },
      {
        id: "nails.acrylic-full-set-normal",
        name: "Acrylic Full Set, Normal Colour",
        price: 45,
        time: "75 min",
      },
      {
        id: "nails.acrylic-full-set-shellac",
        name: "Acrylic Full Set, Shellac",
        price: 53,
        time: "90 min",
      },
      {
        id: "nails.french-tip-full-set",
        name: "French Tip Full Set",
        price: 55,
        time: "90 min",
      },
      {
        id: "nails.ombre-full-set",
        name: "Ombre Full Set",
        price: 55,
        time: "90 min",
      },
      {
        id: "nails.ombre-refill",
        name: "Ombre Refill",
        price: 45,
        time: "75 min",
      },
      { id: "nails.overlay", name: "Overlay", price: 45, time: "60 min" },
      {
        id: "nails.nail-art",
        name: "Nail Art",
        price: { min: 1, max: 5, unit: "per finger" },
        time: "+5 min",
      },
      {
        id: "nails.removal",
        name: "Gel / Acrylic Removal",
        price: 15,
        time: "20 min",
      },
      {
        id: "nails.addon-french-tips",
        name: "Add-on: French Tips",
        price: 5,
        time: "+10 min",
      },
    ],
  },
  {
    id: "feet",
    label: "Feet",
    items: [
      {
        id: "feet.file-polish",
        name: "File & Polish",
        price: 15,
        time: "20 min",
      },
      {
        id: "feet.mini-pedicure",
        name: "Mini Pedicure",
        price: 26,
        time: "30 min",
      },
      {
        id: "feet.mini-pedicure-shellac",
        name: "Mini Pedicure with Shellac",
        price: 35,
        time: "45 min",
      },
      {
        id: "feet.spa-pedicure",
        name: "Spa Pedicure",
        price: 40,
        time: "50 min",
      },
      {
        id: "feet.spa-pedicure-colour",
        name: "Spa Pedicure with Normal Colour",
        price: 45,
        time: "60 min",
      },
      {
        id: "feet.deluxe-spa-pedicure-shellac",
        name: "Deluxe Hot Towel Spa Pedicure with Shellac",
        price: 50,
        time: "75 min",
      },
      {
        id: "feet.mens-deluxe-spa-pedicure",
        name: "Men's Deluxe Spa Pedicure",
        price: 50,
        time: "60 min",
      },
      {
        id: "feet.addon-french-tips",
        name: "Add-on: French Tips",
        price: 5,
        time: "+10 min",
      },
    ],
  },
  {
    id: "lashes",
    label: "Lashes",
    items: [
      {
        id: "lashes.classic",
        name: "Classic Lashes",
        price: 50,
        time: "90 min",
      },
      {
        id: "lashes.volume-6d",
        name: "Volume Lashes (6D)",
        price: 55,
        time: "105 min",
      },
      // `faq.lash-time` says "either Russian Volume set {time:lashes.russian-10d}",
      // which relies on 10D and 14D having the same time. If they ever differ,
      // that FAQ answer must name both (brief §5.5, §8).
      {
        id: "lashes.russian-10d",
        name: "Russian Volume (10D)",
        price: 60,
        time: "120 min",
      },
      {
        id: "lashes.russian-14d",
        name: "Russian Volume (14D)",
        price: 70,
        time: "120 min",
      },
      {
        id: "lashes.mega-20d",
        name: "Mega Volume (20D)",
        price: 80,
        time: "150 min",
      },
    ],
  },
  {
    id: "waxing",
    label: "Waxing",
    items: [
      {
        id: "waxing.eyebrow-wax",
        name: "Eyebrow Wax",
        price: 10,
        time: "15 min",
      },
      { id: "waxing.lip-wax", name: "Lip Wax", price: 10, time: "10 min" },
      { id: "waxing.chin-wax", name: "Chin Wax", price: 10, time: "10 min" },
      {
        id: "waxing.underarm-wax",
        name: "Underarm Wax",
        price: 20,
        time: "15 min",
      },
      {
        id: "waxing.half-leg-wax",
        name: "Half Leg Wax",
        price: 30,
        time: "30 min",
      },
      {
        id: "waxing.full-leg-wax",
        name: "Full Leg Wax",
        price: 50,
        time: "45 min",
      },
      {
        id: "waxing.eyebrow-tint",
        name: "Eyebrow Tint",
        price: 10,
        time: "15 min",
      },
      {
        id: "waxing.eyelash-tint",
        name: "Eyelash Tint",
        price: 15,
        time: "20 min",
      },
    ],
  },
] as const satisfies readonly PriceCategory[];

/** Every price item id, the key of `{price:id}` and `{time:id}` tokens. */
export type PriceItemId =
  (typeof priceCategories)[number]["items"][number]["id"];

/** Lookup by id, for `lib/fill.ts` and the price row; unknown ids return `undefined`. */
export const priceItems: ReadonlyMap<PriceItemId, PriceItem> = new Map(
  priceCategories.flatMap((category) =>
    category.items.map((item) => [item.id, item] as const),
  ),
);
