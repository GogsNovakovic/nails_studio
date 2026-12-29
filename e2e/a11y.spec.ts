import { expect, test } from "@playwright/test";

import { copy } from "@/content/copy";
import { gallery } from "@/content/gallery";
import { finishes, shades, shapes } from "@/content/shades";

import {
  AXE_WAIVER,
  TAB_IDS,
  VIEWPORTS,
  axeScan,
  gotoHydrated,
  gotoNoJsMarkup,
  revealAll,
} from "./helpers";

/**
 * axe on the built page (N3, WCAG 2.2 AA; AGENTS DoD). Default axe rule set,
 * best practices included. The only exception is R1 (PRD §10, 20 Dec):
 * `label-content-name-mismatch` on `a[data-prices-tab]`, applied node by
 * node in `axeScan`, never as a disabled rule or an excluded element.
 */

const BUNDLE_LABELS = Object.values(copy.offers.toggles);

for (const viewport of VIEWPORTS) {
  test.describe(`axe at ${viewport.width} × ${viewport.height}`, () => {
    test.use({ viewport });

    test("the whole page, hydrated: 0 violations except R1", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await revealAll(page);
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

    test("Offers in all 8 bundle states (the page scan above sees only the resting hint)", async ({
      page,
    }) => {
      await gotoHydrated(page);
      const toggles = page.locator("#offers [data-bundle-toggle]");
      const count = await toggles.count();
      expect(count, "three bundle toggles").toBe(BUNDLE_LABELS.length);
      const states = new Set<string>();
      // A Gray code: one toggle per step, every combination once.
      let mask = 0;
      for (const next of [1, 3, 2, 6, 7, 5, 4]) {
        await toggles.nth(Math.log2(mask ^ next)).click();
        mask = next;
        const state = await page
          .locator("#offers [aria-live]")
          .getAttribute("data-state");
        states.add(state ?? "");
        const report = await axeScan(page, "#offers");
        expect(report.violations, `mask ${mask} (${state})`).toEqual([]);
        expect(report.waived, "R1 never applies inside Offers").toEqual([]);
      }
      expect([...states].sort(), "discount and hint states scanned").toEqual([
        "discount",
        "hint",
      ]);
    });

    test("the Gallery with every plate loaded, and the open viewer on all 8 photos (contrast axe cannot decide is measured in gallery.spec.ts)", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await revealAll(page);
      const plates = page.locator("#gallery a[data-lightbox-open]");
      await expect(plates).toHaveCount(gallery.length);
      const section = await axeScan(page, "#gallery");
      expect(section.violations).toEqual([]);
      expect(section.incomplete, "nothing left undecided").toEqual([]);
      await plates.first().click();
      for (const { alt } of gallery) {
        await expect(
          page
            .getByRole("dialog", { name: copy.lightbox.label })
            .getByRole("img", { name: alt, exact: true }),
        ).toBeVisible();
        const report = await axeScan(page);
        expect(report.violations, alt).toEqual([]);
        expect(report.waived, "R1 never applies in the viewer").toEqual([]);
        await page.keyboard.press("ArrowRight");
      }
    });

    test("the Shade studio with every shade, shape and finish selected once, nothing left undecided", async ({
      page,
    }) => {
      await gotoHydrated(page);
      // axe calls contrast "undecided" for text under the sticky header or the
      // fixed bar, and below 768 px for the first swatches too: the hand's
      // wrist lines reach into the card, although their box clips them. So all
      // three are hidden here; the page scan above has them on show.
      await page.addStyleTag({
        content: `header, [data-bottombar] { visibility: hidden !important; }
          [data-hand] { display: none !important; }`,
      });
      const option = (id: string, group: string) =>
        page.locator(`[data-look-group="${group}"] [data-look-option="${id}"]`);
      for (const [i, shade] of shades.entries()) {
        const shape = shapes[i % shapes.length].id;
        const finish = finishes[i % finishes.length].id;
        await option(shade.id, "shade").click();
        await option(shape, "shape").click();
        await option(finish, "finish").click();
        await expect(option(finish, "finish")).toHaveAttribute(
          "aria-pressed",
          "true",
        );
        const report = await axeScan(page, "#shade-studio");
        const look = `${shade.id} ${shape} ${finish}`;
        expect(report.violations, look).toEqual([]);
        expect(report.incomplete, `${look}: undecided`).toEqual([]);
        expect(report.waived, "R1 never applies here").toEqual([]);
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
