"use client";

import { useEffect } from "react";

/**
 * The only client part of the header (F1.2; DS §7.16; Tech §2). It draws
 * nothing and sets the two hooks the server-rendered `Header` styles:
 *
 * - `data-scrolled` on the header, "true" once the page has scrolled. The
 *   static HTML has no such attribute: smooth scrolling waits for it, so a
 *   shared link opens straight on its section (`app/globals.css`);
 * - `aria-current="true"` on the nav link of the section that lies across the
 *   line one third down the viewport. Over a section without a nav link, and
 *   over the hero and the footer, no link is current.
 *
 * It gets the nav's section ids, so no copy enters client JS; a route without
 * those sections passes none and only the shadow works there.
 */
export function HeaderState({ ids }: { ids: readonly string[] }) {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>("[data-header]")!;
    let current: Element | null | undefined;

    function update() {
      header.dataset.scrolled = `${window.scrollY > 0}`;
      const line = window.innerHeight / 3;
      const id = ids.find((id) => {
        const box = document.getElementById(id)?.getBoundingClientRect();
        return box && box.top <= line && box.bottom > line;
      });
      const next = header.querySelector(`nav [href="#${id}"]`);
      if (next === current) return;
      current?.removeAttribute("aria-current");
      next?.setAttribute("aria-current", "true");
      current = next;
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ids]);

  return null;
}
