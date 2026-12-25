import { expect, test, type Page } from "@playwright/test";

import { copy } from "@/content/copy";
import { studio } from "@/content/studio";
import { fill } from "@/lib/fill";
import { telHref } from "@/lib/links";

import {
  CLS_WINDOW_MS,
  DESKTOP,
  FORCED_DARK,
  LANDING_OFFSET_PX,
  LANDING_TOLERANCE_PX,
  MOBILE,
  enlargeText,
  fontsReady,
  gotoHydrated,
  nextFrames,
  systemColour,
} from "./helpers";

/**
 * Visit in the browser (T2.10): Open now (F6.1 to F6.3), the phone actions
 * (DS §2 P2), the map (J15) and the links that lead here. The static markup
 * is checked in `tests/built-html.test.ts`, the time logic in `lib/`.
 */

const { visit } = copy;
const STATUS = "#visit [data-visit-status]";

/** The DOM text of a filled status line: each dot is followed by a hidden comma. */
const spoken = (line: string) => line.replace(" · ", " ·, ");
const openUntil = (closeTime: string) =>
  spoken(fill(visit.status.open, { closeTime }));
const opensOn = (day: keyof typeof visit.status.dayNames, openTime = "10:00") =>
  spoken(
    fill(visit.status.closed, { day: visit.status.dayNames[day], openTime }),
  );

/** Moments as UTC; the names give the Dublin time (GMT in January, IST in July). */
const MOMENTS: readonly [name: string, utc: string, line: string][] = [
  ["GMT, Thu 18:30", "2026-01-15T18:30:00Z", openUntil("19:00")],
  ["IST, Thu 18:30", "2026-07-16T17:30:00Z", openUntil("19:00")],
  ["GMT, Tue 09:59", "2026-01-13T09:59:59Z", opensOn("tuesday")],
  ["GMT, Tue 10:00", "2026-01-13T10:00:00Z", openUntil("18:00")],
  ["IST, Tue 09:59", "2026-07-14T08:59:59Z", opensOn("tuesday")],
  ["IST, Tue 10:00", "2026-07-14T09:00:00Z", openUntil("18:00")],
  ["IST, Tue 17:59", "2026-07-14T16:59:59Z", openUntil("18:00")],
  ["IST, Tue 18:00", "2026-07-14T17:00:00Z", opensOn("wednesday")],
  ["GMT, Sun 14:00", "2026-01-18T14:00:00Z", opensOn("monday")],
  ["IST, Sat 18:00", "2026-07-18T17:00:00Z", opensOn("monday")],
];

// Far from Dublin on both sides, so the visitor's weekday is often another.
for (const timezoneId of ["America/Los_Angeles", "Pacific/Kiritimati"]) {
  test.describe(`Open now for a visitor in ${timezoneId}`, () => {
    test.use({ timezoneId });

    test("F6.1, F6.2: the line follows the Dublin clock", async ({ page }) => {
      for (const [name, utc, line] of MOMENTS) {
        await page.clock.setFixedTime(new Date(utc));
        await page.goto("/");
        await expect(page.locator(STATUS), name).toHaveText(line);
      }
    });
  });
}

test.describe("Open now while the page stays open", () => {
  test.use({ timezoneId: "America/Los_Angeles" });

  test("F6.1, F6.2: the line flips at closing time and at opening time", async ({
    page,
  }) => {
    await page.clock.install({ time: new Date("2026-07-14T16:58:30Z") });
    await page.goto("/");
    const status = page.locator(STATUS);
    await expect(status).toHaveText(openUntil("18:00"));
    await page.clock.runFor(100_000); // 18:00:10 or a little later
    await expect(status).toHaveText(opensOn("wednesday"));
    await page.clock.runFor(16 * 3_600_000); // 10:00:10 the next day
    await expect(status).toHaveText(openUntil("18:00"));
  });

  test("a hidden tab does nothing and corrects itself once visible", async ({
    page,
  }) => {
    await page.clock.install({ time: new Date("2026-07-14T16:58:30Z") });
    await page.goto("/");
    const status = page.locator(STATUS);
    await expect(status).toHaveText(openUntil("18:00"));
    const setHidden = (hidden: boolean) =>
      page.evaluate((value) => {
        Object.defineProperty(document, "hidden", {
          configurable: true,
          value,
        });
        document.dispatchEvent(new Event("visibilitychange"));
      }, hidden);
    await setHidden(true);
    await page.clock.runFor(3_600_000);
    await expect(status, "no timer while hidden").toHaveText(
      openUntil("18:00"),
    );
    await setHidden(false);
    await expect(status).toHaveText(opensOn("wednesday"));
  });
});

for (const viewport of [MOBILE, DESKTOP]) {
  test.describe(`F6.3 at ${viewport.width}`, () => {
    test.use({ viewport });

    test("24 px are reserved before the label arrives, and nothing shifts", async ({
      page,
    }) => {
      // Hold the scripts back, so the static HTML is painted first.
      let release = () => {};
      const held = new Promise<void>((resolve) => (release = resolve));
      await page.route(/\/_next\/static\/.*\.js(\?.*)?$/, async (route) => {
        await held;
        await route.continue();
      });
      await page.goto("/#visit", { waitUntil: "commit" });
      const status = page.locator(STATUS);
      await expect(status).toBeInViewport();
      await fontsReady(page);
      await nextFrames(page);
      await expect(status).toHaveText("");
      const box = () => status.evaluate((el) => el.getBoundingClientRect());
      const before = await box();
      expect(before.height).toBe(24);
      await page.evaluate(() => {
        const log = ((window as unknown as { shifts: number[] }).shifts = []);
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            (log as number[]).push(
              (entry as PerformanceEntry & { value: number }).value,
            );
          }
        }).observe({ type: "layout-shift" });
      });

      release();
      await expect(status).not.toHaveText("");
      await page.waitForTimeout(CLS_WINDOW_MS);
      expect(await box()).toEqual(before);
      expect(
        await page.evaluate(
          () => (window as unknown as { shifts: number[] }).shifts,
        ),
      ).toEqual([]);
    });
  });
}

test.describe("F6.3 without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the hours are there, the status line is not", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(STATUS)).toHaveText("");
    await expect(page.locator("#visit dd")).toHaveCount(studio.hours.length);
    await expect(page.locator("#visit dd").first()).toBeVisible();
  });
});

for (const width of [320, 767, 768, 1440]) {
  test(`P2 at ${width}: the phone link always shows, the Call button only from 768 px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await gotoHydrated(page);
    const section = page.locator("#visit");
    const phone = section.getByRole("link", { name: studio.phoneDisplay });
    await expect(phone).toBeVisible();
    await expect(phone).toHaveAttribute("href", telHref());
    await expect(section.getByRole("link", { name: visit.call })).toHaveCount(
      width < 768 ? 0 : 1,
    );
  });
}

type Box = { name: string; x: number; y: number; r: number; b: number };

/** Rendered boxes of the map names and the pin's lines, and the plate. */
function mapBoxes(page: Page): Promise<{ plate: Box; parts: Box[] }> {
  return page.evaluate(() => {
    const box = (name: string, d: DOMRect) => ({
      name,
      x: d.left,
      y: d.top,
      r: d.right,
      b: d.bottom,
    });
    const plate = document.querySelector("[data-visit-map]")!;
    const parts = [...plate.querySelectorAll(":scope > span")].map((el) =>
      box(el.textContent!, el.getBoundingClientRect()),
    );
    for (const path of plate.querySelectorAll("[data-map-pin] path")) {
      parts.push(box("pin", path.getBoundingClientRect()));
    }
    return { plate: box("plate", plate.getBoundingClientRect()), parts };
  });
}

const MAP_WIDTHS = [320, 375, 768, 1024, 1440];
for (const [width, percent] of [100, 200].flatMap((size) =>
  MAP_WIDTHS.map((width) => [width, size] as const),
)) {
  test(`the map at ${width}, ${percent}% text: every name is inside the plate and clear of the other names and the pin`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    if (percent > 100) await enlargeText(page, percent);
    await fontsReady(page);
    const { plate, parts } = await mapBoxes(page);
    const names = parts.filter(({ name }) => name !== "pin");
    expect(names.map(({ name }) => name)).toEqual(
      Object.values(visit.mapNames),
    );
    expect(parts.length, "the pin was measured").toBeGreaterThan(names.length);
    const wrong: string[] = [];
    for (const a of names) {
      if (a.x < plate.x || a.y < plate.y || a.r > plate.r || a.b > plate.b) {
        wrong.push(`${a.name} leaves the plate`);
      }
      for (const b of parts) {
        if (a === b) continue;
        if (a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b) {
          wrong.push(`${a.name} on ${b.name}`);
        }
      }
    }
    expect(wrong).toEqual([]);
  });
}

test("the map in forced colours, dark: every line is CanvasText", async ({
  page,
}) => {
  await page.emulateMedia(FORCED_DARK);
  await page.goto("/");
  const strokes = await page
    .locator("[data-visit-map] path")
    .evaluateAll((paths) => paths.map((el) => getComputedStyle(el).stroke));
  expect(strokes.length).toBeGreaterThan(0);
  expect([...new Set(strokes)]).toEqual([
    await systemColour(page, "CanvasText"),
  ]);
});

test("J15: the map credit shows and links to the OpenStreetMap copyright page", async ({
  page,
}) => {
  await page.goto("/");
  const caption = page.locator("#visit figcaption");
  await expect(caption).toContainText(visit.mapCredit.text);
  const link = caption.getByRole("link", {
    name: visit.mapCredit.link,
    exact: true,
  });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("href", visit.mapCredit.href);
});

const hours = copy.bottomBar.hours;
const headerVisit = copy.header.nav.find((item) => item.section === "visit")!;
for (const [width, landmark, name] of [
  [375, copy.bottomBar.label, hours.label],
  [768, copy.header.navLabel, headerVisit.label],
  [1440, copy.header.navLabel, headerVisit.label],
] as const) {
  test(`the ${name} link at ${width} lands on Visit, clear of the header`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width === 375 ? 667 : 900 });
    await gotoHydrated(page);
    await page
      .getByRole("navigation", { name: landmark })
      .getByRole("link", { name, exact: true })
      .click();
    await expect(page).toHaveURL(/#visit$/);
    await expect
      .poll(() =>
        page.evaluate((offset) => {
          const header = document.querySelector("header")!;
          const section = document.getElementById("visit")!;
          return Math.abs(
            section.getBoundingClientRect().top -
              header.getBoundingClientRect().height -
              offset,
          );
        }, LANDING_OFFSET_PX),
      )
      .toBeLessThanOrEqual(LANDING_TOLERANCE_PX);
  });
}
