"use client";

import { Fragment } from "react";

import type { LookKey } from "@/lib/look-url";

import { useLook } from "./ShadeProvider";

/**
 * The summary line, "Teal cat-eye · Almond · Gloss" (F10.4; brief §2 item 5,
 * §4.7; PRD §10, 24 Dec, J4).
 *
 * - The visible line is not live. Its dots are `aria-hidden` with a visually
 *   hidden comma, the same markup as `MetaLine`, which client code must not
 *   import (it pulls in `lib/fill` and `content/`, J3).
 * - The announcement is a separate visually hidden region: empty in the static
 *   HTML and until the first pick, so a shared link announces nothing on load.
 * - Below 768 px the line reserves two lines, so a longer look never moves the
 *   Call.
 *
 * T4.1 hook: `data-look-summary` (the Sparkle twinkles when it changes).
 */
type LookSummaryProps = {
  /** The order of the parts, from the summary template in `content/copy.ts`. */
  order: readonly LookKey[];
};

export function LookSummary({ order }: LookSummaryProps) {
  const { look, options, picked } = useLook();
  const labels = order.map(
    (key) => options[key].find(({ id }) => id === look[key])?.label ?? "",
  );
  return (
    <>
      <p
        data-look-summary=""
        className="mt-2 font-display text-h3 max-md:min-h-[2lh]"
      >
        {labels.map((label, index) => (
          <Fragment key={order[index]}>
            {index > 0 ? (
              <>
                <span aria-hidden="true"> ·</span>
                <span className="sr-only">,</span>{" "}
              </>
            ) : null}
            {/* Odd parts are the hyphenated words: "Cat-eye" stays whole. */}
            {label.split(/(\S+-\S+)/).map((part, i) =>
              i % 2 ? (
                <span key={i} className="whitespace-nowrap">
                  {part}
                </span>
              ) : (
                part
              ),
            )}
          </Fragment>
        ))}
      </p>
      <p aria-live="polite" aria-atomic="true" className="sr-only">
        {picked ? labels.join(", ") : null}
      </p>
    </>
  );
}
