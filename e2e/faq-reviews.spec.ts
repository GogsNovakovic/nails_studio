import { expect, test, type Page } from "@playwright/test";

import { copy } from "@/content/copy";
import { testimonials } from "@/content/testimonials";
import { faqEntries } from "@/lib/schema";

import {
  FORCED_DARK,
  MOBILE,
  enlargeText,
  fontsReady,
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
    const outside = await page.evaluate(() => {
      const { clientWidth } = document.documentElement;
      const found: string[] = [];
      for (const id of ["studio", "faq", "reviews", "visit"]) {
        const section = document.getElementById(id)!;
        const texts = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
        for (let text = texts.nextNode(); text; text = texts.nextNode()) {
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

for (const width of [320, 375, 767, 768, 1440]) {
  test(`J22: Reviews at ${width}: no tab stop and no region but the section; every quote is in the accessibility tree`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await fontsReady(page);

    // The section itself is the only region (it is named by its heading).
    const tree = await reviewsTree(page);
    expect(
      tree.filter(({ role }) => role === "region").map(({ name }) => name),
    ).toEqual([copy.reviews.heading.text]);
    expect(tree.filter(({ role }) => role === "listitem")).toHaveLength(
      quotes.length - 1,
    );
    const texts = tree
      .filter(({ role }) => role === "StaticText")
      .map(({ name }) => name);
    for (const quote of quotes) expect(texts).toContain(quote);

    expect(await stopsInReviews(page)).toEqual([]);
  });
}

for (const width of [320, 375]) {
  test(`J22, brief §4.10 at ${width}: the short quotes stand one under the other, 32 px apart, each fully inside the content width`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await fontsReady(page);

    const { content, column, items } = await page.evaluate(() => {
      const section = document.getElementById("reviews")!;
      const edges = (el: Element) => {
        const { left, right, top, bottom } = el.getBoundingClientRect();
        return { left, right, top, bottom };
      };
      return {
        // The featured quote takes the full content width.
        content: edges(section.querySelector("figure")!),
        // The heading starts beside the number column.
        column: edges(section.querySelector("h2")!).left,
        items: [...section.querySelectorAll("li")].map((li) => {
          const range = document.createRange();
          range.selectNodeContents(li);
          const lines = [...range.getClientRects()];
          return {
            ...edges(li),
            textLeft: Math.min(...lines.map((line) => line.left)),
            textRight: Math.max(...lines.map((line) => line.right)),
          };
        }),
      };
    });
    expect(items).toHaveLength(quotes.length - 1);
    for (const [i, item] of items.entries()) {
      expect(Math.abs(item.left - column)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(item.right - content.right)).toBeLessThanOrEqual(0.5);
      expect(item.textLeft).toBeGreaterThanOrEqual(content.left - 0.5);
      expect(item.textRight).toBeLessThanOrEqual(content.right + 0.5);
      if (i > 0) {
        const gap = item.top - items[i - 1].bottom;
        expect(Math.abs(gap - 32)).toBeLessThanOrEqual(0.5);
      }
    }
  });
}
