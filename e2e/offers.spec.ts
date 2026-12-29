import { expect, test, type Page } from "@playwright/test";

import { copy } from "@/content/copy";
import { offerCopy, offers, type BundleCategory } from "@/content/offers";
import { getDiscount } from "@/lib/bundle";
import { fill } from "@/lib/fill";
import { telHref } from "@/lib/links";

import {
  DESKTOP,
  MOBILE,
  VIEWPORTS,
  fontsReady,
  gotoHydrated,
  gotoNoJsMarkup,
  nextFrames,
  settled,
  waitForHydration,
} from "./helpers";

/**
 * Offers / Build your bundle in the browser (T2.4): F4.1 to F4.5; PRD §10,
 * 21 Dec, S1 to S14 and Y1 to Y3; DS §7.11; brief §4.5, §5.3. The static
 * markup (roles, attributes, the S5 stack's strings, the no-JS list's
 * strings, hooks, built CSS) is covered by `tests/built-html.test.ts`; this
 * file checks what only a running page shows: state after clicks and keys,
 * what the live region holds, focus, geometry, layout under text spacing.
 *
 * Every expected string comes from `content/` through `getDiscount` and
 * `fill`, never typed. Toggles are found by their label from content, so the
 * test does not depend on the component's own bit order.
 */

/** The three bundle categories in toggle order (`copy.offers.toggles`). */
const CATEGORIES = Object.keys(copy.offers.toggles) as BundleCategory[];
const LABELS = CATEGORIES.map((id) => copy.offers.toggles[id]);

/** A selection as a bitmask over CATEGORIES: bit i is CATEGORIES[i]. */
type Mask = number;
const MASKS: readonly Mask[] = Array.from(
  { length: 2 ** CATEGORIES.length },
  (_, mask) => mask,
);

type Expected = { numeral: string | null; text: string; announced: string };

/** What brief §5.3 says the result is for `mask`, built from content. */
function expected(mask: Mask): Expected {
  const result = getDiscount(
    CATEGORIES.filter((_, bit) => (mask & (1 << bit)) !== 0),
  );
  if (result.kind === "discount") {
    const numeral = fill(offerCopy.numeral, { value: result.value });
    const text = fill(result.line);
    // Numeral span, a space, the line span: one sentence (S6, brief §5.3).
    return { numeral, text, announced: `${numeral} ${text}` };
  }
  const text = fill(result.hint);
  return { numeral: null, text, announced: text };
}

/**
 * A Gray code over the 8 selections: each step flips one toggle, so the walk
 * visits every combination once with single presses, then returns to rest.
 */
const GRAY: readonly Mask[] = [0, 1, 3, 2, 6, 7, 5, 4, 0];
/** The toggle (bit index) that turns GRAY[i - 1] into GRAY[i]. */
const flipped = (from: Mask, to: Mask) => Math.log2(from ^ to);

/** "0%" as a whole number (F4.3), not the tail of "10%". */
const ZERO_PERCENT = /(?:^|[^\d])0\s*%/;

/** Sub-pixel layout: positions that must not move are compared to 0.5 px. */
const LAYOUT_EPSILON_PX = 0.5;
/** Spacing on the scale (S10), measured between boxes: 1 px either way. */
const SPACING_TOLERANCE_PX = 1;
/** Edges that must line up (S9 alignment, the column track): 1 px. */
const EDGE_TOLERANCE_PX = 1;
/** DS §7.12: the ring is at least this wide. */
const RING_MIN_WIDTH_PX = 2;

/** S10 values (DS §7.11, brief §4.5 table). */
const S10 = {
  introToGroup: 48,
  labelToToggle: 16,
  togglesStacked: 16,
  togglesRow: 24,
  boxToWord: 8,
  togglesToResult: 48,
  numeralToLine: 8,
  resultToNote: 32,
  giftToText: 8,
  noteToCall: 24,
} as const;

/** DS §7.11, S11, S12: the box, the underline and the Call. */
const BOX_PX = 24;
const UNDERLINE_PX = 2;
const CALL_HEIGHT_PX = 48;

/** WCAG 1.4.12 text spacing, the standard bookmarklet values (Y2). */
const TEXT_SPACING_CSS = `
  * {
    line-height: 1.5 !important;
    letter-spacing: 0.12em !important;
    word-spacing: 0.16em !important;
  }
  p { margin-bottom: 2em !important; }
`;

/** From this width the result column is right-aligned (S9). */
const LG = 1024;

type OffersState = {
  labels: string[];
  pressed: (string | null)[];
  tickOpacity: string[];
  underlineOpacity: string[];
  liveRegions: number;
  live: string | null;
  atomic: string | null;
  dataState: string | undefined;
  /** The live region's text, whitespace collapsed. */
  text: string;
  /** The numeral span's text in a discount state, else null. */
  numeral: string | null;
  /** The line or hint span's text. */
  line: string;
  focusableInside: number;
  /** Everything a sighted user can read in #offers (innerText). */
  sectionText: string;
  focus: string;
};

function readOffers(): OffersState {
  const section = document.getElementById("offers")!;
  const toggles = [
    ...section.querySelectorAll<HTMLElement>("[data-bundle-toggle]"),
  ];
  const regions = section.querySelectorAll("[aria-live]");
  const region = regions[0] as HTMLElement;
  const p = region.querySelector("p")!;
  const spans = [...p.children];
  const squash = (s: string | null) => (s ?? "").replace(/\s+/g, " ").trim();
  const active = document.activeElement;
  return {
    labels: toggles.map((t) => squash(t.textContent)),
    pressed: toggles.map((t) => t.getAttribute("aria-pressed")),
    tickOpacity: toggles.map(
      (t) => getComputedStyle(t.querySelector('[data-part="tick"]')!).opacity,
    ),
    underlineOpacity: toggles.map(
      (t) =>
        getComputedStyle(t.querySelector("[data-bundle-underline]")!).opacity,
    ),
    liveRegions: regions.length,
    live: region.getAttribute("aria-live"),
    atomic: region.getAttribute("aria-atomic"),
    dataState: region.dataset.state,
    text: squash(region.textContent),
    numeral: spans.length === 2 ? squash(spans[0].textContent) : null,
    line: squash(spans[spans.length - 1].textContent),
    focusableInside: region.querySelectorAll(
      "a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]",
    ).length,
    sectionText: section.innerText,
    focus: active?.closest("[data-bundle-toggle]")
      ? `toggle:${squash(active.textContent)}`
      : (active?.tagName ?? ""),
  };
}

const offersState = (page: Page) => page.evaluate(readOffers);

/** Checks every visible and announced part of the state for `mask`. */
async function expectState(page: Page, mask: Mask, context: string) {
  const want = expected(mask);
  // The tick and the underline fade (J20); the state is read at rest.
  await settled(page);
  const state = await offersState(page);
  const on = (bit: number) => (mask & (1 << bit)) !== 0;
  expect(state, context).toMatchObject({
    labels: LABELS,
    pressed: CATEGORIES.map((_, bit) => String(on(bit))),
    tickOpacity: CATEGORIES.map((_, bit) => (on(bit) ? "1" : "0")),
    underlineOpacity: CATEGORIES.map((_, bit) => (on(bit) ? "1" : "0")),
    liveRegions: 1,
    live: "polite",
    atomic: "true",
    dataState: want.numeral === null ? "hint" : "discount",
    text: want.announced,
    numeral: want.numeral,
    line: want.text,
    focusableInside: 0,
  });
  // F4.3: never "0%", in the live region or anywhere readable in Offers.
  expect(state.text, `${context}: live region`).not.toMatch(ZERO_PERCENT);
  expect(state.sectionText, `${context}: #offers`).not.toMatch(ZERO_PERCENT);
  return state;
}

const toggle = (page: Page, bit: number) =>
  page.locator("#offers [data-bundle-toggle]").filter({ hasText: LABELS[bit] });

/** Clicks the toggles needed to go from `from` to `to`. */
async function select(page: Page, from: Mask, to: Mask) {
  for (let bit = 0; bit < CATEGORIES.length; bit += 1) {
    if (((from ^ to) & (1 << bit)) !== 0) await toggle(page, bit).click();
  }
  await expect(page.locator("#offers [aria-live]")).toHaveText(
    expected(to).announced,
    { useInnerText: false },
  );
}

/** Tabs from the top of the page until a bundle toggle has focus. */
async function tabToFirstToggle(page: Page) {
  for (let i = 0; i < 120; i += 1) {
    await page.keyboard.press("Tab");
    const onToggle = await page.evaluate(
      () => !!document.activeElement?.matches("[data-bundle-toggle]"),
    );
    if (onToggle) return;
  }
  throw new Error("Tab never reached a bundle toggle");
}

/** The focused element shows the DS §7.12 ring (focus-visible outline). */
function ringShown(min: number): boolean {
  const el = document.activeElement as HTMLElement;
  const cs = getComputedStyle(el);
  return (
    el.matches(":focus-visible") &&
    cs.outlineStyle !== "none" &&
    parseFloat(cs.outlineWidth) >= min
  );
}

const ALL_PROBE_VIEWPORTS = [
  MOBILE,
  { width: LG, height: 768 },
  DESKTOP,
] as const;

for (const viewport of VIEWPORTS) {
  test.describe(`Offers at ${viewport.width} × ${viewport.height}`, () => {
    test.use({ viewport });

    test("F4.1 to F4.3, S4: all 8 combinations by mouse; pressed state, tick, underline and live text follow content", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await expectState(page, 0, "at rest (S4)");
      let previous = (await offersState(page)).text;
      for (let i = 1; i < GRAY.length; i += 1) {
        const [from, to] = [GRAY[i - 1], GRAY[i]];
        await toggle(page, flipped(from, to)).click();
        const state = await expectState(page, to, `mouse ${from} → ${to}`);
        // F4.5: every toggle changes what is announced.
        expect(state.text, `mouse ${from} → ${to} changes the text`).not.toBe(
          previous,
        );
        previous = state.text;
      }
      // Every combination was visited (the Gray code is complete).
      expect(new Set(GRAY)).toEqual(new Set(MASKS));
    });

    test("F4.1 to F4.3: all 8 combinations by keyboard (Tab to each toggle, Space and Enter), focus stays and is ringed", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await tabToFirstToggle(page);
      let at = 0;
      expect((await offersState(page)).focus).toBe(`toggle:${LABELS[at]}`);
      let previous = (await offersState(page)).text;
      for (let i = 1; i < GRAY.length; i += 1) {
        const [from, to] = [GRAY[i - 1], GRAY[i]];
        const bit = flipped(from, to);
        while (at !== bit) {
          await page.keyboard.press(at < bit ? "Tab" : "Shift+Tab");
          at += at < bit ? 1 : -1;
          expect(
            (await offersState(page)).focus,
            `Tab moves along the toggles`,
          ).toBe(`toggle:${LABELS[at]}`);
        }
        // Alternate the two keys a button answers to.
        const key = i % 2 === 1 ? "Space" : "Enter";
        await page.keyboard.press(key);
        const state = await expectState(page, to, `${key} ${from} → ${to}`);
        expect(state.focus, "focus stays on the toggle").toBe(
          `toggle:${LABELS[bit]}`,
        );
        expect(await page.evaluate(ringShown, RING_MIN_WIDTH_PX)).toBe(true);
        expect(state.text).not.toBe(previous);
        previous = state.text;
      }
    });

    test("S3, S12: inside #offers Tab visits the three toggles, then the tel: Call, each with a visible ring", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await tabToFirstToggle(page);
      const stops: string[] = [];
      for (let i = 0; i < 10; i += 1) {
        const stop = await page.evaluate((min) => {
          const el = document.activeElement as HTMLElement;
          if (!el.closest("#offers")) return null;
          const name = (el.getAttribute("aria-label") ?? el.textContent ?? "")
            .replace(/\s+/g, " ")
            .trim();
          const cs = getComputedStyle(el);
          const ringed =
            el.matches(":focus-visible") &&
            cs.outlineStyle !== "none" &&
            parseFloat(cs.outlineWidth) >= min;
          const kind = el.matches("[data-bundle-toggle]")
            ? "toggle"
            : `${el.tagName.toLowerCase()} ${el.getAttribute("href")}`;
          return `${kind} | ${name} | ${ringed ? "ringed" : "NO RING"}`;
        }, RING_MIN_WIDTH_PX);
        if (stop === null) break;
        stops.push(stop);
        await page.keyboard.press("Tab");
      }
      expect(stops).toEqual([
        ...LABELS.map((label) => `toggle | ${label} | ringed`),
        `a ${telHref()} | ${copy.offers.call} | ringed`,
      ]);

      // S12: the accessible name is exactly the copy, standard 48 px, no icon.
      const call = page
        .locator("#offers")
        .getByRole("link", { name: copy.offers.call, exact: true });
      await expect(call).toHaveCount(1);
      await expect(call).toHaveAttribute("href", telHref());
      expect(await call.locator("svg").count()).toBe(0);
      const box = (await call.boundingBox())!;
      expect(Math.abs(box.height - CALL_HEIGHT_PX)).toBeLessThanOrEqual(
        LAYOUT_EPSILON_PX,
      );
    });

    test("S11: square 24 px box, 2 px underline the word's width on its line box's bottom", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await select(page, 0, 2 ** CATEGORIES.length - 1);
      const parts = await page
        .locator("#offers [data-bundle-toggle]")
        .evaluateAll((buttons) =>
          buttons.map((button) => {
            const svg = button.querySelector("svg")!.getBoundingClientRect();
            const line = button.querySelector("[data-bundle-underline]")!;
            const word = line.parentElement!.getBoundingClientRect();
            const u = line.getBoundingClientRect();
            return {
              box: [svg.width, svg.height],
              boxToWord: word.left - svg.right,
              underline: {
                height: u.height,
                left: u.left - word.left,
                right: u.right - word.right,
                bottom: u.bottom - word.bottom,
              },
              radius: getComputedStyle(
                button.querySelector("rect")!,
              ).getPropertyValue("rx"),
            };
          }),
        );
      for (const part of parts) {
        expect(part.box).toEqual([BOX_PX, BOX_PX]);
        expect(Math.abs(part.boxToWord - S10.boxToWord)).toBeLessThanOrEqual(
          SPACING_TOLERANCE_PX,
        );
        expect(
          Math.abs(part.underline.height - UNDERLINE_PX),
        ).toBeLessThanOrEqual(LAYOUT_EPSILON_PX);
        for (const edge of ["left", "right", "bottom"] as const) {
          expect(Math.abs(part.underline[edge])).toBeLessThanOrEqual(
            LAYOUT_EPSILON_PX,
          );
        }
        expect(["auto", "0px", ""]).toContain(part.radius);
      }
    });

    test("S13: text selected on the band is highlighted with the blush-300 token", async ({
      page,
    }) => {
      await gotoHydrated(page);
      const colours = await page.evaluate(() => {
        const section = document.getElementById("offers")!;
        const probe = document.createElement("span");
        probe.style.backgroundColor = "var(--color-blush-300)";
        section.append(probe);
        const token = getComputedStyle(probe).backgroundColor;
        probe.remove();
        const intro = section.querySelector("h2 + p")!;
        const line = section.querySelector("[aria-live] p span")!;
        return {
          token,
          intro: getComputedStyle(intro, "::selection").backgroundColor,
          line: getComputedStyle(line, "::selection").backgroundColor,
        };
      });
      expect(colours.token).not.toBe("");
      expect(colours.intro).toBe(colours.token);
      expect(colours.line).toBe(colours.token);
    });
  });
}

test.describe("F4.4, F4.5, S6: the live region on load", () => {
  test.use({ viewport: MOBILE });

  test("the static HTML already holds the starting hint; hydration changes nothing inside the live region", async ({
    page,
  }) => {
    // Hold the Next.js chunks until the static live region has been read
    // and watched, then let hydration run and count what it changed.
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    await page.route(/\/_next\/static\/.*\.js(\?.*)?$/, async (route) => {
      await gate;
      await route.continue();
    });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const before = await page.evaluate(() => {
      const region = document.querySelector<HTMLElement>(
        "#offers [aria-live]",
      )!;
      const w = window as unknown as {
        __region: Element;
        __mutations: string[];
      };
      w.__region = region;
      w.__mutations = [];
      new MutationObserver((records) => {
        for (const r of records) w.__mutations.push(r.type);
      }).observe(region, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
      });
      return {
        hydrated: Object.keys(
          document.querySelector("#offers [data-bundle-toggle]")!,
        ).some((key) => key.startsWith("__react")),
        text: region.textContent!.replace(/\s+/g, " ").trim(),
        live: region.getAttribute("aria-live"),
        atomic: region.getAttribute("aria-atomic"),
      };
    });
    expect(before).toEqual({
      hydrated: false,
      text: expected(0).announced,
      live: "polite",
      atomic: "true",
    });

    release();
    await waitForHydration(page);
    await fontsReady(page);
    await nextFrames(page);
    const after = await page.evaluate(() => {
      const w = window as unknown as {
        __region: Element;
        __mutations: string[];
      };
      const region = document.querySelector("#offers [aria-live]")!;
      return {
        sameNode: region === w.__region,
        mutations: w.__mutations,
        text: region.textContent!.replace(/\s+/g, " ").trim(),
      };
    });
    // Nothing announced on load: same node, same text, no mutation at all.
    expect(after).toEqual({
      sameNode: true,
      mutations: [],
      text: expected(0).announced,
    });

    // And the first toggle after hydration does change it (F4.5).
    await toggle(page, 0).click();
    await expectState(page, 1, "first toggle after load");
    const changed = await page.evaluate(
      () => (window as unknown as { __mutations: string[] }).__mutations.length,
    );
    expect(changed).toBeGreaterThan(0);
  });
});

/**
 * S5: the result cell is as tall as the tallest of the 8 results, so its
 * height, the note and the Call never move. Measured with bounding boxes in
 * every state, and with a layout-shift observer: the only nodes allowed to
 * shift are inside the live region itself (its content changes by design).
 */
for (const viewport of ALL_PROBE_VIEWPORTS) {
  test.describe(`S5 at ${viewport.width}`, () => {
    test.use({ viewport });

    test("the result cell's height, the note and the Call stay put across all 8 states; nothing outside the live region shifts", async ({
      page,
    }) => {
      await page.addInitScript(() => {
        const w = window as unknown as { __shifts: string[] };
        w.__shifts = [];
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as (PerformanceEntry & {
            value: number;
            sources?: { node?: Node | null }[];
          })[]) {
            for (const source of entry.sources ?? []) {
              const node = source.node;
              const el =
                node instanceof Element ? node : (node?.parentElement ?? null);
              if (!el?.closest("#offers")) continue;
              if (el.closest("[aria-live]")) continue;
              w.__shifts.push(
                `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)} ${entry.value}`,
              );
            }
          }
        }).observe({ type: "layout-shift", buffered: true });
      });
      await gotoHydrated(page);
      await page.locator("#offers").scrollIntoViewIfNeeded();
      await nextFrames(page);

      const measure = () =>
        page.evaluate(() => {
          const region = document.querySelector("#offers [aria-live]")!;
          const cell = region.parentElement!;
          const top = (sel: string) =>
            document.querySelector(sel)!.getBoundingClientRect().top;
          const c = cell.getBoundingClientRect();
          const layers = [...cell.children].map(
            (layer) => layer.getBoundingClientRect().height,
          );
          return {
            cellTop: c.top,
            cellHeight: c.height,
            tallestLayer: Math.max(...layers),
            visibleTop: region.getBoundingClientRect().top,
            visibleBottom: region.getBoundingClientRect().bottom,
            note: top("#offers [data-offers-note]"),
            call: top("#offers [data-offers-call]"),
            nextSection: document
              .getElementById("offers")!
              .getBoundingClientRect().bottom,
          };
        });

      const rest = await measure();
      for (let i = 1; i < GRAY.length; i += 1) {
        const [from, to] = [GRAY[i - 1], GRAY[i]];
        await toggle(page, flipped(from, to)).click();
        await expect(page.locator("#offers [aria-live]")).toHaveText(
          expected(to).announced,
        );
        await nextFrames(page);
        const now = await measure();
        const context = `${viewport.width}: ${from} → ${to}`;
        for (const key of [
          "cellTop",
          "cellHeight",
          "note",
          "call",
          "nextSection",
        ] as const) {
          expect(
            Math.abs(now[key] - rest[key]),
            `${context}: ${key} ${rest[key]} → ${now[key]}`,
          ).toBeLessThanOrEqual(LAYOUT_EPSILON_PX);
        }
        // The cell is the tallest result; the visible one sits at its top.
        expect(
          Math.abs(now.cellHeight - now.tallestLayer),
          context,
        ).toBeLessThanOrEqual(LAYOUT_EPSILON_PX);
        expect(
          Math.abs(now.visibleTop - now.cellTop),
          context,
        ).toBeLessThanOrEqual(LAYOUT_EPSILON_PX);
        expect(now.visibleBottom, context).toBeLessThanOrEqual(
          now.cellTop + now.cellHeight + LAYOUT_EPSILON_PX,
        );
      }
      await nextFrames(page);
      expect(
        await page.evaluate(
          () => (window as unknown as { __shifts: string[] }).__shifts,
        ),
      ).toEqual([]);
    });
  });
}

/** Rects of every text line under `el` (text node ranges), and boxes. */
function columnGeometry() {
  const region = document.querySelector("#offers [aria-live]")!;
  const column = region.parentElement!.parentElement!;
  const textRects = (el: Element) => {
    const range = document.createRange();
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const rects: { left: number; right: number }[] = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent!.trim()) continue;
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) {
        if (r.width > 0) rects.push({ left: r.left, right: r.right });
      }
    }
    return rects;
  };
  const span = (rects: { left: number; right: number }[]) => ({
    left: Math.min(...rects.map((r) => r.left)),
    right: Math.max(...rects.map((r) => r.right)),
  });
  const box = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right };
  };
  const spans = [...region.querySelector("p")!.children];
  const numeral = spans.length === 2 ? spans[0] : null;
  const line = spans[spans.length - 1];
  const note = document.querySelector("#offers [data-offers-note]")!;
  const call = document.querySelector("#offers [data-offers-call]")!;
  return {
    column: box(column),
    viewport: document.documentElement.clientWidth,
    numeral: numeral ? box(numeral) : null,
    line: span(textRects(line)),
    noteText: span(textRects(note)),
    gift: box(note.querySelector("svg")!),
    /** Y1: the Gift's vertical centre and the note's first line's. */
    giftMiddle: (() => {
      const r = note.querySelector("svg")!.getBoundingClientRect();
      return (r.top + r.bottom) / 2;
    })(),
    firstLineMiddle: (() => {
      const text = note.querySelector("span")!;
      const range = document.createRange();
      range.selectNodeContents(text);
      const first = [...range.getClientRects()].find((r) => r.width > 0)!;
      // The glyph box is centred in its line box (equal half-leading).
      return (first.top + first.bottom) / 2;
    })(),
    call: box(call),
    callText: span(textRects(call)),
  };
}

type Geometry = ReturnType<typeof columnGeometry>;
type Edges = { left: number; right: number };

const inside = (inner: Edges, outer: Edges) =>
  inner.left >= outer.left - EDGE_TOLERANCE_PX &&
  inner.right <= outer.right + EDGE_TOLERANCE_PX;

for (const width of [MOBILE.width, LG, DESKTOP.width] as const) {
  test.describe(`S8, S9, Y1 at ${width}: alignment of the result column`, () => {
    test.use({ viewport: { width, height: 900 } });

    test(`${width >= LG ? "right" : "left"}-aligned in all 8 states; the numeral stays in its column; the Gift is centred on the note's first line`, async ({
      page,
    }) => {
      await gotoHydrated(page);
      let mask = 0;
      for (const to of GRAY.slice(1)) {
        await select(page, mask, to);
        mask = to;
        const g: Geometry = await page.evaluate(columnGeometry);
        const context = `${width}: mask ${to} ${JSON.stringify(g)}`;
        const edge = width >= LG ? "right" : "left";
        const parts: [string, Edges | null][] = [
          ["numeral", g.numeral],
          ["line", g.line],
          ["gift", g.gift],
          ["call", g.call],
        ];
        for (const [name, part] of parts) {
          if (part === null) continue;
          // S8: nothing crosses the column edge, numeral included.
          expect(inside(part, g.column), `${context}: ${name} inside`).toBe(
            true,
          );
          // S9: on the aligned edge.
          expect(
            Math.abs(part[edge] - g.column[edge]),
            `${context}: ${name} on the ${edge} edge`,
          ).toBeLessThanOrEqual(EDGE_TOLERANCE_PX);
        }
        expect(inside(g.noteText, g.column), `${context}: note`).toBe(true);
        // The Gift sits on the aligned edge, 8 px from the note's text.
        const giftGap =
          width >= LG
            ? g.gift.left - g.noteText.right
            : g.noteText.left - g.gift.right;
        expect(
          Math.abs(giftGap - S10.giftToText),
          `${context}: Gift to text`,
        ).toBeLessThanOrEqual(SPACING_TOLERANCE_PX);
        // Y1: the Gift is centred on the note's first line box.
        expect(
          Math.abs(g.giftMiddle - g.firstLineMiddle),
          `${context}: Gift centred on the first line`,
        ).toBeLessThanOrEqual(EDGE_TOLERANCE_PX);
      }
    });
  });
}

for (const width of [LG, DESKTOP.width] as const) {
  test.describe(`Y2, Y3 at ${width}: WCAG 1.4.12 text spacing`, () => {
    test.use({ viewport: { width, height: 900 } });

    test("the result line, note and Call stay inside the column track in all 8 states; the numeral stays inside the viewport", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await page.addStyleTag({ content: TEXT_SPACING_CSS });
      await nextFrames(page);
      // The styles really apply (the test would pass vacuously otherwise).
      expect(
        await page.evaluate(
          () =>
            getComputedStyle(document.querySelector("#offers [aria-live] p")!)
              .letterSpacing,
        ),
      ).not.toBe("normal");

      let mask = 0;
      let cellHeight: number | null = null;
      for (const to of GRAY.slice(1)) {
        await select(page, mask, to);
        mask = to;
        await nextFrames(page);
        const g: Geometry = await page.evaluate(columnGeometry);
        const context = `${width}: mask ${to} ${JSON.stringify(g)}`;
        expect(inside(g.line, g.column), `${context}: line`).toBe(true);
        expect(inside(g.noteText, g.column), `${context}: note text`).toBe(
          true,
        );
        expect(inside(g.gift, g.column), `${context}: Gift`).toBe(true);
        expect(inside(g.call, g.column), `${context}: Call`).toBe(true);
        expect(inside(g.callText, g.call), `${context}: Call text`).toBe(true);
        // Y3 (accepted): the numeral may pass the column, never the viewport.
        if (g.numeral !== null) {
          expect(
            inside(g.numeral, { left: 0, right: g.viewport }),
            `${context}: numeral in the viewport`,
          ).toBe(true);
        }
        // S5 holds under text spacing too.
        const height = await page.evaluate(
          () =>
            document
              .querySelector("#offers [aria-live]")!
              .parentElement!.getBoundingClientRect().height,
        );
        cellHeight ??= height;
        expect(Math.abs(height - cellHeight), context).toBeLessThanOrEqual(
          LAYOUT_EPSILON_PX,
        );
      }
      // Nothing in Offers reaches past the viewport. Scoped to #offers: the
      // hero h1 overflows under text spacing at 1024 px, a separate,
      // pre-existing item (PRD §10, 21 Dec, Y3).
      expect(
        await page.evaluate(() => {
          const vw = document.documentElement.clientWidth;
          return [...document.querySelectorAll("#offers *")]
            .map((el) => ({ el, r: el.getBoundingClientRect() }))
            .filter(
              ({ r }) => r.width > 0 && (r.right > vw + 0.5 || r.left < -0.5),
            )
            .map(({ el }) => el.tagName.toLowerCase());
        }),
        "nothing in #offers passes the viewport under text spacing",
      ).toEqual([]);
    });
  });
}

/** S10 spacing between boxes (DS §7.11, brief §4.5 table). */
function spacing() {
  const q = (sel: string) => document.querySelector(sel)!;
  const r = (el: Element) => el.getBoundingClientRect();
  const section = q("#offers");
  const eyebrow = r(section.querySelector("p")!);
  const intro = r(q("#offers h2 + p"));
  const label = r(q("#offers-group"));
  const toggles = [...section.querySelectorAll("[data-bundle-toggle]")].map(r);
  const region = q("#offers [aria-live]");
  const cell = r(region.parentElement!);
  const spans = [...region.querySelector("p")!.children].map(r);
  const note = r(q("#offers [data-offers-note]"));
  const call = r(q("#offers [data-offers-call]"));
  return {
    introToGroup: label.top - intro.bottom,
    labelToToggle: toggles[0].top - label.bottom,
    togglesStacked: toggles.slice(1).map((t, i) => t.top - toggles[i].bottom),
    togglesRow: toggles.slice(1).map((t, i) => t.left - toggles[i].right),
    togglesToResult: cell.top - toggles[toggles.length - 1].bottom,
    numeralToLine: spans.length === 2 ? spans[1].top - spans[0].bottom : null,
    resultToNote: note.top - cell.bottom,
    noteToCall: call.top - note.bottom,
    paneTops: [eyebrow.top, label.top, cell.top],
  };
}

for (const width of [MOBILE.width, 768, LG, DESKTOP.width] as const) {
  test.describe(`S10 spacing at ${width}`, () => {
    test.use({ viewport: { width, height: 900 } });

    test("on the scale, in a hint and a discount state", async ({ page }) => {
      await gotoHydrated(page);
      const near = (value: number, want: number, what: string) =>
        expect(
          Math.abs(value - want),
          `${width}: ${what} ${value}`,
        ).toBeLessThanOrEqual(SPACING_TOLERANCE_PX);
      // The first selection with a discount, so a numeral is shown.
      const discount = MASKS.find((mask) => expected(mask).numeral !== null)!;
      for (const mask of [0, discount]) {
        await select(page, 0, mask);
        const s = await page.evaluate(spacing);
        near(s.labelToToggle, S10.labelToToggle, "label to first toggle");
        near(s.resultToNote, S10.resultToNote, "result cell to note");
        near(s.noteToCall, S10.noteToCall, "note to Call");
        if (s.numeralToLine !== null) {
          near(s.numeralToLine, S10.numeralToLine, "numeral to line");
        }
        if (width >= LG) {
          // Panes side by side, tops level with the eyebrow line.
          for (const top of s.paneTops) near(top, s.paneTops[0], "pane top");
          for (const gap of s.togglesStacked) {
            near(gap, S10.togglesStacked, "between toggles");
          }
        } else {
          near(s.introToGroup, S10.introToGroup, "intro to group");
          near(s.togglesToResult, S10.togglesToResult, "toggles to result");
          if (width >= 768) {
            for (const gap of s.togglesRow) {
              near(gap, S10.togglesRow, "toggles in a row");
            }
          } else {
            for (const gap of s.togglesStacked) {
              near(gap, S10.togglesStacked, "between toggles");
            }
          }
        }
        await select(page, mask, 0);
      }
    });
  });
}

/** The three offer results as `fill` builds them, in offer order (S7). */
const OFFER_RESULTS = offers.map((offer) =>
  expected(
    offer.categories.reduce(
      (mask, id) => mask | (1 << CATEGORIES.indexOf(id)),
      0,
    ),
  ),
);

type NoJs = {
  groupShown: boolean;
  resultShown: boolean;
  list: { numeral: string; line: string; left: number }[] | null;
  listLeft: number;
  noteShown: boolean;
  callShown: boolean;
  sectionText: string;
};

function readNoJs(): NoJs {
  const section = document.getElementById("offers")!;
  const shown = (el: Element | null) =>
    !!el && (el as HTMLElement).offsetParent !== null;
  const squash = (s: string | null) => (s ?? "").replace(/\s+/g, " ").trim();
  const list = section.querySelector("ul");
  return {
    groupShown: shown(section.querySelector('[role="group"]')),
    resultShown: shown(section.querySelector("[aria-live]")),
    list: shown(list)
      ? [...list!.querySelectorAll("li")].map((li) => ({
          numeral: squash(li.children[0].textContent),
          line: squash(li.children[1].textContent),
          left: Math.min(
            li.children[0].getBoundingClientRect().left,
            li.children[1].getBoundingClientRect().left,
          ),
        }))
      : null,
    listLeft: list ? list.getBoundingClientRect().left : 0,
    noteShown: shown(section.querySelector("[data-offers-note]")),
    callShown: shown(section.querySelector("[data-offers-call]")),
    sectionText: section.innerText,
  };
}

for (const viewport of VIEWPORTS) {
  test.describe(`S7 without JavaScript at ${viewport.width}`, () => {
    test.use({ viewport, javaScriptEnabled: false });

    test("the group and live result are hidden; the three offer results show as a left-aligned list; note and Call stay", async ({
      page,
    }) => {
      await page.goto("/");
      await fontsReady(page);
      const state = await page.evaluate(readNoJs);
      expect(state).toMatchObject({
        groupShown: false,
        resultShown: false,
        noteShown: true,
        callShown: true,
      });
      expect(
        state.list?.map(({ numeral, line }) => ({ numeral, line })),
      ).toEqual(
        OFFER_RESULTS.map(({ numeral, text }) => ({ numeral, line: text })),
      );
      for (const item of state.list ?? []) {
        expect(
          Math.abs(item.left - state.listLeft),
          "Y2: the no-JS list stays left-aligned",
        ).toBeLessThanOrEqual(EDGE_TOLERANCE_PX);
      }
      expect(state.sectionText).not.toMatch(ZERO_PERCENT);
    });
  });

  test.describe(`S7 with JavaScript at ${viewport.width}`, () => {
    test.use({ viewport });

    test("the static list is hidden; the group and the live result show", async ({
      page,
    }) => {
      await gotoHydrated(page);
      expect(await page.evaluate(readNoJs)).toMatchObject({
        groupShown: true,
        resultShown: true,
        list: null,
        noteShown: true,
        callShown: true,
      });
    });

    test("the no-JS loader (scripting: none rules applied) shows the same as a browser without JS", async ({
      page,
    }) => {
      expect(await gotoNoJsMarkup(page)).toBeGreaterThan(0);
      const state = await page.evaluate(readNoJs);
      expect(state).toMatchObject({ groupShown: false, resultShown: false });
      expect(state.list?.map((item) => item.numeral)).toEqual(
        OFFER_RESULTS.map((result) => result.numeral),
      );
    });
  });
}

test.describe("N1 in Offers: no horizontal scroll at 320 px in any state", () => {
  test.use({ viewport: { width: 320, height: 800 } });

  test("all 8 states", async ({ page }) => {
    await gotoHydrated(page);
    let mask = 0;
    for (const to of GRAY.slice(1)) {
      await select(page, mask, to);
      mask = to;
      const result = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const out = [...document.querySelectorAll("#offers *")]
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(
            ({ r }) => r.width > 0 && (r.right > vw + 0.5 || r.left < -0.5),
          )
          .map(({ el }) => el.tagName.toLowerCase());
        return { scroll: document.documentElement.scrollWidth, vw, out };
      });
      expect(result.scroll, `mask ${to}`).toBeLessThanOrEqual(result.vw);
      expect(result.out, `mask ${to}`).toEqual([]);
    }
  });
});

test.describe("prefers-reduced-motion: reduce", () => {
  test.use({ viewport: MOBILE, reducedMotion: "reduce" });

  test("toggling through all 8 states starts no animation (S14: T2.4 ships none)", async ({
    page,
  }) => {
    await gotoHydrated(page);
    let mask = 0;
    for (const to of GRAY.slice(1)) {
      await select(page, mask, to);
      mask = to;
      expect(
        await page.evaluate(() => document.getAnimations().length),
        `mask ${to}`,
      ).toBe(0);
    }
  });
});

/**
 * Review evidence only (QA definition of done: screenshots at 375 and 1440):
 * Offers at rest, in the all-three state and without JS. Asserts nothing.
 */
test.describe("evidence screenshots", () => {
  for (const viewport of VIEWPORTS) {
    test(`Offers at ${viewport.width}`, async ({ page, browser }) => {
      await page.setViewportSize(viewport);
      await gotoHydrated(page);
      const shoot = async (name: string, target: Page) => {
        const path = test
          .info()
          .outputPath(`offers-${viewport.width}-${name}.png`);
        await target.locator("#offers").screenshot({
          path,
          style: "header, [data-bottombar] { visibility: hidden !important; }",
        });
        await test.info().attach(`offers-${viewport.width}-${name}`, {
          path,
          contentType: "image/png",
        });
      };
      await shoot("rest", page);
      await select(page, 0, 2 ** CATEGORIES.length - 1);
      await page.mouse.move(0, 0);
      await page.evaluate(() => (document.activeElement as HTMLElement).blur());
      await shoot("all-three", page);

      const context = await browser.newContext({
        viewport,
        javaScriptEnabled: false,
        baseURL: test.info().project.use.baseURL,
      });
      const noJs = await context.newPage();
      await noJs.goto("/");
      await fontsReady(noJs);
      await shoot("no-js", noJs);
      await context.close();
    });
  }
});
