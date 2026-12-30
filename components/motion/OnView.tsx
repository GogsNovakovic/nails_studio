"use client";

import { useEffect } from "react";

/**
 * OnView (brief §7, §7.1; DS §8.1, §8.2; Tech §5; PRD §10, 28 Dec, J20): the
 * section reveals and the icon draw-on, in one island that draws nothing. It
 * only sets `data-motion`; the motion itself is in `app/globals.css`, inside
 * `prefers-reduced-motion: no-preference`, so the setting also takes effect in
 * the middle of a visit.
 *
 * - `data-motion="wait"` hides a `[data-reveal]` block or the lines of an icon.
 *   Only what still lies below the viewport gets it, after hydration, so
 *   nothing on show ever disappears; without JS everything stays visible. The
 *   hero is left out.
 * - `data-motion="run"` plays it, once, when 20% is in view, or the first
 *   pixel of a block taller than the viewport, which may never show 20%.
 *   The observer's root reaches up past the top of the page, so what a jump
 *   down went past runs too, and nothing is hidden on the way back up.
 *   Everything that starts level or higher up runs as well, so a row of
 *   blocks of different heights starts together.
 * - The attribute goes when the motion has ended or was cancelled, so the last
 *   frame is the plain render (Tech §5).
 *
 * `--i` is a block's place among those of its group that start together, `--n`
 * a path's place in its icon; each step waits one `--stagger`.
 */
const TARGETS = "[data-reveal],[data-animated]:not([data-hero] *)";

export function OnView() {
  useEffect(() => {
    const waiting = new Set<HTMLElement>();
    const top = (el: Element) => el.getBoundingClientRect().top;

    const observer = new IntersectionObserver(
      (entries) => {
        // Boxes are read again: the page may have scrolled since the entry.
        const line = Math.max(
          ...entries.map((entry) =>
            entry.intersectionRatio >= 0.2 ||
            (entry.isIntersecting &&
              entry.boundingClientRect.height > innerHeight)
              ? top(entry.target)
              : -Infinity,
          ),
        );
        let group: Element | null = null;
        let place = 0;
        for (const el of waiting) {
          if (top(el) > line) continue;
          waiting.delete(el);
          observer.unobserve(el);
          if ("reveal" in el.dataset) {
            const own = el.closest("[data-reveal-group]");
            place = own && own === group ? place + 1 : 0;
            group = own;
            el.style.setProperty("--i", `${place}`);
          }
          el.dataset.motion = "run";
          Promise.allSettled(
            el.getAnimations({ subtree: true }).map((a) => a.finished),
          ).then(() => delete el.dataset.motion);
        }
      },
      { rootMargin: "99999px 0px 0px", threshold: [0, 0.2] },
    );

    for (const el of document.querySelectorAll<HTMLElement>(TARGETS)) {
      if (top(el) < innerHeight) continue;
      el.querySelectorAll("path").forEach((path, n) =>
        path.style.setProperty("--n", `${n}`),
      );
      el.dataset.motion = "wait";
      waiting.add(el);
      observer.observe(el);
    }
    document.body.dataset.onView = "";

    return () => observer.disconnect();
  }, []);

  return null;
}
