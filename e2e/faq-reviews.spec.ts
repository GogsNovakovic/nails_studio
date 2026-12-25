import { expect, test, type Page } from "@playwright/test";

import { copy } from "@/content/copy";
import { testimonials } from "@/content/testimonials";
import { faqEntries } from "@/lib/schema";

import {
  FORCED_DARK,
  MOBILE,
  enlargeText,
  fontsReady,
  nextFrames,
  systemColour,
} from "./helpers";

/**
 * FAQ (T2.8, F13.1) and Reviews (T2.9, brief §4.10) in the browser. Both are
 * Server Components, so nothing here waits for hydration. F13.2 (the JSON-LD
 * equals the visible text) is checked in `tests/built-html.test.ts`.
 */

const entries = faqEntries();

for (const javaScriptEnabled of [true, false]) {
  test.describe(`F13.1 with JavaScript ${javaScriptEnabled ? "on" : "off"}`, () => {
    test.use({ javaScriptEnabled, viewport: MOBILE });

    test("every item opens and closes by click, on its own", async ({
      page,
    }) => {
      await page.goto("/");
      const items = page.locator("#faq details");
      await expect(items).toHaveCount(entries.length);
      for (const [i, { question, answer }] of entries.entries()) {
        const text = items.nth(i).getByText(answer, { exact: true });
        await expect(text, question).toBeHidden();
        await items.nth(i).locator("summary").click();
        await expect(text, question).toBeVisible();
      }
      // None of them closed when the next one opened.
      await expect(page.locator("#faq details[open]")).toHaveCount(
        entries.length,
      );
      for (const [i, { answer }] of entries.entries()) {
        await items.nth(i).locator("summary").click();
        await expect(
          items.nth(i).getByText(answer, { exact: true }),
        ).toBeHidden();
      }
    });

    test("Tab reaches each question; Enter and Space open and close it", async ({
      page,
    }) => {
      await page.goto("/");
      const items = page.locator("#faq details");
      await items.first().locator("summary").focus();
      for (const [i, { answer }] of entries.entries()) {
        if (i > 0) await page.keyboard.press("Tab");
        await expect(items.nth(i).locator("summary")).toBeFocused();
        const text = items.nth(i).getByText(answer, { exact: true });
        await page.keyboard.press("Enter");
        await expect(text).toBeVisible();
        await page.keyboard.press("Space");
        await expect(text).toBeHidden();
      }
    });
  });
}

test("the plus in forced colours, dark: CanvasText on every item", async ({
  page,
}) => {
  await page.emulateMedia(FORCED_DARK);
  await page.goto("/");
  const strokes = await page
    .locator("[data-faq-plus] path")
    .evaluateAll((paths) => paths.map((el) => getComputedStyle(el).stroke));
  expect(strokes).toHaveLength(2 * entries.length);
  expect([...new Set(strokes)]).toEqual([
    await systemColour(page, "CanvasText"),
  ]);
});

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`200% text at ${width}: no text of The studio, FAQ, Reviews and Visit leaves the page`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await enlargeText(page, 200);
    await fontsReady(page);
    // The swipe row scrolls by itself, so its quotes may stand outside.
    const outside = await page.evaluate(() => {
      const { clientWidth } = document.documentElement;
      const found: string[] = [];
      for (const id of ["studio", "faq", "reviews", "visit"]) {
        const section = document.getElementById(id)!;
        const texts = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
        for (let text = texts.nextNode(); text; text = texts.nextNode()) {
          if (text.parentElement!.closest("[data-reviews-row]")) continue;
          const range = document.createRange();
          range.selectNodeContents(text);
          for (const { left, right } of range.getClientRects()) {
            if (left < -0.5 || right > clientWidth + 0.5) {
              found.push(`${id}: ${text.textContent}`);
            }
          }
        }
      }
      return found;
    });
    expect(outside).toEqual([]);
  });
}

type Node = { role: string; name: string };

/** Chromium's own accessibility tree of the Reviews section. */
async function reviewsTree(page: Page): Promise<Node[]> {
  const cdp = await page.context().newCDPSession(page);
  const { root } = await cdp.send("DOM.getDocument");
  const { nodeId } = await cdp.send("DOM.querySelector", {
    nodeId: root.nodeId,
    selector: "#reviews",
  });
  const { nodes } = await cdp.send("Accessibility.queryAXTree", { nodeId });
  return nodes
    .filter((node) => !node.ignored)
    .map((node) => ({
      role: String(node.role?.value),
      name: String(node.name?.value ?? ""),
    }));
}

/** Tabs from the last question to the first stop after Reviews. */
async function stopsInReviews(page: Page): Promise<string[]> {
  await page.locator("#faq summary").last().focus();
  const stops: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    await page.keyboard.press("Tab");
    const stop = await page.evaluate(() => {
      const el = document.activeElement!;
      return el.closest("#reviews")
        ? (el.getAttribute("aria-label") ?? el.tagName)
        : null;
    });
    if (stop === null) return stops;
    stops.push(stop);
  }
  throw new Error("Tab never left Reviews");
}

const quotes = testimonials.map(({ quote }) => quote);
const { rowLabel } = copy.reviews;

for (const width of [375, 767, 768, 1440]) {
  const swipes = width < 768;
  test(`Reviews at ${width}: ${swipes ? "one tab stop, a named region the arrow keys scroll" : "no tab stop and no region"}; every quote is in the accessibility tree`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await fontsReady(page);

    const tree = await reviewsTree(page);
    expect(
      tree.filter(({ role, name }) => role === "region" && name === rowLabel),
    ).toHaveLength(swipes ? 1 : 0);
    expect(tree.filter(({ role }) => role === "listitem")).toHaveLength(
      quotes.length - 1,
    );
    const texts = tree
      .filter(({ role }) => role === "StaticText")
      .map(({ name }) => name);
    for (const quote of quotes) expect(texts).toContain(quote);

    expect(await stopsInReviews(page)).toEqual(swipes ? [rowLabel] : []);
    if (!swipes) return;

    // The focused region scrolls to its end and back with the arrow keys.
    const row = page.locator("[data-reviews-row]");
    await row.focus();
    const left = () => row.evaluate((el) => el.scrollLeft);
    const end = await row.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(end).toBeGreaterThan(0);
    for (const [key, target] of [
      ["ArrowRight", end],
      ["ArrowLeft", 0],
    ] as const) {
      await expect(async () => {
        await page.keyboard.press(key);
        await nextFrames(page);
        expect(Math.abs((await left()) - target)).toBeLessThanOrEqual(1);
      }).toPass({ timeout: 15_000, intervals: [100] });
    }
  });
}
