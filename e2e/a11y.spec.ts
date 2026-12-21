import { expect, test } from "@playwright/test";

import {
  AXE_WAIVER,
  TAB_IDS,
  VIEWPORTS,
  axeScan,
  gotoHydrated,
  gotoNoJsMarkup,
} from "./helpers";

/**
 * axe on the built page (N3, WCAG 2.2 AA; AGENTS DoD). Default axe rule set,
 * best practices included. The only exception is R1 (PRD §10, 20 Dec):
 * `label-content-name-mismatch` on `a[data-prices-tab]`, applied node by
 * node in `axeScan`, never as a disabled rule or an excluded element.
 */

for (const viewport of VIEWPORTS) {
  test.describe(`axe at ${viewport.width} × ${viewport.height}`, () => {
    test.use({ viewport });

    test("the whole page, hydrated: 0 violations except R1", async ({
      page,
    }) => {
      await gotoHydrated(page);
      const report = await axeScan(page);
      test.info().annotations.push({
        type: `waived (${AXE_WAIVER.rule})`,
        description: report.waived.join(", ") || "none",
      });
      expect(report.violations).toEqual([]);
      // R1 covers exactly the four Services rows, nothing more.
      expect(
        [...report.waived].sort(),
        "the waiver removed exactly the Services rows",
      ).toEqual(TAB_IDS.map((id) => `a[data-prices-tab="${id}"]`).sort());
    });

    test("Prices with each tab selected (hidden panels are not scanned above)", async ({
      page,
    }) => {
      await gotoHydrated(page);
      for (const id of TAB_IDS) {
        await page.locator(`#prices-tab-${id}`).click();
        await expect(page.locator(`#prices-tab-${id}`)).toHaveAttribute(
          "aria-selected",
          "true",
        );
        const report = await axeScan(page, "#prices");
        expect(report.violations, `tab ${id}`).toEqual([]);
        expect(report.waived, "R1 never applies inside Prices").toEqual([]);
      }
    });

    test("the no-JS markup (K1): chunks blocked, the build's scripting: none rules applied", async ({
      page,
    }) => {
      const applied = await gotoNoJsMarkup(page);
      expect(
        applied,
        "rules found in @media (scripting: none)",
      ).toBeGreaterThan(0);
      const shown = await page
        .locator('#prices [role="tabpanel"]')
        .evaluateAll(
          (panels) =>
            panels.filter((panel) => getComputedStyle(panel).display !== "none")
              .length,
        );
      expect(shown, "every panel is shown, as without JS").toBe(TAB_IDS.length);
      const report = await axeScan(page);
      expect(report.violations).toEqual([]);
    });
  });
}
