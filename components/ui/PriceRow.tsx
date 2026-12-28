import type { PriceItem } from "@/content/prices";
import { formatPriceParts } from "@/lib/price";

/**
 * One price row (DS §7.7; F3.1, F3.4; PRD §10, 21 Dec, K7, K10, K11), an
 * `<li>` of the panel's `<ul role="list">`. A Server Component: prices and
 * names stay in the HTML, not in client JS.
 *
 * - Order: name, dot leader (`aria-hidden`, empty, inside the name cell after
 *   the text), minutes, price. The minutes are the content string verbatim in
 *   a plain `<span>` ("+5 min" keeps its "+", K7); Meta style upper-cases
 *   them in CSS only.
 * - The price comes from the shared formatter (`lib/price.ts`); a range shows
 *   its amount in Price style and the unit in Small, 4 px apart on one
 *   baseline (F3.4: "€1–5 per finger").
 * - Each row is its own grid (K11): from 768 px `name and leader | 64 px
 *   minutes | price`, so only a wider price (the Nail Art range) moves its
 *   minutes left. Below 768 px the minutes go under the name and the leader
 *   and price stay on line one.
 * - The leader starts right after the name's last word, also when the name
 *   wraps (M1), and runs to the name cell's edge, at least 16 px
 *   (`leader` and `leader-host` in `globals.css`). Last-baseline alignment
 *   (K10) puts the price (and from 768 px the minutes) on the name's last
 *   line, where the leader is; its dots sit on the text baseline.
 * - With enlarged text, where the list is under 13rem wide (15rem at 320 px in
 *   the default text size), the name takes the whole line without a leader,
 *   the minutes and price go under it, and a price with no room beside the
 *   minutes wraps to its own line (J1; the Visit hours use the same limit).
 * - Padding 12 px top and bottom below 768 px, 16 px from 768 px. No hover:
 *   the row is not interactive.
 *
 * The `{" "}` between grid items is not rendered (whitespace in a grid or
 * flex container is dropped) but keeps the row's text readable as words.
 */
export function PriceRow({ item }: { item: PriceItem }) {
  const { amount, unit } = formatPriceParts(item.price);

  return (
    <li className="grid grid-cols-[1fr_auto] items-baseline-last gap-x-2 py-3 md:grid-cols-[1fr_4rem_auto] md:py-4 @max-[13rem]:flex @max-[13rem]:flex-wrap @max-[13rem]:items-baseline">
      <span className="leader-host text-body wrap-anywhere @max-[13rem]:basis-full @max-[13rem]:pr-0">
        {item.name}
        <span aria-hidden="true" className="leader @max-[13rem]:hidden" />
      </span>{" "}
      <span className="text-meta text-fg-muted uppercase lining-nums tabular-nums max-md:col-span-full max-md:row-start-2 md:text-right">
        {item.time}
      </span>{" "}
      <span className="flex items-baseline justify-end gap-1 text-price whitespace-nowrap lining-nums tabular-nums max-md:col-start-2 max-md:row-start-1 @max-[13rem]:ml-auto @max-[13rem]:flex-wrap">
        <span className="min-w-[4ch] text-right @max-[13rem]:min-w-0">
          {amount}
        </span>
        {unit === undefined ? null : (
          <>
            {" "}
            <span className="text-small text-fg-muted">{unit}</span>
          </>
        )}
      </span>
    </li>
  );
}
