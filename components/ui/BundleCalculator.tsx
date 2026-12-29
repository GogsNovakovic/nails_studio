"use client";

import { useState, type ReactNode } from "react";

/**
 * BundleCalculator (F4.1 to F4.5; DS §7.11; brief §4.5, §5.3; Tech §2;
 * PRD §10, 21 Dec, S1 to S14). The only client part of Offers: it imports
 * only React and holds only the selection. Every string arrives as a prop:
 * the Server Component `Offers` fills all 8 results at build time, so no
 * `content/` or `lib/` module and no Offers copy enters client JS (S1).
 *
 * - Three `<button type="button" aria-pressed>` in a `role="group"` labelled
 *   by the group label, each its own tab stop; box and tick `aria-hidden`
 *   (S2). Nothing is selected at rest (S4).
 * - Box, tick and underline (S11, DS §7.11): a square 24 px box (sharp
 *   corners), the inline tick `M7 12.5 L10.5 16 L17 8` in magenta-600 with
 *   round caps and joins, and a 2 px underline the word's width on the bottom
 *   of its line box. Off: tick and underline stay in the DOM at opacity 0.
 * - One `aria-live="polite"` `aria-atomic` region holds a single `<p>`: the
 *   numeral span, a space and the line, or the hint (S6). It is in the static
 *   HTML with the starting hint, so nothing is announced on load. The 8
 *   results, each `aria-hidden` and `visibility: hidden` in the live region's
 *   styles, share its grid cell (`grid-area: 1 / 1`), so the cell is as tall
 *   as the tallest result and never changes; the visible one sits at its top
 *   (S5).
 * - Without JS (S7), `noscript:` styles hide the group and the result cell
 *   and show a static list of the three discount results (numeral in H3 style,
 *   ink, 8 px to its Body line, 32 px between items, 32 px to the note row
 *   below 1024 px); hydration renders the same markup.
 * - The numeral is capped at its column width, `min(var(--text-numeral),
 *   50cqi)` in a size container (S8, the `numeral-fit` utility); from 1024 px
 *   the result column is right-aligned (S9). The cell's one track is
 *   `minmax(0, 1fr)` and, from 1024 px, the numeral hugs its text (`w-max`,
 *   `ml-auto`), so a numeral widened by WCAG 1.4.12 text spacing never widens
 *   the track and pushes the lines out of the column.
 *
 * Motion (S14; J20) is in `app/globals.css`, on `data-bundle` (the root),
 * `data-bundle-toggle` (each button), the tick `<path data-part="tick"
 * pathLength="1">`, always in the DOM and hidden by state,
 * `data-bundle-underline`, and `data-bundle-result` with `data-state` and
 * `data-turn` (the live region). `data-turn` is "0" until the first toggle, so
 * nothing moves on load, then "1" and "2" in turn, so each new result rises
 * again. Never remount nodes inside the live region to restart a motion.
 */

export type BundleOutcome = {
  /** The filled `{value}%`, or null in a hint state (never 0%, F4.3). */
  readonly numeral: string | null;
  /** The filled result line, or the hint. */
  readonly text: string;
};

type BundleCalculatorProps = {
  /** Prefix of the group label's id: `{idPrefix}-group`. */
  idPrefix: string;
  groupLabel: string;
  /** Toggle labels in bit order: nails (1), feet (2), lashes (4). */
  labels: readonly string[];
  /** The 8 results, indexed by the selection bitmask. */
  outcomes: readonly BundleOutcome[];
  /** Server-rendered content under the result: the note and the Call. */
  children: ReactNode;
};

function Outcome({ outcome }: { outcome: BundleOutcome }) {
  if (outcome.numeral === null) {
    return <span className="block text-body">{outcome.text}</span>;
  }
  return (
    <>
      <span className="block font-display numeral-fit text-accent lining-nums lg:ml-auto lg:w-max">
        {outcome.numeral}
      </span>{" "}
      <span className="mt-2 block text-body">{outcome.text}</span>
    </>
  );
}

export function BundleCalculator({
  idPrefix,
  groupLabel,
  labels,
  outcomes,
  children,
}: BundleCalculatorProps) {
  const [mask, setMask] = useState(0);
  const [turns, setTurns] = useState(0);
  const labelId = `${idPrefix}-group`;
  const current = outcomes[mask];

  return (
    <div
      data-bundle=""
      className={[
        "grid gap-y-12 noscript:gap-y-8",
        "lg:col-span-8 lg:grid-cols-subgrid lg:items-start",
      ].join(" ")}
    >
      <div className="lg:col-span-4 noscript:hidden">
        <p id={labelId} className="text-meta text-fg-muted uppercase">
          {groupLabel}
        </p>
        <div
          role="group"
          aria-labelledby={labelId}
          className={[
            "mt-4 flex flex-col items-start gap-4",
            "md:flex-row md:gap-6",
            "lg:flex-col lg:gap-4",
          ].join(" ")}
        >
          {labels.map((label, bit) => {
            const pressed = (mask & (1 << bit)) !== 0;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={pressed}
                data-bundle-toggle=""
                onClick={() => {
                  setMask((m) => m ^ (1 << bit));
                  setTurns((count) => count + 1);
                }}
                className={[
                  "flex h-12 items-center gap-2 rounded-xs",
                  "font-display text-h3 text-fg-muted",
                  "hover:text-fg active:scale-98 aria-pressed:text-fg",
                ].join(" ")}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  className="shrink-0 text-fg"
                >
                  <rect x="0.625" y="0.625" width="22.75" height="22.75" />
                  <path
                    data-part="tick"
                    pathLength={1}
                    d="M7 12.5L10.5 16L17 8"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={
                      pressed ? "text-accent" : "text-accent opacity-0"
                    }
                  />
                </svg>
                <span className="relative">
                  {label}
                  <span
                    aria-hidden="true"
                    data-bundle-underline=""
                    className={[
                      "absolute inset-x-0 bottom-0 h-0.5 bg-accent",
                      pressed ? "" : "opacity-0",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <ul role="list" className="hidden space-y-8 lg:col-span-4 noscript:block">
        {outcomes.map((outcome, mask) =>
          outcome.numeral === null ? null : (
            <li key={mask}>
              <span className="block font-display text-h3 lining-nums">
                {outcome.numeral}
              </span>{" "}
              <span className="mt-2 block max-w-[62ch] text-body">
                {outcome.text}
              </span>
            </li>
          ),
        )}
      </ul>

      <div className="@container lg:col-span-4 lg:text-right">
        <div className="grid grid-cols-[minmax(0,1fr)] noscript:hidden">
          <div
            aria-live="polite"
            aria-atomic="true"
            data-bundle-result=""
            data-state={current.numeral === null ? "hint" : "discount"}
            data-turn={turns && 2 - (turns & 1)}
            className="col-start-1 row-start-1 self-start"
          >
            <p>
              <Outcome outcome={current} />
            </p>
          </div>
          {/* Keyed by mask: two hints share their text (Feet, Lashes). */}
          {outcomes.map((outcome, mask) => (
            <div
              key={mask}
              aria-hidden="true"
              className="invisible col-start-1 row-start-1 self-start"
            >
              <p>
                <Outcome outcome={outcome} />
              </p>
            </div>
          ))}
        </div>
        {children}
      </div>
    </div>
  );
}
