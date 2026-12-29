import { expect, test, type Page } from "@playwright/test";

import { copy, sections } from "@/content/copy";
import { shades } from "@/content/shades";

import {
  DESKTOP,
  HEADER_PROBE,
  LANDING_TOLERANCE_PX,
  MOBILE,
  VIEWPORTS,
  gotoHydrated,
  landingError,
  nextFrames,
  toTop,
} from "./helpers";

/**
 * Navigation (T2.12; F1.1, F1.2, F1.4; DS §7.16; PRD §10, 24 Dec, J16): where
 * an anchor lands and how it gets there, the active item, and the header in
 * very short viewports.
 */

const TABLET = { width: 768, height: 1024 } as const;
const HEADER_LINKS = copy.header.nav;
const BAR_LINKS = [copy.bottomBar.prices, copy.bottomBar.hours] as const;

/** The section links on show at a width: the header's, or the bar's (DS §7.16). */
const linksAt = (width: number) =>
  width < 768
    ? ({ landmark: copy.bottomBar.label, links: BAR_LINKS } as const)
    : ({ landmark: copy.header.navLabel, links: HEADER_LINKS } as const);

const navLink = (page: Page, landmark: string, name: string) =>
  page
    .getByRole("navigation", { name: landmark })
    .getByRole("link", { name, exact: true });

/** Records every scroll position from now on, or from the first byte. */
function recordScroll(): void {
  const w = window as unknown as { __scrolls: number[] };
  w.__scrolls = [];
  window.addEventListener("scroll", () => w.__scrolls.push(window.scrollY));
}
const scrolls = (page: Page) =>
  page.evaluate(() => (window as unknown as { __scrolls: number[] }).__scrolls);
const forgetScrolls = (page: Page) =>
  page.evaluate(() => {
    (window as unknown as { __scrolls: number[] }).__scrolls.length = 0;
  });

/** Positions on the way: past the top, and short of 90% of where it ended. */
async function onTheWay(page: Page): Promise<number[]> {
  const end = await page.evaluate(() => window.scrollY);
  return (await scrolls(page)).filter((y) => y > 0 && y < end * 0.9);
}

/** Section ids the header marks as current. */
const current = (page: Page) =>
  page
    .locator("header [aria-current]")
    .evaluateAll((links) =>
      links.map((a) => [
        a.getAttribute("href")!.replace(/^#/, ""),
        a.getAttribute("aria-current"),
      ]),
    );

for (const viewport of [MOBILE, TABLET, DESKTOP]) {
  test.describe(`navigation at ${viewport.width} × ${viewport.height}`, () => {
    test.use({ viewport });
    const { landmark, links } = linksAt(viewport.width);

    test("F1.1: each section link glides to its section, 16 px below the header, heading in view, item marked", async ({
      page,
    }) => {
      await page.addInitScript(recordScroll);
      await gotoHydrated(page);
      for (const { label, section } of links) {
        await toTop(page);
        await forgetScrolls(page);
        await navLink(page, landmark, label).click();
        await expect
          .poll(() => page.evaluate(landingError, section), label)
          .toBeLessThanOrEqual(LANDING_TOLERANCE_PX);
        await expect(page).toHaveURL(`/#${section}`);
        expect(
          (await onTheWay(page)).length,
          `${label} glides`,
        ).toBeGreaterThan(0);
        const [h2, header] = await page.evaluate(
          (id) => [
            document.querySelector(`#${id} h2`)!.getBoundingClientRect().top,
            document.querySelector("header")!.getBoundingClientRect().bottom,
          ],
          section,
        );
        expect(h2, `${label}: heading clear of the header`).toBeGreaterThan(
          header,
        );
        await expect.poll(() => current(page)).toEqual([[section, "true"]]);
      }
    });

    test("F1.4: with reduced motion each link jumps", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript(recordScroll);
      await gotoHydrated(page);
      for (const { label, section } of links) {
        await toTop(page);
        await forgetScrolls(page);
        await navLink(page, landmark, label).click();
        await expect
          .poll(() => page.evaluate(landingError, section), label)
          .toBeLessThanOrEqual(LANDING_TOLERANCE_PX);
        expect(await onTheWay(page), label).toEqual([]);
      }
    });
  });
}

for (const viewport of [TABLET, DESKTOP]) {
  test(`F1.2 at ${viewport.width}: the item of the section across the top third is marked; none over the hero, the Gallery and the other sections without an item`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await gotoHydrated(page);
    expect(await current(page), "hero").toEqual([]);
    const marked = (id: string | undefined) =>
      HEADER_LINKS.some(({ section }) => section === id) ? [[id, "true"]] : [];
    for (const [i, { id }] of sections.entries()) {
      // The section's top just under the line, then just over it.
      for (const [offset, want] of [
        [4, marked(sections[i - 1]?.id)],
        [-4, marked(id)],
      ] as const) {
        await page.evaluate(
          ([section, by]) => {
            const { top } = document
              .getElementById(section)!
              .getBoundingClientRect();
            window.scrollBy({
              top: top - window.innerHeight / 3 - by,
              behavior: "instant",
            });
          },
          [id, offset] as const,
        );
        await nextFrames(page);
        expect(await current(page), `${id} ${offset} px from the line`).toEqual(
          want,
        );
      }
    }
  });
}

test("DS §7.16: the header has its shadow only once the page has scrolled", async ({
  page,
}) => {
  await gotoHydrated(page);
  // It fades in on the header's ::after, so only opacity is animated (J20).
  const shadow = () =>
    page.locator("header").evaluate((el) => {
      const { boxShadow, opacity } = getComputedStyle(el, "::after");
      return boxShadow === "none" ? "no shadow" : opacity;
    });
  expect(await shadow()).toBe("0");
  await page.evaluate(() => window.scrollTo({ top: 40, behavior: "instant" }));
  await expect.poll(shadow).toBe("1");
  await toTop(page);
  await expect.poll(shadow).toBe("0");
});

for (const viewport of VIEWPORTS) {
  test(`F10.8, F1.1 at ${viewport.width}: a shared look link opens on its section without gliding down the page; a click then glides`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(recordScroll);
    await gotoHydrated(page, `/?shade=${shades[3].id}#shade-studio`);
    await expect
      .poll(() => page.evaluate(landingError, "shade-studio"))
      .toBeLessThanOrEqual(LANDING_TOLERANCE_PX);
    expect((await scrolls(page)).length, "the scroll was seen").toBeGreaterThan(
      0,
    );
    expect(await onTheWay(page)).toEqual([]);

    // The same recorder sees a glide, so the check above can fail.
    const { landmark, links } = linksAt(viewport.width);
    await toTop(page);
    await forgetScrolls(page);
    const { label, section } = links[0];
    await navLink(page, landmark, label).click();
    await expect
      .poll(() => page.evaluate(landingError, section))
      .toBeLessThanOrEqual(LANDING_TOLERANCE_PX);
    expect((await onTheWay(page)).length).toBeGreaterThan(0);
  });
}

/** 1280 × 1024 at 400% zoom, two landscape phones, then just over 30rem. */
const SHORT = [
  { width: 320, height: 256, sticky: false },
  { width: 667, height: 375, sticky: false },
  { width: 844, height: 390, sticky: false },
  { width: 375, height: 480, sticky: true },
] as const;

for (const { width, height, sticky } of SHORT) {
  test(`J16 at ${width} × ${height}: the header ${sticky ? "stays" : "scrolls away"}, the bar stays, a link lands in view`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await gotoHydrated(page);
    const header = page.locator(HEADER_PROBE);
    await expect(header).toBeInViewport({ ratio: 1 });
    const { landmark, links } = linksAt(width);
    const { label, section } = links[1];
    await navLink(page, landmark, label).click();
    // 16 px below the header, or below the top of the screen without one.
    await expect
      .poll(() => page.evaluate(landingError, section))
      .toBeLessThanOrEqual(LANDING_TOLERANCE_PX);
    if (sticky) await expect(header).toBeInViewport({ ratio: 1 });
    else await expect(header).not.toBeInViewport();
    const bar = page.locator("[data-bottombar]");
    if (width < 768) await expect(bar).toBeInViewport({ ratio: 1 });
    else await expect(bar).toBeHidden();
  });
}
