"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";

import { clockIn, statusAt, type StatusDay } from "@/lib/open-hours";

/**
 * Open now (F6.1 to F6.3; DS §7.14; Tech §2). The only client part of Visit.
 *
 * Both lines of every day arrive as rendered props, so no copy and no
 * `content/` module enters client JS; the island only picks the line for the
 * current moment, with the same `statusAt` that `lib/hours.ts` tests.
 *
 * - The static HTML holds the empty 24 px line; the label appears in it after
 *   hydration, so nothing shifts.
 * - It is checked at the start of every minute while the tab is visible, and
 *   at once when the tab becomes visible again. A hidden tab runs no timer.
 * - `statusAt` returns the same line object until the status really changes,
 *   so React touches the DOM only then. It is plain text, not a live region:
 *   a screen reader reads it in place and is never interrupted by it.
 */

const MINUTE = 60_000;

function subscribe(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  function check() {
    clearTimeout(timer);
    if (document.hidden) return;
    timer = setTimeout(check, MINUTE - (Date.now() % MINUTE));
    onChange();
  }
  check();
  document.addEventListener("visibilitychange", check);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", check);
  };
}

type VisitStatusProps = {
  timeZone: string;
  /** The week, Sunday first; `null` for a day that never opens. */
  week: readonly (StatusDay<ReactNode> | null)[];
};

export function VisitStatus({ timeZone, week }: VisitStatusProps) {
  const [clock] = useState(() => clockIn(timeZone));
  const line = useSyncExternalStore(
    subscribe,
    () => statusAt(clock(new Date()), (day) => week[day]),
    () => null,
  );
  return (
    <p data-visit-status="" className="min-h-6 text-small noscript:hidden">
      {line}
    </p>
  );
}
