"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";

/**
 * Lightbox (F5.1 to F5.3; DS §7.18; Tech §2; PRD §10, 23 Dec, E1 to E13).
 * The only client part of the Gallery: it imports only React and gets its
 * slides, captions, filled counters, labels and icons as props from the
 * Server Component `Gallery`, so no `content/` or `lib/` module enters
 * client JS (E9).
 *
 * - A native `<dialog>` in the static HTML, opened with `showModal()` by one
 *   delegated click listener on `a[{linkAttribute}]`, whose value is the
 *   slide's index. Modified and non-primary clicks and unknown indexes are
 *   left to the browser, which opens the file, as it does without JS (E2).
 * - The slides mount on the first open. Until then the page holds no
 *   lightbox `<img>`, so none is requested, also without scripting, where
 *   browsers ignore `loading="lazy"`. From then on the inactive slides are
 *   `hidden` and lazy, so only photos that were on show download.
 * - The counter and caption block is the live region and the dialog's
 *   description. A click on a plate only sets the state; `showModal()` runs
 *   in the layout effect after that commit, so the text is already there
 *   when the dialog opens. Every click sets a new object, so the same photo
 *   opens again.
 * - Close is the first focusable element, so `showModal()` focuses it (E3).
 *   Tab and Shift+Tab wrap (E6), Left and Right wrap (E4), Esc is native.
 *   The keys are read on the document, so they never depend on which element
 *   has focus: a click on the photo moves it to the `<dialog>` itself. Keys
 *   with a modifier are left to the browser.
 * - A press and release on the bare scrim (the dialog element itself) closes
 *   it. A drag that ends there does not, nor does the second click of a
 *   double-click on a plate.
 * - Touch and pen swipe: at least 48 px sideways and more sideways than up
 *   or down; `touch-action` leaves pinch zoom and vertical scrolling to the
 *   browser. While the page is pinch-zoomed, `data-zoomed` hands every touch
 *   to the browser, so one finger pans the photo and never swipes.
 * - Focus goes back to the plate that opened the viewer, whichever photo was
 *   on show last (F5.3), without scrolling the page.
 *
 * The layout, the scrim and the page scroll lock are CSS
 * (`[data-lightbox]` in globals.css). The lock follows the `open` attribute,
 * so it cannot get out of step with the dialog. `data-gutter` and
 * `data-zoomed` only say what CSS cannot tell: whether the page's scrollbar
 * takes space, and whether the page is pinch-zoomed. Back leaves the page and
 * does not close the viewer, which adds no history entry (E13).
 *
 * Motion hooks (`app/globals.css`): `data-lightbox` (with the native `open`),
 * `data-lightbox-slide` on each slide. The last photo stays under the new one,
 * in its own size, for the 200 ms of the cross-fade.
 */

export type LightboxItem = {
  /** Server-rendered `<picture>`. */
  readonly slide: ReactNode;
  readonly caption: string;
  /** Filled counter, for example "3 of 8". */
  readonly counter: string;
  /** Ratio of the desktop source, as CSS writes it: "4 / 5". */
  readonly ratio: string;
  /** Width in px of the largest desktop file: never shown wider. */
  readonly maxWidth: number;
};

/** What the size formulas in `app/globals.css` need from a photo. */
const sizeOf = ({ ratio, maxWidth }: LightboxItem) =>
  ({
    "--slide-ratio": ratio,
    "--slide-max": `${maxWidth}px`,
  }) as CSSProperties;

type LightboxProps = {
  items: readonly LightboxItem[];
  /** Links carrying this attribute open the slide its value names. */
  linkAttribute: string;
  label: string;
  closeLabel: string;
  previousLabel: string;
  nextLabel: string;
  closeIcon: ReactNode;
  previousIcon: ReactNode;
  nextIcon: ReactNode;
};

/** Shortest sideways swipe, px. */
const SWIPE = 48;
/** A press that moves further than this is a drag, not a click, px. */
const SLOP = 8;

/** The page is pinch-zoomed (browsers report tiny deviations from 1). */
const isZoomed = () => (window.visualViewport?.scale ?? 1) > 1.01;

export function Lightbox({
  items,
  linkAttribute,
  label,
  closeLabel,
  previousLabel,
  nextLabel,
  closeIcon,
  previousIcon,
  nextIcon,
}: LightboxProps) {
  /** The photo on show, or the last one shown; null until the first open. */
  const [view, setView] = useState<{ index: number } | null>(null);
  const textId = useId();
  /** A plate was clicked and the dialog has not opened yet. */
  const openingRef = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement>(null);
  const pressRef = useRef<{ x: number; y: number; scrim: boolean }>(null);

  const count = items.length;
  const index = view?.index;
  const item = index === undefined ? undefined : items[index];
  const step = useCallback(
    (by: number) =>
      setView((v) => ({ index: ((v?.index ?? 0) + by + count) % count })),
    [count],
  );

  useLayoutEffect(() => {
    if (openingRef.current) {
      openingRef.current = false;
      dialogRef.current!.showModal();
    }
  }, [view]);

  useEffect(() => {
    const dialog = dialogRef.current!;

    function onClick(event: MouseEvent) {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      ) {
        return;
      }
      const link = event.target.closest<HTMLElement>(`a[${linkAttribute}]`);
      const value = link?.getAttribute(linkAttribute);
      const next = Array.from({ length: count }, (_, i) => `${i}`).indexOf(
        value ?? "",
      );
      if (next < 0) return;
      event.preventDefault();
      openerRef.current = link!;
      dialog.toggleAttribute(
        "data-gutter",
        window.innerWidth > document.documentElement.clientWidth,
      );
      openingRef.current = true;
      setView({ index: next });
    }

    function onKeyDown(event: KeyboardEvent) {
      if (!dialog.open || event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }
      const { key, shiftKey } = event;
      if (key === "Tab") {
        const buttons = [...dialog.querySelectorAll("button")];
        const at = buttons.findIndex((b) => b === document.activeElement);
        const to = shiftKey
          ? (at > 0 ? at : buttons.length) - 1
          : (at + 1) % buttons.length;
        buttons[to].focus();
      } else if (!shiftKey && (key === "ArrowLeft" || key === "ArrowRight")) {
        step(key === "ArrowLeft" ? -1 : 1);
      } else {
        return;
      }
      event.preventDefault();
    }

    // Also while closed, so the page may already be zoomed on open.
    const onZoom = () => dialog.toggleAttribute("data-zoomed", isZoomed());
    const viewport = window.visualViewport;

    onZoom();
    viewport?.addEventListener("resize", onZoom);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      viewport?.removeEventListener("resize", onZoom);
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [count, linkAttribute, step]);

  function onPointerDown(event: PointerEvent<HTMLDialogElement>) {
    // A second finger is a pinch: forget the press.
    pressRef.current = event.isPrimary
      ? {
          x: event.clientX,
          y: event.clientY,
          scrim: event.target === event.currentTarget,
        }
      : null;
  }

  function onPointerUp(event: PointerEvent<HTMLDialogElement>) {
    const press = pressRef.current;
    if (press === null) return;
    const dx = event.clientX - press.x;
    const dy = event.clientY - press.y;
    if (Math.hypot(dx, dy) > SLOP) press.scrim = false;
    if (
      event.pointerType !== "mouse" &&
      Math.abs(dx) >= SWIPE &&
      Math.abs(dx) > Math.abs(dy) &&
      !isZoomed()
    ) {
      step(dx < 0 ? 1 : -1);
    }
  }

  function button(
    part: "close" | "previous" | "next",
    name: string,
    icon: ReactNode,
    onClick: () => void,
  ) {
    return (
      <button
        type="button"
        aria-label={name}
        {...{ [`data-lightbox-${part}`]: "" }}
        onClick={onClick}
        className="group grid size-[44px] place-items-center rounded-full"
      >
        <span className="grid size-[40px] place-items-center rounded-full border border-border-strong group-hover:bg-secondary-hover group-active:scale-94">
          {icon}
        </span>
      </button>
    );
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      aria-describedby={textId}
      data-lightbox=""
      data-surface="plum"
      className="bg-page/96 backdrop:bg-transparent"
      style={item && sizeOf(item)}
      onClose={(event) => {
        // The event comes a task later: skip it if the viewer is open again.
        if (!event.currentTarget.open) {
          openerRef.current?.focus({ preventScroll: true });
        }
      }}
      onClick={(event) => {
        if (
          event.target === event.currentTarget &&
          event.detail < 2 &&
          pressRef.current?.scrim
        ) {
          event.currentTarget.close();
        }
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        pressRef.current = null;
      }}
    >
      {button("close", closeLabel, closeIcon, () => dialogRef.current?.close())}
      <div data-lightbox-image="" className="select-none">
        {item &&
          items.map((each, i) => (
            <div
              key={i}
              data-lightbox-slide=""
              hidden={i !== index}
              style={sizeOf(each)}
            >
              {each.slide}
            </div>
          ))}
      </div>
      <div
        id={textId}
        data-lightbox-text=""
        aria-live="polite"
        aria-atomic="true"
      >
        <p className="text-meta text-fg-muted uppercase lining-nums tabular-nums">
          {item?.counter}
        </p>
        <p className="mt-[4px] text-small">{item?.caption}</p>
      </div>
      {button("previous", previousLabel, previousIcon, () => step(-1))}
      {button("next", nextLabel, nextIcon, () => step(1))}
    </dialog>
  );
}
