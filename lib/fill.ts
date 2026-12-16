/**
 * Copy tokens (brief §2 item 3, §9 P1; Tech §2; PRD §10 D4, D6).
 *
 * - Content tokens come from `content/`: `{price:id}` (the shared formatter),
 *   `{time:id}` (the stored minutes, verbatim), `{offer:id}` (the percentage)
 *   and `{phone}` (`studio.phoneDisplay`).
 * - Every other `{name}` is a runtime token read from the map the caller
 *   passes; names may contain dots (`{cs.lh.performance}`).
 * - Throws on an unknown kind, an unknown content id, a missing runtime key or
 *   a role id (`fromItem`, `shortestItem`, `longestItem`) left unreplaced.
 *
 * `fill` and `fillParts` share one single-pass tokenizer, so `fill` is always
 * the join of `fillParts`. Pure: no React and no class names (Tailwind does not
 * scan `lib/`); the markup for kept tokens and meta dots lives in `components/`.
 */

import { offers } from "@/content/offers";
import {
  priceCategories,
  priceItems,
  type CategoryId,
  type PriceItem,
  type PriceItemId,
} from "@/content/prices";
import { studio } from "@/content/studio";

import { formatPrice, parseDuration } from "./price";

/** Values for runtime tokens (`{day}`, `{value}`, `{cs.*}`, …). */
export type Runtime = Readonly<Record<string, string | number>>;

/** Tokens `fillParts` can keep as their own segment. */
export type KeepToken = "phone";

export type FillPart =
  | { readonly kind: "text"; readonly text: string }
  | {
      readonly kind: "token";
      readonly token: KeepToken;
      readonly text: string;
    };

export type FillPartsOptions = {
  /** Tokens returned as their own segment, filled, so a component can wrap them (the `tel:` link in `faq.more`). */
  readonly keep?: readonly KeepToken[];
};

/** Role ids in `services.meta`, replaced by `withDerivedIds` before filling. */
export type RoleId = "fromItem" | "shortestItem" | "longestItem";

const ROLE_IDS: readonly string[] = [
  "fromItem",
  "shortestItem",
  "longestItem",
] satisfies readonly RoleId[];

/** `{` + anything but braces + `}`; text outside tokens is copied as it is. */
const TOKEN = /\{([^{}]*)\}/g;

type Segment =
  | { readonly kind: "text"; readonly text: string }
  | { readonly kind: "token"; readonly body: string };

/** The one tokenizer: text and token bodies, in order. */
function tokenize(text: string): Segment[] {
  const segments: Segment[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const start = match.index;
    if (start > last) {
      segments.push({ kind: "text", text: text.slice(last, start) });
    }
    segments.push({ kind: "token", body: match[1] });
    last = start + match[0].length;
  }
  if (last < text.length) {
    segments.push({ kind: "text", text: text.slice(last) });
  }
  return segments;
}

function priceItem(id: string, body: string): PriceItem {
  if (ROLE_IDS.includes(id)) {
    throw new Error(
      `Role id left in {${body}}: run withDerivedIds before fill (brief §2 item 3)`,
    );
  }
  const item = priceItems.get(id as PriceItemId);
  if (item === undefined) {
    throw new Error(`Unknown content id in {${body}}: no price item "${id}"`);
  }
  return item;
}

/** Resolves one token body to its text. */
function resolve(body: string, runtime: Runtime): string {
  const colon = body.indexOf(":");
  if (colon !== -1) {
    const kind = body.slice(0, colon);
    const id = body.slice(colon + 1);
    switch (kind) {
      case "price":
        return formatPrice(priceItem(id, body).price);
      case "time":
        return priceItem(id, body).time;
      case "offer": {
        const offer = offers.find((candidate) => candidate.id === id);
        if (offer === undefined) {
          throw new Error(`Unknown content id in {${body}}: no offer "${id}"`);
        }
        return String(offer.value);
      }
      default:
        throw new Error(
          `Unknown token kind in {${body}}: expected price, time or offer`,
        );
    }
  }
  if (body === "phone") return studio.phoneDisplay;
  if (!Object.hasOwn(runtime, body)) {
    throw new Error(`Missing runtime value for {${body}}`);
  }
  return String(runtime[body]);
}

/**
 * Fills `text` and returns it as segments. Kept tokens become their own
 * `token` segment; everything else is merged into `text` segments, and empty
 * text is dropped. Joining every `text` gives `fill(text, runtime)`.
 */
export function fillParts(
  text: string,
  runtime: Runtime = {},
  options: FillPartsOptions = {},
): FillPart[] {
  const keep: readonly string[] = options.keep ?? [];
  const parts: FillPart[] = [];
  let pending = "";
  for (const segment of tokenize(text)) {
    if (segment.kind === "text") {
      pending += segment.text;
      continue;
    }
    const filled = resolve(segment.body, runtime);
    if (keep.includes(segment.body)) {
      if (pending !== "") parts.push({ kind: "text", text: pending });
      pending = "";
      parts.push({
        kind: "token",
        token: segment.body as KeepToken,
        text: filled,
      });
    } else {
      pending += filled;
    }
  }
  if (pending !== "") parts.push({ kind: "text", text: pending });
  return parts;
}

/** Fills every token in `text` (brief §2 item 3). */
export function fill(text: string, runtime: Runtime = {}): string {
  return fillParts(text, runtime)
    .map((part) => part.text)
    .join("");
}

/* ------------------------------------------------------------------------ */
/* Derived ids (brief §2 item 3, §4.3, §5.8 `services.meta`)                 */
/* ------------------------------------------------------------------------ */

function categoryItems(categoryId: CategoryId): readonly PriceItem[] {
  const category = priceCategories.find(
    (candidate) => candidate.id === categoryId,
  );
  if (category === undefined) {
    throw new Error(`Unknown category "${String(categoryId)}"`);
  }
  return category.items;
}

/** Items that are booked on their own: their time has no leading "+". */
export function standaloneItems(
  items: readonly PriceItem[],
): readonly PriceItem[] {
  return items.filter((item) => !parseDuration(item.time).addOn);
}

/** First item in menu order with the lowest `score`; throws if there is none. */
function firstBy(
  items: readonly PriceItem[],
  score: (item: PriceItem) => number,
  role: RoleId,
): PriceItem["id"] {
  const candidates = standaloneItems(items);
  let best: PriceItem | undefined;
  let bestScore = Number.POSITIVE_INFINITY;
  for (const item of candidates) {
    const value = score(item);
    // Strictly lower, so a tie keeps the earlier item (D8e).
    if (value < bestScore) {
      best = item;
      bestScore = value;
    }
  }
  if (best === undefined) {
    throw new Error(`No standalone item for ${role}`);
  }
  return best.id;
}

/**
 * The standalone item with the lowest price, for "From {price:fromItem}".
 * Ties go to the first in menu order. Throws if a standalone item has a range
 * price, until the spec says how a range counts (D8d).
 */
export function fromItem(items: readonly PriceItem[]): PriceItem["id"] {
  return firstBy(
    items,
    (item) => {
      if (typeof item.price !== "number") {
        throw new Error(
          `fromItem cannot rank the range price of ${item.id} (D8d)`,
        );
      }
      return item.price;
    },
    "fromItem",
  );
}

/** The standalone item with the shortest time; ties go to the first in menu order. */
export function shortestItem(items: readonly PriceItem[]): PriceItem["id"] {
  return firstBy(
    items,
    (item) => parseDuration(item.time).minutes,
    "shortestItem",
  );
}

/** The standalone item with the longest time; ties go to the first in menu order. */
export function longestItem(items: readonly PriceItem[]): PriceItem["id"] {
  return firstBy(
    items,
    (item) => -parseDuration(item.time).minutes,
    "longestItem",
  );
}

const selectors = {
  fromItem,
  shortestItem,
  longestItem,
} as const satisfies Record<
  RoleId,
  (items: readonly PriceItem[]) => PriceItem["id"]
>;

/**
 * Replaces the role ids in `{price:role}` and `{time:role}` tokens with the
 * real item ids of `categoryId`, so the result can go to `fill`. Selectors run
 * only for the roles the text uses.
 */
export function withDerivedIds(text: string, categoryId: CategoryId): string {
  const items = categoryItems(categoryId);
  return text.replace(TOKEN, (token, body: string) => {
    const colon = body.indexOf(":");
    if (colon === -1) return token;
    const kind = body.slice(0, colon);
    const id = body.slice(colon + 1);
    if ((kind !== "price" && kind !== "time") || !ROLE_IDS.includes(id)) {
      return token;
    }
    return `{${kind}:${selectors[id as RoleId](items)}}`;
  });
}

/* ------------------------------------------------------------------------ */
/* Meta lines (brief §2 item 5)                                              */
/* ------------------------------------------------------------------------ */

const META_SEPARATOR = " · ";

/**
 * Splits a filled meta line (`services.meta`, `visit.status.*`,
 * `shadeStudio.summary`) on " · ". The component renders each dot
 * `aria-hidden` with a visually hidden comma. Throws on an empty segment.
 */
export function splitMeta(filled: string): string[] {
  const segments = filled.split(META_SEPARATOR);
  for (const segment of segments) {
    if (segment.trim() === "") {
      throw new Error(`Empty segment in meta line ${JSON.stringify(filled)}`);
    }
  }
  return segments;
}
