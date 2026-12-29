import { expect, test, type Page } from "@playwright/test";

import { copy } from "@/content/copy";

import {
  LANDING_OFFSET_PX,
  LANDING_TOLERANCE_PX,
  MOBILE,
  TAB_IDS,
  enlargeText,
  gotoHydrated,
  gotoNotFound,
  nextFrames,
  overflowing,
  settled,
} from "./helpers";

/**
 * Enlarged text on phones (T2.12; WCAG 1.4.4, 1.4.12; PRD §10, 23 Dec, J1).
 * Real mobile emulation: there, content wider than the screen widens the
 * layout viewport, which a resized desktop window does not show.
 */

/** WCAG 1.4.12: the visitor's own text spacing. */
const TEXT_SPACING_CSS = `
  * {
    line-height: 1.5 !important;
    letter-spacing: 0.12em !important;
    word-spacing: 0.16em !important;
  }
  p { margin-bottom: 2em !important; }
`;

const CASES = [
  ...[320, 375].flatMap((width) =>
    [130, 150, 200].map((percent) => ({
      width,
      name: `${percent}% text`,
      apply: (page: Page) => enlargeText(page, percent),
    })),
  ),
  ...[320, 375, 768, 1024].map((width) => ({
    width,
    name: "WCAG 1.4.12 text spacing",
    apply: async (page: Page) => {
      await page.addStyleTag({ content: TEXT_SPACING_CSS });
    },
  })),
];

async function expectNoOverflow(page: Page, width: number, where: string) {
  await nextFrames(page);
  const { docWidth, out } = await page.evaluate(overflowing);
  expect.soft(out, where).toEqual([]);
  expect(docWidth, `${where}: page width`).toBeLessThanOrEqual(width);
  expect(
    await page.evaluate(() => window.innerWidth),
    `${where}: layout viewport`,
  ).toBe(width);
}

for (const { width, name, apply } of CASES) {
  test.describe(`phone at ${width} px, ${name}`, () => {
    test.use({
      viewport: { width, height: width < 768 ? 667 : 1024 },
      isMobile: true,
      hasTouch: true,
    });

    test("J1, N1: no sideways overflow on the home page, in any Prices tab, or on the 404", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await apply(page);
      for (const id of TAB_IDS) {
        const tab = page.locator(`#prices-tab-${id}`);
        await tab.tap();
        await expect(tab).toHaveAttribute("aria-selected", "true");
        await expectNoOverflow(page, width, `tab ${id}`);
      }
      await gotoNotFound(page);
      await apply(page);
      await expectNoOverflow(page, width, "404");
    });
  });
}

test.describe("phone at 375 × 667, 200% text", () => {
  test.use({ viewport: MOBILE, isMobile: true, hasTouch: true });

  test("J1, DS §7.18: the open lightbox keeps Previous, Next and Close on screen, and Previous works", async ({
    page,
  }) => {
    await gotoHydrated(page);
    await enlargeText(page, 200);
    await page.locator("#gallery a[data-lightbox-open]").nth(1).tap();
    const dialog = page.getByRole("dialog", { name: copy.lightbox.label });
    for (const name of [
      copy.lightbox.close,
      copy.lightbox.next,
      copy.lightbox.previous,
    ]) {
      const button = dialog.getByRole("button", { name, exact: true });
      await expect(button).toBeInViewport({ ratio: 1 });
      // The box is in layout px: a widened viewport would push it past 375.
      const { x, width } = (await button.boundingBox())!;
      expect(x, name).toBeGreaterThanOrEqual(0);
      expect(x + width, name).toBeLessThanOrEqual(MOBILE.width);
    }
    const photo = dialog.getByRole("img");
    const before = await photo.getAttribute("alt");
    await dialog
      .getByRole("button", { name: copy.lightbox.previous, exact: true })
      .tap();
    // Both photos are on show during the 200 ms cross-fade (J20).
    await settled(page);
    await expect(photo).not.toHaveAttribute("alt", before!);
  });
});

for (const width of [768, 1024]) {
  test(`J1, DS §7.16 at ${width}, 200% text: the wrapped header scrolls away, so a link still lands in view`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await gotoHydrated(page);
    await enlargeText(page, 200);
    await page
      .getByRole("navigation", { name: copy.header.navLabel })
      .getByRole("link", { name: copy.header.nav[1].label, exact: true })
      .click();
    // The 8 + 8 px of scroll padding and margin; the margin is in rem.
    const want = LANDING_OFFSET_PX + 8;
    await expect
      .poll(() =>
        page.evaluate(
          (offset) =>
            Math.abs(
              document.getElementById("prices")!.getBoundingClientRect().top -
                offset,
            ),
          want,
        ),
      )
      .toBeLessThanOrEqual(LANDING_TOLERANCE_PX);
    await expect(page.locator("header")).not.toBeInViewport();
  });
}
