import { expect, test, type Page } from "@playwright/test";

import {
  TAB_IDS,
  VIEWPORTS,
  fontsReady,
  gotoHydrated,
  landed,
  gotoNotFound,
  nextFrames,
  overflowing,
  pricesState,
  toTop,
} from "./helpers";

/**
 * Whole-page checks every task re-runs (QA definition of done; AGENTS DoD):
 * a keyboard-only pass at 375 and 1440, `prefers-reduced-motion: reduce`,
 * and no horizontal scroll from 320 px up (N1). Ported from T2.3's scratch
 * `qa3.cjs` (keyboard), `qa.cjs` (reduced motion, overflow).
 */

type Stop = {
  desc: string;
  ringed: boolean;
  ok: boolean;
  inPrices: boolean;
  inBar: boolean;
  inFooter: boolean;
  isSkipLink: boolean;
};

/** Describes the focused element and whether the user can see it and its ring. */
function focusStop(): Stop | null {
  const el = document.activeElement as HTMLElement | null;
  if (!el || el === document.body) return null;
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const header = document.querySelector("header")!.getBoundingClientRect();
  const bar = document.querySelector<HTMLElement>("[data-bottombar]");
  const barRect = bar?.getBoundingClientRect();
  const barShown =
    !!bar &&
    !!barRect &&
    getComputedStyle(bar).display !== "none" &&
    barRect.height > 0 &&
    barRect.top < innerHeight;
  const lo = header.bottom;
  const hi = barShown ? barRect!.top : innerHeight;
  const outline =
    cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2;
  const ringed =
    el.matches(":focus-visible") && (outline || cs.boxShadow !== "none");
  const reach = outline
    ? parseFloat(cs.outlineOffset) + parseFloat(cs.outlineWidth)
    : 0;
  // What the user sees 4 px inside the top-left corner is this element. A
  // round corner starts further in, or the point would lie outside it.
  const radius = Math.min(
    parseFloat(cs.borderTopLeftRadius) || 0,
    r.width / 2,
    r.height / 2,
  );
  const inset = 4 + radius * (1 - Math.SQRT1_2);
  const x = Math.min(Math.max(r.left + inset, 0), innerWidth - 1);
  const y = Math.min(Math.max(r.top + inset, 0), innerHeight - 1);
  const hit = document.elementFromPoint(x, y);
  const topmost = !!hit && (hit === el || el.contains(hit));
  const inChrome = !!el.closest("header") || (!!bar && bar.contains(el));
  let ok: boolean;
  if (inChrome || cs.position === "fixed") {
    // Header, bar, skip link: painted above the page.
    ok = topmost;
  } else if (r.height + 2 * reach <= hi - lo) {
    // Fits between header and bar: wholly visible, ring included.
    ok = r.top - reach >= lo - 0.5 && r.bottom + reach <= hi + 0.5 && topmost;
  } else {
    // Taller than the band (a long panel): it fills a real slice of the band
    // and is what the user sees there. Tab shows its top edge, Shift+Tab its
    // bottom edge; both meet WCAG 2.4.11 (not entirely hidden).
    const top = Math.max(r.top, lo);
    const bottom = Math.min(r.bottom, hi);
    const mid = document.elementFromPoint(x, (top + bottom) / 2);
    ok =
      bottom - top >= Math.min(44, hi - lo) &&
      !!mid &&
      (mid === el || el.contains(mid));
  }
  const label = (el.getAttribute("aria-label") || el.textContent || "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 30);
  return {
    desc: `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""} ${label}`,
    ringed,
    ok,
    inPrices: !!el.closest("#prices"),
    inBar: !!bar && bar.contains(el),
    inFooter: !!el.closest("footer"),
    isSkipLink: el.matches('a[href="#main"]'),
  };
}

const MAX_STOPS = 150;

/** Presses `key` until focus leaves the page or comes back to the first stop. */
async function walk(page: Page, key: "Tab" | "Shift+Tab"): Promise<Stop[]> {
  const stops: Stop[] = [];
  for (let i = 0; i < MAX_STOPS; i += 1) {
    await page.keyboard.press(key);
    await nextFrames(page, 1);
    const stop = await page.evaluate(focusStop);
    if (stop === null) break;
    if (stops.length > 0 && stops[0].desc === stop.desc) break;
    stops.push(stop);
  }
  return stops;
}

async function keyboardPass(page: Page, narrow: boolean, video: boolean) {
  await gotoHydrated(page);
  // The pause button arrives with the video (F12.2), so it is there for the
  // whole walk or, with reduced motion, not at all.
  const pause = page.locator("[data-hero-video] button");
  if (video) await expect(pause).toBeVisible();
  else await expect(pause).toHaveCount(0);
  const forward = await walk(page, "Tab");
  expect(forward.length, "the walk ends: focus leaves the page").toBeLessThan(
    MAX_STOPS,
  );
  expect(forward.length).toBeGreaterThan(10);
  expect(forward[0].isSkipLink, "first stop is the skip link").toBe(true);
  expect(
    forward.filter((stop) => !stop.ringed || !stop.ok),
    "every stop has a visible ring and is not under the header or bar",
  ).toEqual([]);
  // Prices adds exactly two stops: the selected tab, then its panel.
  expect(
    forward.filter((stop) => stop.inPrices).map((stop) => stop.desc),
  ).toEqual([
    expect.stringMatching(new RegExp(`^button#prices-tab-${TAB_IDS[0]} `)),
    expect.stringMatching(new RegExp(`^div#prices-panel-${TAB_IDS[0]} `)),
  ]);
  const last = forward[forward.length - 1];
  if (narrow) expect(last.inBar, `last stop ${last.desc}`).toBe(true);
  else expect(last.inFooter, `last stop ${last.desc}`).toBe(true);

  // Shift+Tab back from past the end visits the same stops in reverse, and
  // none of them hides under the sticky header (PRD §10, 17 Dec, R3).
  const backward = await walk(page, "Shift+Tab");
  expect(
    backward.filter((stop) => !stop.ringed || !stop.ok),
    "Shift+Tab: every stop visible and ringed",
  ).toEqual([]);
  expect(backward.map((stop) => stop.desc)).toEqual(
    forward.map((stop) => stop.desc).reverse(),
  );
}

for (const viewport of VIEWPORTS) {
  test.describe(`keyboard only at ${viewport.width} × ${viewport.height}`, () => {
    test.use({ viewport });

    test("Tab and Shift+Tab reach every control, visibly, in order", async ({
      page,
    }) => {
      await keyboardPass(page, viewport.width < 768, true);
    });

    test("the 404: Tab and Shift+Tab reach every control, visibly, in order", async ({
      page,
    }) => {
      await gotoNotFound(page);
      const forward = await walk(page, "Tab");
      const backward = await walk(page, "Shift+Tab");
      expect(forward[0].isSkipLink).toBe(true);
      expect(
        [...forward, ...backward].filter((stop) => !stop.ringed || !stop.ok),
      ).toEqual([]);
      expect(backward.map((stop) => stop.desc)).toEqual(
        forward.map((stop) => stop.desc).reverse(),
      );
      // Every link and button on show is a stop: none is skipped.
      const shown = await page
        .locator("a[href], button")
        .filter({ visible: true })
        .count();
      expect(forward).toHaveLength(shown);
    });

    test("the skip link moves the focus start into main", async ({ page }) => {
      await gotoHydrated(page);
      await page.keyboard.press("Tab");
      expect((await page.evaluate(focusStop))?.isSkipLink).toBe(true);
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/#main$/);
      await page.keyboard.press("Tab");
      expect(
        await page.evaluate(() => !!document.activeElement?.closest("main")),
      ).toBe(true);
    });
  });
}

/** Elements whose transition or animation moves something, with any duration. */
function movingElements(): string[] {
  const MOTION =
    /^(all|transform|translate|scale|rotate|top|right|bottom|left|inset.*|margin.*|width|height|offset.*)$/;
  const moving: string[] = [];
  for (const el of document.querySelectorAll<HTMLElement>("*")) {
    const cs = getComputedStyle(el);
    const props = cs.transitionProperty.split(",").map((p) => p.trim());
    const durations = cs.transitionDuration.split(",").map(parseFloat);
    const transitions = props.some(
      (prop, i) => MOTION.test(prop) && durations[i % durations.length] > 0,
    );
    const animated =
      cs.animationName !== "none" &&
      cs.animationDuration.split(",").some((d) => parseFloat(d) > 0);
    if (transitions || animated) {
      moving.push(
        `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)}`,
      );
    }
  }
  return moving;
}

for (const viewport of VIEWPORTS) {
  test.describe(`prefers-reduced-motion: reduce at ${viewport.width}`, () => {
    test.use({ viewport, reducedMotion: "reduce" });

    test("nothing moves: no running animations, no motion transitions, no smooth scroll, no video", async ({
      page,
    }) => {
      const media: string[] = [];
      page.on("request", (request) => {
        if (
          request.resourceType() === "media" ||
          /\.(mp4|webm|mov|m4v)(\?|$)/.test(request.url())
        ) {
          media.push(request.url());
        }
      });
      await gotoHydrated(page);
      expect(
        await page.evaluate(
          () => matchMedia("(prefers-reduced-motion: reduce)").matches,
        ),
      ).toBe(true);
      expect(
        await page.evaluate(() =>
          document.getAnimations().map((a) => a.id || a.constructor.name),
        ),
      ).toEqual([]);
      expect(await page.evaluate(movingElements)).toEqual([]);
      expect(
        await page.evaluate(
          () => getComputedStyle(document.documentElement).scrollBehavior,
        ),
      ).not.toBe("smooth");
      // F12.3 (guards T4.2): with reduced motion no video is downloaded.
      expect(media).toEqual([]);
    });

    test("F1.4: a Services row jumps to Prices at once, no smooth scroll", async ({
      page,
    }) => {
      await gotoHydrated(page);
      for (const id of [TAB_IDS[3], TAB_IDS[1]]) {
        await toTop(page);
        await page.locator(`a[data-prices-tab="${id}"]`).click();
        // Two frames after the click, not a poll: a smooth scroll would still be moving.
        await nextFrames(page);
        const state = await pricesState(page);
        expect(landed(state), JSON.stringify(state)).toBe(true);
        expect(state.selected).toEqual([id]);
      }
    });

    test("keyboard pass still holds", async ({ page }) => {
      await keyboardPass(page, viewport.width < 768, false);
    });
  });
}

const OVERFLOW_WIDTHS = [320, 375, 768, 1024, 1440] as const;

test.describe("N1: no horizontal scroll from 320 px up", () => {
  for (const width of OVERFLOW_WIDTHS) {
    test(`at ${width} px, every Prices tab`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await gotoHydrated(page);
      for (const id of TAB_IDS) {
        await page.locator(`#prices-tab-${id}`).click();
        await expect(page.locator(`#prices-tab-${id}`)).toHaveAttribute(
          "aria-selected",
          "true",
        );
        const result = await page.evaluate(overflowing);
        expect(result.docWidth, `tab ${id}`).toBeLessThanOrEqual(
          result.viewport,
        );
        expect(result.out, `tab ${id}`).toEqual([]);
      }
    });
  }

  test("the 404 at every width", async ({ page }) => {
    await gotoNotFound(page);
    for (const width of OVERFLOW_WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      await nextFrames(page);
      const { docWidth, viewport, out } = await page.evaluate(overflowing);
      expect(docWidth, `${width} px`).toBeLessThanOrEqual(viewport);
      expect(out, `${width} px`).toEqual([]);
    }
  });

  test.describe("without JavaScript", () => {
    test.use({
      javaScriptEnabled: false,
      viewport: { width: 320, height: 800 },
    });

    test("at 320 px, all panels shown", async ({ page }) => {
      await page.goto("/");
      await fontsReady(page);
      const result = await page.evaluate(overflowing);
      expect(result.docWidth).toBeLessThanOrEqual(result.viewport);
      expect(result.out).toEqual([]);
    });
  });
});

test("J14, DS §4.3: every H2 and its <em> are set at opsz 18, no h1 or h3 is", async ({
  page,
}) => {
  await gotoHydrated(page);
  const found = await page.evaluate(() =>
    [...document.querySelectorAll("h1, h2, h3")].map((heading) => ({
      tag: heading.tagName,
      own: getComputedStyle(heading).fontVariationSettings,
      em: [...heading.querySelectorAll("em")].map(
        (em) => getComputedStyle(em).fontVariationSettings,
      ),
    })),
  );
  const tags = new Set(found.map(({ tag }) => tag));
  expect([...tags].sort()).toEqual(["H1", "H2", "H3"]);
  for (const { tag, own, em } of found) {
    const want = tag === "H2" ? '"opsz" 18' : "normal";
    expect(own, tag).toBe(want);
    // DS §4.2: one italic word in the h1 and in every h2, none in an h3.
    expect(em, `${tag} em`).toEqual(tag === "H3" ? [] : [want]);
  }
});
