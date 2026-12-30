"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

/**
 * Tabs (DS §7.6; F3.1, F3.2, F3.3; Tech §2; PRD §10, 20 Dec, G1; 21 Dec,
 * K1 to K8, L1, L2). The only client part of Prices: it imports only React
 * and gets its labels and server-rendered panels as props, so no `content/`
 * or `lib/` module enters client JS.
 *
 * - ARIA tabs pattern with automatic activation (K2): roving `tabIndex`,
 *   Left and Right wrap, Home and End; a focused tab is scrolled fully into
 *   view in its row, ring included (horizontally only).
 * - Every panel is in the DOM; the unselected ones are `display: none`.
 * - Without JS (K1, L2), `noscript:` (`@media (scripting: none)`) hides the
 *   tab row and shows every panel under an h3 of its label in Tab style, 24 px
 *   to the panel's content and 48 px between panels; with scripting on the h3
 *   is `display: none`. Hydration renders the same markup: nothing shifts.
 * - One delegated document click listener selects the tab named by a clicked
 *   `a[{linkAttribute}]` (the Services rows). It ignores modified and
 *   non-primary clicks and unknown ids, never calls `preventDefault` and never
 *   scrolls the page: the browser's hash scroll does that (G1, K8). Below
 *   768 px it scrolls the tab row horizontally only, so the selected tab is
 *   fully visible, ring included (K3).
 *
 * Box (DS §7.6, brief §4.4): the scroller has 8 px padding on all sides for
 * the focus ring; it is pulled 8 px up and 8 px left, so the top edge of the
 * tab buttons is the top edge of this component (L1) and the first word
 * starts at the content edge; from 1024 px it is also pulled 8 px right, so
 * the hairline reaches the content edge (K6). Hairline to the panel 24 px
 * (8 px padding plus 16 px). Below 768 px the panels sit beside the hanging
 * number column (DS §5.2), the tab row spans the full content width. There
 * the words are smaller and closer together, so all four are fully visible
 * from 320 px and the scroller only moves when the text is enlarged (PRD §10,
 * J22): the gap starts at 10 px because the scroller's 16 px of padding counts
 * towards its scroll width. `min-h-11` keeps the smaller tabs 44 px tall.
 *
 * Motion hooks (`app/globals.css`): the root carries `data-tabs`, each panel
 * `data-tab-panel`, which fades in. The underline is an `aria-selected:`
 * pseudo-element per tab (K4) and does not slide (PRD §10, 28 Dec, J20).
 */

export type TabItem = {
  readonly id: string;
  readonly label: string;
  readonly panel: ReactNode;
};

type TabsProps = {
  /** Accessible name of the tab list. */
  label: string;
  /** Prefix of the tab and panel ids: `{idPrefix}-tab-{id}`, `{idPrefix}-panel-{id}`. */
  idPrefix: string;
  items: readonly TabItem[];
  /** Links carrying this attribute select the tab named by its value (G1). */
  linkAttribute: string;
};

const NARROW = "(width < 48rem)";

/**
 * Scrolls the tab row horizontally, never the page, until `tab` and its focus
 * ring sit inside the row's scroll padding (8 px, DS §7.6). Used for focus
 * moves (native focus scrolling in Chromium stops once 32 px of the tab are
 * visible) and, below 768 px, for a tab selected from a Services row (K3).
 */
function revealTab(scroller: HTMLElement | null, tab: HTMLElement | null) {
  if (scroller === null || tab === null) return;
  const style = getComputedStyle(scroller);
  const box = scroller.getBoundingClientRect();
  const rect = tab.getBoundingClientRect();
  const start = box.left + parseFloat(style.scrollPaddingLeft);
  const end = box.right - parseFloat(style.scrollPaddingRight);
  if (rect.left < start) scroller.scrollLeft -= start - rect.left;
  else if (rect.right > end) scroller.scrollLeft += rect.right - end;
}

export function Tabs({ label, idPrefix, items, linkAttribute }: TabsProps) {
  const [selected, setSelected] = useState(items[0]?.id);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const tabId = (id: string) => `${idPrefix}-tab-${id}`;
  const panelId = (id: string) => `${idPrefix}-panel-${id}`;
  const ids = items.map((item) => item.id).join(" ");

  useEffect(() => {
    const known = new Set(ids.split(" "));
    const selector = `a[${CSS.escape(linkAttribute)}]`;

    function onClick(event: MouseEvent) {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest(selector);
      const id = link?.getAttribute(linkAttribute);
      if (id == null || !known.has(id)) return;
      setSelected(id);
      if (window.matchMedia(NARROW).matches) {
        revealTab(
          scrollerRef.current,
          document.getElementById(`${idPrefix}-tab-${id}`),
        );
      }
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [ids, idPrefix, linkAttribute]);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const last = items.length - 1;
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = index === last ? 0 : index + 1;
        break;
      case "ArrowLeft":
        next = index === 0 ? last : index - 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = last;
        break;
      default:
        return;
    }
    event.preventDefault();
    const id = items[next].id;
    setSelected(id);
    document.getElementById(tabId(id))?.focus();
  }

  return (
    <div data-tabs="">
      <div
        ref={scrollerRef}
        className="-mt-2 -ml-2 snap-x snap-proximity scroll-px-2 [scrollbar-width:none] overflow-x-auto p-2 lg:-mr-2 noscript:hidden [&::-webkit-scrollbar]:hidden"
      >
        <div
          role="tablist"
          aria-label={label}
          className="flex w-max min-w-full gap-[clamp(10px,25vw-70px,32px)] border-b border-hairline"
        >
          {items.map((item, index) => {
            const isSelected = item.id === selected;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={tabId(item.id)}
                aria-selected={isSelected}
                aria-controls={panelId(item.id)}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setSelected(item.id)}
                onFocus={(event) =>
                  revealTab(scrollerRef.current, event.currentTarget)
                }
                onKeyDown={(event) => onKeyDown(event, index)}
                className="relative min-h-11 shrink-0 snap-start rounded-xs py-2 font-display text-tab whitespace-nowrap text-fg-muted hover:text-fg aria-selected:text-fg aria-selected:after:absolute aria-selected:after:inset-x-0 aria-selected:after:-bottom-px aria-selected:after:h-0.5 aria-selected:after:bg-accent"
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {items.map((item, index) => (
        <div
          key={item.id}
          role="tabpanel"
          id={panelId(item.id)}
          aria-labelledby={tabId(item.id)}
          tabIndex={0}
          data-tab-panel=""
          className={[
            "mt-4 rounded-xs max-md:ml-(--hang)",
            item.id === selected ? "" : "hidden noscript:block",
            index === 0 ? "noscript:mt-0" : "noscript:mt-12",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <h3 className="mb-6 hidden font-display text-tab noscript:block">
            {item.label}
          </h3>
          {item.panel}
        </div>
      ))}
    </div>
  );
}
