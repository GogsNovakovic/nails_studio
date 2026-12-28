import { expect, test } from "@playwright/test";

import { copy } from "@/content/copy";
import { telHref } from "@/lib/links";

import {
  HYDRATION_PROBES,
  MOBILE,
  UNKNOWN_ROUTE,
  VIEWPORTS,
  axeScan,
  gotoHydrated,
  gotoNotFound,
  landingError,
  waitForHydration,
  LANDING_TOLERANCE_PX,
} from "./helpers";

/**
 * The 404 in the browser (T2.11, F9.1; brief §4.14; PRD §10, 24 Dec, J16). Its
 * markup and metadata are checked in `tests/built-html.test.ts`; keyboard and
 * overflow in `page.spec.ts`, enlarged text in `large-text.spec.ts`.
 */

const { notFound } = copy;

for (const viewport of VIEWPORTS) {
  test.describe(`404 at ${viewport.width} × ${viewport.height}`, () => {
    test.use({ viewport });

    test("F9.1: an unknown route, at any depth, shows the page with its Call and a link home that works", async ({
      page,
    }) => {
      for (const path of [UNKNOWN_ROUTE, "/prices/old/list"]) {
        const response = await page.goto(path);
        expect(response?.status(), path).toBe(404);
        await expect(page).toHaveTitle(copy.meta.title404);
        await expect(
          page.getByRole("heading", { level: 1, name: notFound.heading.text }),
        ).toBeInViewport({ ratio: 1 });
      }
      const main = page.getByRole("main");
      const call = main.getByRole("link", { name: notFound.call });
      await expect(call).toBeVisible();
      await expect(call).toHaveAttribute("href", telHref());

      await main.getByRole("link", { name: notFound.home }).click();
      await expect(page).toHaveURL("/");
      await expect(page).toHaveTitle(copy.meta.title);
    });

    test("F1.1: a section link leads to that section of the home page, and the logo leads home", async ({
      page,
    }) => {
      const narrow = viewport.width === MOBILE.width;
      const landmark = narrow ? copy.bottomBar.label : copy.header.navLabel;
      const { label, section } = narrow
        ? copy.bottomBar.hours
        : copy.header.nav[2];
      await gotoNotFound(page);
      await page
        .getByRole("navigation", { name: landmark })
        .getByRole("link", { name: label, exact: true })
        .click();
      await expect(page).toHaveURL(`/#${section}`);
      await waitForHydration(page, HYDRATION_PROBES);
      await expect
        .poll(() => page.evaluate(landingError, section))
        .toBeLessThanOrEqual(LANDING_TOLERANCE_PX);

      await gotoNotFound(page);
      await page.getByRole("link", { name: copy.header.logoLabelAway }).click();
      await expect(page).toHaveURL("/");
      await gotoHydrated(page);
      await expect(
        page.getByRole("link", { name: copy.header.logoLabel }),
      ).toBeVisible();
    });

    test("N3: axe finds nothing", async ({ page }) => {
      await gotoNotFound(page);
      const report = await axeScan(page);
      expect(report.violations).toEqual([]);
      expect(report.waived, "R1 is for the Services rows only").toEqual([]);
    });
  });
}
