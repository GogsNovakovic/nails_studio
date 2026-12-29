import { expect, test, type Locator, type Page } from "@playwright/test";
import sharp from "sharp";

import { copy } from "@/content/copy";
import { gallery, type GalleryImage } from "@/content/gallery";
import { fill } from "@/lib/fill";

import {
  DESKTOP,
  MOBILE,
  VIEWPORTS,
  axeScan,
  fontsReady,
  gotoHydrated,
  nextFrames,
  revealAll,
  settled,
  tokenColour,
} from "./helpers";

/**
 * Gallery and Lightbox in the browser (T2.5): F5.1 to F5.4; PRD §10, 22 Dec,
 * Z2 and Z9, 23 Dec, E1 to E13; DS §7.18; brief §4.6, §5.7. The static markup
 * (sources, `sizes`, links, labels, credits) is covered by
 * `tests/built-html.test.ts`; this file checks what only a running page
 * shows: clicks, keys, real touch, focus, scroll lock, geometry, downloads.
 *
 * Captions, alt text, labels and counters come from `content/`, never typed.
 * Touch goes through the DevTools input pipeline, so `touch-action`,
 * `pointercancel` and scrolling behave as they do under a finger.
 * The last block mutates the page at runtime to prove the checks can fail.
 */

const photos: readonly GalleryImage[] = gallery;
const COUNT = photos.length;
const G = { g1: 0, g2: 1, g3: 2, g4: 3, g5: 4, g6: 5, g7: 6, g8: 7 } as const;

/** Boxes from DS §7.18, given to 0.1 px. */
const BOX_TOLERANCE_PX = 0.5;
/** Positions that must not move at all. */
const LAYOUT_EPSILON_PX = 0.5;
/** Spacing between boxes and lined-up edges. */
const SPACING_TOLERANCE_PX = 1;
/** Window in which something that must not happen gets a chance to happen. */
const SETTLE_MS = 150;

const plate = (page: Page, i: number) =>
  page.getByRole("link", { name: photos[i].alt, exact: true });
const dialog = (page: Page) => page.locator("dialog[data-lightbox]");
const button = (page: Page, name: "close" | "previous" | "next") =>
  dialog(page).getByRole("button", { name: copy.lightbox[name], exact: true });
const shownImage = (page: Page) => dialog(page).locator("img:visible");
const counter = (i: number) =>
  fill(copy.lightbox.counter, { n: i + 1, total: COUNT });

/** The viewer is open on photo `i`: its photo (loaded), caption, counter. */
async function expectShown(page: Page, i: number, message = "") {
  await expect(
    page.getByRole("dialog", { name: copy.lightbox.label, exact: true }),
    message,
  ).toBeVisible();
  await expect(shownImage(page), message).toHaveCount(1);
  await expect(shownImage(page), message).toHaveAttribute("alt", photos[i].alt);
  await expect(dialog(page).locator("[aria-live] p"), message).toHaveText([
    counter(i),
    photos[i].caption,
  ]);
  await expect
    .poll(() => shownImage(page).evaluate(loaded), { message })
    .toBe(true);
}

const loaded = (el: Element) =>
  (el as HTMLImageElement).complete &&
  (el as HTMLImageElement).naturalWidth > 0;

/** Spread of the pixels in the photo's box: about 4 for the bare scrim. */
async function photoSpread(page: Page): Promise<number> {
  const box = (await dialog(page)
    .locator("[data-lightbox-image]")
    .boundingBox())!;
  const { channels } = await sharp(
    await page.screenshot({ clip: box }),
  ).stats();
  return Math.max(...channels.map(({ stdev }) => stdev));
}
/** The flattest photo (G3) measures 41. */
const PAINTED_SPREAD = 20;

/**
 * The photo is on the screen, not only loaded: `decoding="async"` paints it a
 * frame or two after `complete` turns true.
 */
async function expectPainted(page: Page) {
  await expect.poll(() => photoSpread(page)).toBeGreaterThan(PAINTED_SPREAD);
}

async function expectClosed(page: Page, message = "") {
  await expect(dialog(page), message).toBeHidden();
  await expect(dialog(page), message).not.toHaveAttribute("open", /.*/);
}

async function openPlate(page: Page, i: number) {
  await plate(page, i).click();
  await expectShown(page, i);
}

const scrollTop = (page: Page) => page.evaluate(() => window.scrollY);

/** A point of the bare scrim: the topmost element there is the dialog itself. */
async function scrimPoint(page: Page): Promise<{ x: number; y: number }> {
  const point = await page.evaluate(() => {
    const el = document.querySelector("dialog[data-lightbox]")!;
    for (let y = innerHeight / 2; y > 4; y -= 4) {
      for (let x = 6; x < innerWidth; x += 6) {
        const near = [-4, 0, 4].every((d) =>
          [-4, 0, 4].every(
            (e) => document.elementFromPoint(x + d, y + e) === el,
          ),
        );
        if (near) return { x, y };
      }
    }
    return null;
  });
  expect(point, "the layout leaves bare scrim").not.toBeNull();
  return point!;
}

/** What has focus: a viewer button's name, a plate's index, or a tag. */
const focused = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    return (
      el?.getAttribute("data-lightbox-open") ??
      el?.getAttribute("aria-label") ??
      el?.tagName ??
      ""
    );
  });

for (const viewport of VIEWPORTS) {
  test.describe(`Lightbox at ${viewport.width} × ${viewport.height}`, () => {
    test.use({ viewport });

    test("F5.1, E3: a click on each plate opens that photo, focus on Close", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await expectClosed(page, "closed at rest");
      for (let i = 0; i < COUNT; i += 1) {
        await openPlate(page, i);
        await expect(button(page, "close")).toBeFocused();
        await expectPainted(page);
        await page.keyboard.press("Escape");
        await expectClosed(page);
      }
    });

    test("F5.1, F5.3: Enter on a focused plate opens it; Esc returns to the plate with its focus ring", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await plate(page, G.g3).focus();
      // Real Tab, so the ring shows: G3 to G4.
      await page.keyboard.press("Tab");
      await expect(plate(page, G.g4)).toBeFocused();
      await page.keyboard.press("Enter");
      await expectShown(page, G.g4);
      await expect(button(page, "close")).toBeFocused();
      await page.keyboard.press("Escape");
      await expectClosed(page);
      await expect(plate(page, G.g4)).toBeFocused();
      const ring = await plate(page, G.g4).evaluate((el) => {
        const cs = getComputedStyle(el);
        return [cs.outlineStyle, cs.outlineWidth, cs.outlineOffset];
      });
      expect(ring, "DS §7.12 ring round the image").toEqual([
        "solid",
        "2px",
        "3px",
      ]);
    });

    test("E2: modified and middle clicks are left to the browser; a plain click is taken over", async ({
      page,
      context,
    }) => {
      await gotoHydrated(page);
      // On window, after the island's document listener has run: note whether
      // the island took the click, then stop the browser's own action. That
      // action depends on the platform (Meta+click opens a tab on macOS, but
      // follows the link in this tab on Linux) and could unload the page.
      await page.evaluate(() => {
        const w = window as unknown as { __clicks: string[] };
        w.__clicks = [];
        for (const type of ["click", "auxclick", "contextmenu"]) {
          window.addEventListener(type, (event) => {
            const link = (event.target as Element).closest("a");
            w.__clicks.push(
              `${type} ${link?.dataset.lightboxOpen} ${event.defaultPrevented ? "taken" : "left"}`,
            );
            event.preventDefault();
          });
        }
      });
      const events = () =>
        page.evaluate(() =>
          (window as unknown as { __clicks: string[] }).__clicks.splice(0),
        );
      const mac = process.platform === "darwin";
      const cases: [string, Parameters<Locator["click"]>[0], string][] = [
        ["Shift", { modifiers: ["Shift"] }, "click"],
        ["Alt", { modifiers: ["Alt"] }, "click"],
        ["Meta", { modifiers: ["Meta"] }, "click"],
        // macOS turns Ctrl+click into a context menu.
        ["Control", { modifiers: ["Control"] }, mac ? "contextmenu" : "click"],
        ["middle", { button: "middle" }, "auxclick"],
        ["right", { button: "right" }, "contextmenu"],
      ];
      for (const [name, options, type] of cases) {
        await plate(page, G.g1).click(options);
        await page.waitForTimeout(SETTLE_MS);
        expect(await events(), name).toContain(`${type} 0 left`);
        await expectClosed(page, `${name}-click`);
      }
      await openPlate(page, G.g1);
      expect(await events()).toEqual(["click 0 taken"]);
      await expect(page).toHaveURL(/\/$/);
      expect(context.pages(), "no tab or window opened").toHaveLength(1);
    });

    test("F5.2, E4, E5: Left, Right, Previous and Next walk all eight photos and wrap both ways; one live region", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await openPlate(page, G.g1);
      const live = dialog(page).locator(
        "[aria-live], [role=status], [role=alert], [role=log], output",
      );
      const forward: [string, () => Promise<void>][] = [
        ["ArrowRight", () => page.keyboard.press("ArrowRight")],
        ["Next", () => button(page, "next").click()],
      ];
      const backward: [string, () => Promise<void>][] = [
        ["ArrowLeft", () => page.keyboard.press("ArrowLeft")],
        ["Previous", () => button(page, "previous").click()],
      ];
      for (const [by, go] of [...forward, ...backward]) {
        const step = forward.some(([name]) => name === by) ? 1 : -1;
        for (let n = 1; n <= COUNT; n += 1) {
          await go();
          await expectShown(
            page,
            (((n * step) % COUNT) + COUNT) % COUNT,
            `${by}, press ${n}`,
          );
          // E5: exactly one polite atomic region, the counter first.
          await expect(live).toHaveCount(1);
          await expect(live).toHaveAttribute("aria-live", "polite");
          await expect(live).toHaveAttribute("aria-atomic", "true");
        }
      }
      for (const name of ["previous", "next"] as const) {
        await expect(button(page, name)).toBeEnabled();
      }
    });

    test("F5.2: Esc, Close and the bare scrim close; the photo, the caption and a drag do not; the keys still work after a click on the photo", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await openPlate(page, G.g2);
      await page.keyboard.press("Escape");
      await expectClosed(page, "Esc");

      await openPlate(page, G.g2);
      await button(page, "close").click();
      await expectClosed(page, "Close");

      await openPlate(page, G.g2);
      await shownImage(page).click();
      await dialog(page).locator("[aria-live]").click();
      await page.waitForTimeout(SETTLE_MS);
      await expectShown(page, G.g2, "photo and caption are not scrim");
      await shownImage(page).click();
      await page.keyboard.press("ArrowRight");
      await expectShown(page, G.g3, "Right after a click on the photo");
      await shownImage(page).click();
      await page.keyboard.press("Tab");
      await expect(button(page, "close")).toBeFocused();

      const scrim = await scrimPoint(page);
      const box = (await shownImage(page).boundingBox())!;
      const middle = {
        x: box.x + box.width / 2,
        y: box.y + box.height / 2,
      };
      for (const [from, to] of [
        [middle, scrim],
        [scrim, middle],
      ]) {
        await page.mouse.move(from.x, from.y);
        await page.mouse.down();
        await page.mouse.move(to.x, to.y, { steps: 5 });
        await page.mouse.up();
        await page.waitForTimeout(SETTLE_MS);
        await expectShown(page, G.g3, "a mouse drag neither closes nor steps");
      }

      await page.mouse.click(scrim.x, scrim.y);
      await expectClosed(page, "scrim");
    });

    test("F5.2: the page is locked while open (wheel, keys), keeps its scroll position and nothing shifts; it scrolls again after", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await plate(page, G.g3).scrollIntoViewIfNeeded();
      await expect
        .poll(() => plate(page, G.g3).locator("img").evaluate(loaded))
        .toBe(true);
      await nextFrames(page);
      const before = await positions(page);
      await page.evaluate(watchShifts);

      await openPlate(page, G.g3);
      expect(await positions(page), "open").toEqual(before);
      // The lock itself, not only the dialog's overscroll-behavior, which
      // already stops the wheel and the keys in Chromium.
      const overflow = () =>
        page.evaluate(
          () => getComputedStyle(document.documentElement).overflowY,
        );
      expect(await overflow(), "locked").toBe("hidden");
      expect(await wheelMoves(page), "wheel").toBe(0);
      for (const key of ["PageDown", "End", "Home", "ArrowDown"]) {
        await page.keyboard.press(key);
      }
      await page.waitForTimeout(SETTLE_MS);
      await page.keyboard.press("ArrowRight");
      await expectShown(page, G.g4);
      expect(await positions(page), "after wheel, keys, a step").toEqual(
        before,
      );

      await page.keyboard.press("Escape");
      await expectClosed(page);
      await nextFrames(page);
      expect(await positions(page), "closed").toEqual(before);
      expect(await page.evaluate(readShifts), "layout shifts").toEqual([]);
      expect(await overflow(), "unlocked").not.toBe("hidden");
      expect(await wheelMoves(page), "unlocked").not.toBe(0);
    });

    test("F5.2, E6: Tab and Shift+Tab stay on Close, Previous, Next, each with the ring", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await openPlate(page, G.g1);
      const names = [
        copy.lightbox.close,
        copy.lightbox.previous,
        copy.lightbox.next,
      ];
      for (let i = 1; i <= 7; i += 1) {
        await page.keyboard.press("Tab");
        expect(await focused(page), `Tab ${i}`).toBe(names[i % 3]);
        const ring = await page.evaluate(() => {
          const cs = getComputedStyle(document.activeElement!);
          return [cs.outlineStyle, cs.outlineWidth, cs.outlineOffset];
        });
        expect(ring).toEqual(["solid", "2px", "3px"]);
      }
      // Now on Previous; back past Close.
      for (const name of [names[0], names[2], names[1], names[0], names[2]]) {
        await page.keyboard.press("Shift+Tab");
        expect(await focused(page), "Shift+Tab").toBe(name);
      }
      // Enter on Next steps and keeps focus there.
      await page.keyboard.press("Enter");
      await expectShown(page, G.g2);
      await expect(button(page, "next")).toBeFocused();
    });

    test("F5.3: Esc, Close and the scrim return focus to the plate that opened it, also after stepping, without scrolling", async ({
      page,
    }) => {
      await gotoHydrated(page);
      const ways: [string, () => Promise<void>][] = [
        ["Esc", () => page.keyboard.press("Escape")],
        ["Close", () => button(page, "close").click()],
        [
          "scrim",
          async () => {
            const { x, y } = await scrimPoint(page);
            await page.mouse.click(x, y);
          },
        ],
      ];
      for (const [name, close] of ways) {
        for (const steps of [0, 3]) {
          await openPlate(page, G.g5);
          const y = await scrollTop(page);
          for (let n = 0; n < steps; n += 1) {
            await page.keyboard.press("ArrowRight");
          }
          await expectShown(page, G.g5 + steps);
          await close();
          await expectClosed(page);
          await expect(
            plate(page, G.g5),
            `${name}, ${steps} steps`,
          ).toBeFocused();
          expect(await scrollTop(page), `${name}, ${steps} steps`).toBe(y);
          await expect(plate(page, G.g5)).toBeInViewport();
        }
      }
    });

    test("F5.4: every plate shows its alt text, caption, width and height from content, and loads", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await expect(page.locator("#gallery figure")).toHaveCount(COUNT);
      for (const [i, photo] of photos.entries()) {
        const img = page.locator("#gallery figure img").nth(i);
        await img.scrollIntoViewIfNeeded();
        await expect(img).toHaveAttribute("alt", photo.alt);
        await expect(img).toHaveAttribute("width", String(photo.image.width));
        await expect(img).toHaveAttribute("height", String(photo.image.height));
        await expect.poll(() => img.evaluate(loaded), photo.id).toBe(true);
        await expect(
          page.locator("#gallery figure").nth(i).locator("figcaption"),
        ).toHaveText(photo.caption);
        const drawn = await img.evaluate((el: HTMLImageElement) => ({
          src: new URL(el.currentSrc).pathname,
          ratio: el.clientWidth / el.clientHeight,
          file: el.naturalWidth / el.naturalHeight,
        }));
        // Art direction: the -mobile crop below 768 px where there is one.
        const stem =
          viewport.width < 768 && photo.mobile
            ? `${photo.id}-mobile`
            : photo.id;
        expect(drawn.src).toMatch(new RegExp(`^/images/${stem}-\\d+\\.avif$`));
        expect(
          Math.abs(drawn.ratio - drawn.file),
          `${photo.id}: the frame has the file's ratio`,
        ).toBeLessThan(0.02);
      }
    });

    test("E8: a plate has no hover state", async ({ page }) => {
      await gotoHydrated(page);
      const img = plate(page, G.g1).locator("img");
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate(loaded)).toBe(true);
      await page.mouse.move(0, 0);
      const rest = await plate(page, G.g1).screenshot();
      await plate(page, G.g1).hover();
      await nextFrames(page);
      expect(rest.equals(await plate(page, G.g1).screenshot())).toBe(true);
    });

    test("E5, DS §7.18: the counter and caption describe the dialog and are filled before every showModal(): first open, same photo again, after stepping, another photo", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await page.evaluate(spyOnShowModal);
      const describes = async (i: number, message: string) => {
        await expect(dialog(page), message).toHaveAccessibleDescription(
          `${counter(i)} ${photos[i].caption}`,
        );
        // Chromium's own tree, which screen readers get (Meta is uppercase).
        expect((await browserDescription(page)).toLowerCase(), message).toBe(
          `${counter(i)} ${photos[i].caption}`.toLowerCase(),
        );
      };
      const opens: [string, number, number][] = [
        ["first open", G.g1, 0],
        ["the same photo again", G.g1, 2],
        ["the same photo after two steps", G.g1, 0],
        ["another photo", G.g5, 0],
      ];
      for (const [name, i, steps] of opens) {
        await openPlate(page, i);
        expect(await modalCalls(page), name).toEqual([
          { text: [counter(i), photos[i].caption], alt: photos[i].alt },
        ]);
        await describes(i, name);
        for (let n = 1; n <= steps; n += 1) {
          await page.keyboard.press("ArrowRight");
          await expectShown(page, i + n);
          await describes(i + n, `${name}, step ${n}`);
        }
        expect(await modalCalls(page), "a step does not reopen").toEqual([]);
        await page.keyboard.press("Escape");
        await expectClosed(page);
      }
    });

    test("rapid opening, closing and stepping ends in a consistent state", async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await gotoHydrated(page);
      await openPlate(page, G.g3);
      for (let n = 0; n < 15; n += 1) {
        await page.keyboard.press("Escape");
        await page.keyboard.press("Enter");
        await page.keyboard.press("ArrowRight");
      }
      await expectShown(page, G.g4);
      expect(await focused(page)).toBe(copy.lightbox.close);
      await page.keyboard.press("Escape");
      await expectClosed(page);
      await expect(plate(page, G.g3)).toBeFocused();
      // Close and reopen inside one task: the late close event of the first
      // photo must not pull focus out of the second.
      await page.evaluate(() => {
        const links = document.querySelectorAll<HTMLElement>(
          "a[data-lightbox-open]",
        );
        links[1].click();
        document
          .querySelector<HTMLDialogElement>("dialog[data-lightbox]")!
          .close();
        links[5].click();
      });
      await expectShown(page, G.g6);
      await expect(button(page, "close")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(plate(page, G.g6)).toBeFocused();
      // A double-click opens and stays open.
      await plate(page, G.g1).dblclick();
      await page.waitForTimeout(SETTLE_MS);
      await expectShown(page, G.g1);
      expect(errors).toEqual([]);
    });

    test("rotating while open keeps the photo and focus, fits the new layout, and closes to the plate", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await openPlate(page, G.g7);
      for (const size of [
        { width: viewport.height, height: viewport.width },
        { width: 320, height: 568 },
        viewport,
      ]) {
        await page.setViewportSize(size);
        await nextFrames(page);
        await expectShown(page, G.g7);
        const parts = await page.evaluate(readViewer);
        expect(overlaps(parts), JSON.stringify(size)).toEqual([]);
        expect(parts.scrollWidth).toBeLessThanOrEqual(size.width);
        expect(parts.scrollHeight).toBeLessThanOrEqual(size.height);
      }
      await expect(button(page, "close")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(plate(page, G.g7)).toBeFocused();
    });

    test("axe finds nothing in the open viewer, for a 4:5 and a 3:2 photo; undecided contrast is measured below", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await revealAll(page);
      for (const i of [G.g1, G.g3]) {
        await openPlate(page, i);
        const report = await axeScan(page);
        expect(report.violations).toEqual([]);
        expect(report.waived, "no waiver in the viewer").toEqual([]);
        expect(
          report.incomplete.filter(
            ({ rule, targets }) =>
              rule !== "color-contrast" || targets.length > 2,
          ),
          "axe leaves open at most the contrast of the counter and caption",
        ).toEqual([]);
        await page.keyboard.press("Escape");
      }
    });

    test("DS §7.18 contrast, measured on the rendered scrim: counter, caption, borders and ring", async ({
      page,
    }) => {
      await gotoHydrated(page);
      // Three scroll positions put different page content behind the scrim.
      for (const i of [G.g1, G.g4, G.g8]) {
        await openPlate(page, i);
        const worst = await viewerContrast(page);
        test.info().annotations.push({
          type: `contrast ${photos[i].id}`,
          description: JSON.stringify(worst),
        });
        // AA text 4.5:1, UI 3:1; DS measured 8.00, 13.39 and 8.14.
        expect(worst.counter).toBeGreaterThanOrEqual(4.5);
        expect(worst.caption).toBeGreaterThanOrEqual(4.5);
        expect(worst.border).toBeGreaterThanOrEqual(3);
        expect(worst.ring).toBeGreaterThanOrEqual(3);
        await page.keyboard.press("Escape");
        await expectClosed(page);
      }
    });
  });
}

test("J12: the viewer keeps its plum roles: scrim, counter, caption, buttons, hover and ring", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await gotoHydrated(page);
  // Opened by keyboard, so Close shows its focus ring.
  await plate(page, G.g1).focus();
  await page.keyboard.press("Enter");
  await expectShown(page, G.g1);
  const colour = (name: string) => tokenColour(page, name);
  const [counter, caption] = [0, 1].map((i) =>
    dialog(page).locator("[data-lightbox-text] p").nth(i),
  );
  const close = page.locator("[data-lightbox-close]");
  const circle = close.locator("> span");
  // plum-950 at 96%: the same mix, resolved by the browser.
  const scrim = await dialog(page).evaluate((el) => {
    const probe = el.appendChild(document.createElement("i"));
    probe.style.backgroundColor =
      "color-mix(in oklab, var(--color-plum-950) 96%, transparent)";
    const { backgroundColor } = getComputedStyle(probe);
    probe.remove();
    return backgroundColor;
  });
  await expect(dialog(page)).toHaveCSS("background-color", scrim);
  await expect(counter).toHaveCSS("color", await colour("plum-300"));
  await expect(caption).toHaveCSS("color", await colour("cream-100"));
  await expect(circle).toHaveCSS("border-top-color", await colour("cream-100"));
  await expect(close).toBeFocused();
  await expect(close).toHaveCSS("outline-color", await colour("rose-300"));
  await close.hover();
  await expect(circle).toHaveCSS("background-color", await colour("plum-800"));
});

type ModalCall = { text: string[]; alt: string | null };
type SpyWindow = { __modal: ModalCall[] };

/**
 * Records what the dialog's description and the visible slide say at the
 * moment `showModal()` is called, before the call goes through.
 */
function spyOnShowModal() {
  const w = window as unknown as SpyWindow;
  w.__modal = [];
  const { showModal } = HTMLDialogElement.prototype;
  HTMLDialogElement.prototype.showModal = function () {
    const id = this.getAttribute("aria-describedby");
    const text = id ? document.getElementById(id) : null;
    w.__modal.push({
      text: [...(text?.children ?? [])].map((el) => el.textContent ?? ""),
      alt:
        this.querySelector(
          "[data-lightbox-slide]:not([hidden]) img",
        )?.getAttribute("alt") ?? null,
    });
    showModal.call(this);
  };
}

/** The recorded calls since the last read. */
const modalCalls = (page: Page) =>
  page.evaluate(() => (window as unknown as SpyWindow).__modal.splice(0));

/** The open dialog's description in the browser's accessibility tree. */
async function browserDescription(page: Page): Promise<string> {
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = await cdp.send("Accessibility.getFullAXTree");
  await cdp.detach();
  const dialogs = nodes.filter(({ role }) => role?.value === "dialog");
  expect(dialogs).toHaveLength(1);
  return String(dialogs[0].description?.value ?? "");
}

/**
 * Scroll position and the page boxes that must not move under the viewer,
 * once the plates have finished their reveal (J20).
 */
async function positions(page: Page) {
  await settled(page);
  return page.evaluate(() => ({
    y: window.scrollY,
    boxes: [...document.querySelectorAll("header a, #gallery h2, #gallery a")]
      .map((el) => el.getBoundingClientRect())
      .map((r) =>
        [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 2) / 2),
      ),
  }));
}

/** How far the page moves for one wheel turn over its centre, px. */
async function wheelMoves(page: Page): Promise<number> {
  const { width, height } = page.viewportSize()!;
  const from = await scrollTop(page);
  await page.mouse.move(width / 2, height / 2);
  await page.mouse.wheel(0, 300);
  await page.waitForTimeout(SETTLE_MS);
  return (await scrollTop(page)) - from;
}

type ShiftWindow = { __shifts: number[]; __observer: PerformanceObserver };

/** Records every layout shift, also those right after input. */
function watchShifts() {
  const w = window as unknown as ShiftWindow;
  w.__shifts = [];
  w.__observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      w.__shifts.push((entry as PerformanceEntry & { value: number }).value);
    }
  });
  w.__observer.observe({ type: "layout-shift" });
}

function readShifts(): number[] {
  const w = window as unknown as ShiftWindow;
  for (const entry of w.__observer.takeRecords()) {
    w.__shifts.push((entry as PerformanceEntry & { value: number }).value);
  }
  return w.__shifts;
}

type Box = { x: number; y: number; right: number; bottom: number };
type Viewer = {
  image: Box;
  close: Box;
  text: Box;
  previous: Box;
  next: Box;
  scrollWidth: number;
  scrollHeight: number;
  clientHeight: number;
};

/** The viewer's parts, read in one go. */
function readViewer(): Viewer {
  const el = document.querySelector("dialog[data-lightbox]")!;
  const box = (part: string) => {
    const r = el
      .querySelector(`[data-lightbox-${part}]`)!
      .getBoundingClientRect();
    return { x: r.x, y: r.y, right: r.right, bottom: r.bottom };
  };
  return {
    image: box("image"),
    close: box("close"),
    text: box("text"),
    previous: box("previous"),
    next: box("next"),
    scrollWidth: el.scrollWidth,
    scrollHeight: el.scrollHeight,
    clientHeight: el.clientHeight,
  };
}

/** Parts that lie on top of each other, with the overlap in px. */
function overlaps(parts: Viewer): string[] {
  const names = ["image", "close", "text", "previous", "next"] as const;
  return names.flatMap((a, i) =>
    names.slice(i + 1).flatMap((b) => {
      const w =
        Math.min(parts[a].right, parts[b].right) -
        Math.max(parts[a].x, parts[b].x);
      const h =
        Math.min(parts[a].bottom, parts[b].bottom) -
        Math.max(parts[a].y, parts[b].y);
      return w > LAYOUT_EPSILON_PX && h > LAYOUT_EPSILON_PX
        ? [`${a} and ${b}: ${w.toFixed(1)} × ${h.toFixed(1)}`]
        : [];
    }),
  );
}

type Rgb = readonly [number, number, number];

/** WCAG 2.x contrast ratio of two sRGB colours. */
function contrast(a: Rgb, b: Rgb): number {
  const luminance = (rgb: Rgb) => {
    const [r, g, bl] = rgb.map((v) => {
      const c = v / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Lowest contrast of each viewer colour against every pixel behind it: the
 * text and the buttons are made invisible, the background is screenshotted.
 */
async function viewerContrast(page: Page) {
  // The scrim fades in (J20); contrast counts once it is there.
  await settled(page);
  const colour = (selector: string, property: "color" | "borderTopColor") =>
    dialog(page)
      .locator(selector)
      .first()
      .evaluate((el, prop) => {
        const [r, g, b] = getComputedStyle(el)
          [prop].match(/[\d.]+/g)!
          .map(Number);
        return [r, g, b] as const;
      }, property);
  const counterColour = await colour("[aria-live] p:nth-child(1)", "color");
  const captionColour = await colour("[aria-live] p:nth-child(2)", "color");
  const borderColour = await colour(
    "[data-lightbox-close] span",
    "borderTopColor",
  );
  await page.keyboard.press("Tab");
  const ringColour = await page.evaluate(() => {
    const [r, g, b] = getComputedStyle(document.activeElement!)
      .outlineColor.match(/[\d.]+/g)!
      .map(Number);
    return [r, g, b] as const;
  });
  const worst = async (selector: string, colours: readonly Rgb[]) => {
    const box = (await dialog(page).locator(selector).boundingBox())!;
    const png = await page.screenshot({
      clip: {
        x: box.x - 5,
        y: box.y - 5,
        width: box.width + 10,
        height: box.height + 10,
      },
      style:
        "[data-lightbox] button, [data-lightbox] [aria-live] p, [data-lightbox-image] { visibility: hidden !important; }",
    });
    const { data, info } = await sharp(png)
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const seen = new Map<number, Rgb>();
    for (let i = 0; i < data.length; i += info.channels) {
      seen.set((data[i] << 16) | (data[i + 1] << 8) | data[i + 2], [
        data[i],
        data[i + 1],
        data[i + 2],
      ]);
    }
    return colours.map((c) =>
      Number(
        Math.min(...[...seen.values()].map((bg) => contrast(c, bg))).toFixed(2),
      ),
    );
  };
  const [counterRatio, captionRatio] = await worst("[aria-live]", [
    counterColour,
    captionColour,
  ]);
  const [border, ring] = await worst("[data-lightbox-previous]", [
    borderColour,
    ringColour,
  ]);
  return { counter: counterRatio, caption: captionRatio, border, ring };
}

/** Touch input through the browser's own pipeline. */
async function touchDriver(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  const send = (
    type: "touchStart" | "touchMove" | "touchEnd",
    ...points: [number, number][]
  ) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: points.map(([x, y], id) => ({ x, y, id })),
    });
  /** One finger from A to B in eight moves. */
  const drag = async (
    [x0, y0]: readonly [number, number],
    [x1, y1]: readonly [number, number],
  ) => {
    await send("touchStart", [x0, y0]);
    for (let i = 1; i <= 8; i += 1) {
      await send("touchMove", [
        x0 + ((x1 - x0) * i) / 8,
        y0 + ((y1 - y0) * i) / 8,
      ]);
    }
    await send("touchEnd");
  };
  const swipe = async (
    from: readonly [number, number],
    to: readonly [number, number],
  ) => {
    await drag(from, to);
    await page.waitForTimeout(SETTLE_MS);
  };
  /** Two fingers round a point, from `from` to `to` px either side of it. */
  const pinch = async (
    [x, y]: readonly [number, number],
    from: number,
    to: number,
  ) => {
    await send("touchStart", [x - from, y]);
    await send("touchStart", [x - from, y], [x + from, y]);
    for (let i = 1; i <= 8; i += 1) {
      const d = from + ((to - from) * i) / 8;
      await send("touchMove", [x - d, y], [x + d, y]);
    }
    await send("touchEnd");
  };
  return { cdp, send, drag, swipe, pinch };
}

type Zoom = { scale: number; left: number; top: number };

const zoom = (page: Page): Promise<Zoom> =>
  page.evaluate(() => ({
    scale: visualViewport!.scale,
    left: visualViewport!.offsetLeft,
    top: visualViewport!.offsetTop,
  }));

/** The visual viewport once a pan and its fling have come to rest. */
function zoomAtRest(page: Page): Promise<Zoom> {
  return page.evaluate(
    (frames) =>
      new Promise<Zoom>((resolve) => {
        let last = "";
        let still = 0;
        const look = () => {
          const { scale, offsetLeft: left, offsetTop: top } = visualViewport!;
          const now = [scale, left, top].join();
          still = now === last ? still + 1 : 0;
          last = now;
          if (still === frames) resolve({ scale, left, top });
          else requestAnimationFrame(look);
        };
        look();
      }),
    REST_FRAMES,
  );
}
/** Frames without movement that count as "at rest". */
const REST_FRAMES = 10;
/** A 100 px drag moves the zoomed photo well over this, at any scale here. */
const PAN_PX = 20;
/** `scrollY` is rounded, and may round the other way after a zoom. */
const SCROLL_ROUNDING_PX = 1;

type GestureWindow = { __ends: string[] };

/** Records how each touch ends: the page got it (up) or the browser (cancel). */
function watchGestures() {
  const w = window as unknown as GestureWindow;
  w.__ends = [];
  for (const type of ["pointerup", "pointercancel"]) {
    // On window, after React's handlers have run.
    window.addEventListener(type, (event) => {
      if ((event as PointerEvent).isPrimary) w.__ends.push(type);
    });
  }
}

/**
 * Drags one finger and waits until the page has seen the touch end and the
 * viewport is at rest. A swipe steps on `pointerup`, so any step has happened
 * by then. The steps are 12.5 px: a first move of exactly 15 px, the touch
 * slop, leaves Chromium no direction to hold against `touch-action`.
 */
async function pan(
  page: Page,
  drag: Awaited<ReturnType<typeof touchDriver>>["drag"],
  [dx, dy]: readonly [number, number],
) {
  const { width, height } = page.viewportSize()!;
  const [cx, cy] = [Math.round(width / 2), Math.round(height / 2)];
  const before = await zoomAtRest(page);
  await page.evaluate(() => {
    (window as unknown as GestureWindow).__ends.length = 0;
  });
  await drag([cx - dx / 2, cy - dy / 2], [cx + dx / 2, cy + dy / 2]);
  const ends = () =>
    page.evaluate(() => (window as unknown as GestureWindow).__ends);
  await expect.poll(ends).toHaveLength(1);
  const after = await zoomAtRest(page);
  return {
    end: (await ends())[0],
    left: after.left - before.left,
    top: after.top - before.top,
  };
}

const touchAction = (page: Page) =>
  dialog(page).evaluate((el) => getComputedStyle(el).touchAction);

/** One finger pans the zoomed photo left, right, up and down; none steps. */
async function expectPansEveryWay(
  page: Page,
  drag: Awaited<ReturnType<typeof touchDriver>>["drag"],
  i: number,
) {
  const y = await scrollTop(page);
  // To the left and top edge first, so there is room to pan. One axis at a
  // time: Chromium locks a slanted drag to one axis.
  for (const by of [
    [100, 0],
    [100, 0],
    [100, 0],
    [0, 100],
    [0, 100],
    [0, 100],
  ] as const) {
    await pan(page, drag, by);
  }
  const left = await pan(page, drag, [-100, 0]);
  expect(left.left, "finger left").toBeGreaterThan(PAN_PX);
  const right = await pan(page, drag, [100, 0]);
  expect(right.left, "finger right").toBeLessThan(-PAN_PX);
  const up = await pan(page, drag, [0, -100]);
  expect(up.top, "finger up").toBeGreaterThan(PAN_PX);
  const down = await pan(page, drag, [0, 100]);
  expect(down.top, "finger down").toBeLessThan(-PAN_PX);
  for (const { end } of [left, right, up, down]) {
    expect(end, "the browser took the gesture").toBe("pointercancel");
  }
  await expectShown(page, i, "a pan never steps");
  expect(
    Math.abs((await scrollTop(page)) - y),
    "the page behind stays",
  ).toBeLessThanOrEqual(SCROLL_ROUNDING_PX);
}

for (const viewport of [MOBILE, { width: 768, height: 1024 }]) {
  test.describe(`touch at ${viewport.width} × ${viewport.height}`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });

    test("F5.2: a sideways swipe steps and wraps; short, vertical, diagonal and two-finger gestures do not; the page stays locked", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await plate(page, G.g1).tap();
      await expectShown(page, G.g1);
      const y = await scrollTop(page);
      const { send, swipe } = await touchDriver(page);
      const cx = viewport.width / 2;
      const cy = viewport.height / 2;

      await swipe([cx + 60, cy], [cx - 60, cy]);
      await expectShown(page, G.g2, "left is Next");
      await swipe([cx - 60, cy], [cx + 60, cy]);
      await expectShown(page, G.g1, "right is Previous");
      await swipe([cx - 60, cy], [cx + 60, cy]);
      await expectShown(page, G.g8, "wraps back");
      await swipe([cx + 60, cy], [cx - 60, cy]);
      await expectShown(page, G.g1, "wraps on");
      // A swipe may be a little slanted.
      await swipe([cx + 60, cy], [cx - 60, cy + 20]);
      await expectShown(page, G.g2, "slanted");

      const ignored: [string, [number, number], [number, number]][] = [
        ["40 px", [cx + 20, cy], [cx - 20, cy]],
        ["up", [cx, cy + 150], [cx, cy - 150]],
        ["down", [cx, cy - 150], [cx, cy + 150]],
        ["mostly up", [cx + 40, cy + 100], [cx - 40, cy - 100]],
      ];
      for (const [name, from, to] of ignored) {
        await swipe(from, to);
        await expectShown(page, G.g2, name);
        expect(await scrollTop(page), name).toBe(y);
      }

      // On the bare scrim a swipe steps and does not close; a tap closes.
      const scrim = await scrimPoint(page);
      const toLeft = scrim.x > cx;
      await swipe(
        [scrim.x, scrim.y],
        [scrim.x + (toLeft ? -100 : 100), scrim.y],
      );
      await expectShown(page, toLeft ? G.g3 : G.g1, "swipe from the scrim");
      await shownImage(page).tap();
      await expectShown(page, toLeft ? G.g3 : G.g1, "a tap on the photo");
      await page.touchscreen.tap(scrim.x, scrim.y);
      await expectClosed(page, "a tap on the scrim");
      await expect(plate(page, G.g1)).toBeFocused();
      expect(await scrollTop(page)).toBe(y);

      // Two fingers zoom; while zoomed in, one finger pans and never steps.
      await plate(page, G.g1).tap();
      await expectShown(page, G.g1);
      await send("touchStart", [cx - 20, cy]);
      await send("touchStart", [cx - 20, cy], [cx + 20, cy]);
      for (let i = 1; i <= 6; i += 1) {
        await send("touchMove", [cx - 20 - 15 * i, cy], [cx + 20 + 15 * i, cy]);
      }
      await send("touchEnd");
      await expect
        .poll(() => page.evaluate(() => visualViewport!.scale))
        .toBeGreaterThan(1.2);
      await expectShown(page, G.g1, "pinch");
      await swipe([cx + 60, cy], [cx - 60, cy]);
      await expectShown(page, G.g1, "swipe while zoomed in");
    });

    test("DS §7.18 Touch: after a pinch one finger pans the photo every way and never steps; pinched back to scale 1 the swipe steps again", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await page.evaluate(watchGestures);
      const { drag, pinch } = await touchDriver(page);
      const centre = [viewport.width / 2, viewport.height / 2] as const;
      await plate(page, G.g2).tap();
      await expectShown(page, G.g2);
      expect(await touchAction(page), "at rest").toBe("pan-y pinch-zoom");

      await pinch(centre, 20, 100);
      await expect(dialog(page)).toHaveAttribute("data-zoomed", "");
      expect((await zoomAtRest(page)).scale).toBeGreaterThan(1.5);
      expect(await touchAction(page), "zoomed").toBe("auto");
      await expectPansEveryWay(page, drag, G.g2);

      await pinch(centre, 120, 12);
      await expect.poll(async () => (await zoom(page)).scale).toBe(1);
      await expect(dialog(page)).not.toHaveAttribute("data-zoomed");
      expect(await touchAction(page), "back").toBe("pan-y pinch-zoom");
      await pan(page, drag, [-100, 0]);
      await expectShown(page, G.g3, "left is Next again");
      await pan(page, drag, [100, 0]);
      await expectShown(page, G.g2, "right is Previous again");
    });

    test("DS §7.18 Touch: opened while the page is already zoomed, one finger pans; the swipe works once the zoom is gone", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await page.evaluate(watchGestures);
      const { cdp, drag } = await touchDriver(page);
      await plate(page, G.g1).evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" }),
      );
      await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 2 });
      await expect.poll(async () => (await zoom(page)).scale).toBe(2);
      await zoomAtRest(page);
      // The middle of the part of the plate that is on the zoomed screen.
      const spot = await plate(page, G.g1).evaluate((el) => {
        const r = el.getBoundingClientRect();
        const v = visualViewport!;
        const x0 = Math.max(r.left, v.offsetLeft);
        const x1 = Math.min(r.right, v.offsetLeft + v.width);
        const y0 = Math.max(r.top, v.offsetTop);
        const y1 = Math.min(r.bottom, v.offsetTop + v.height);
        return {
          x: (x0 + x1) / 2 - v.offsetLeft,
          y: (y0 + y1) / 2 - v.offsetTop,
        };
      });
      await page.touchscreen.tap(spot.x, spot.y);
      await expectShown(page, G.g1);
      await expect(button(page, "close")).toBeFocused();
      await expect(dialog(page)).toHaveAttribute("data-zoomed", "");
      expect(await touchAction(page)).toBe("auto");
      expect((await zoomAtRest(page)).scale, "opening keeps the zoom").toBe(2);
      await expectPansEveryWay(page, drag, G.g1);

      // 1.01 is the line: browsers report tiny deviations from 1.
      for (const [scale, isZoomed] of [
        [1.05, true],
        [1.005, false],
        [1, false],
      ] as const) {
        await cdp.send("Emulation.setPageScaleFactor", {
          pageScaleFactor: scale,
        });
        await expect
          .poll(async () => (await zoom(page)).scale)
          .toBeCloseTo(scale, 3);
        await expect(dialog(page)).toHaveJSProperty(
          "dataset.zoomed",
          isZoomed ? "" : undefined,
        );
      }
      await pan(page, drag, [-100, 0]);
      await expectShown(page, G.g2, "the swipe steps at scale 1");
      await page.keyboard.press("Escape");
      await expectClosed(page);
      await expect(plate(page, G.g1)).toBeFocused();
    });
  });
}

for (const viewport of VIEWPORTS) {
  test.describe(`prefers-reduced-motion: reduce at ${viewport.width}`, () => {
    test.use({ viewport, reducedMotion: "reduce" });

    test("open, step, wrap, close and focus return work the same, with no animation", async ({
      page,
    }) => {
      await gotoHydrated(page);
      const still = async () =>
        expect(await page.evaluate(() => document.getAnimations().length)).toBe(
          0,
        );
      await openPlate(page, G.g1);
      await expect(button(page, "close")).toBeFocused();
      await still();
      await page.keyboard.press("ArrowLeft");
      await expectShown(page, G.g8);
      await button(page, "next").click();
      await expectShown(page, G.g1);
      await still();
      expect(await wheelMoves(page)).toBe(0);
      await page.keyboard.press("Escape");
      await expectClosed(page);
      await expect(plate(page, G.g1)).toBeFocused();
      await still();
      await openPlate(page, G.g2);
      const { x, y } = await scrimPoint(page);
      await page.mouse.click(x, y);
      await expectClosed(page);
      await expect(plate(page, G.g2)).toBeFocused();
    });
  });
}

/** DS §7.18, "Fit, measured": width and height of the image box, px. */
const FIT: {
  size: [number, number];
  insets?: { left: number; right: number; bottom: number };
  tall: [number, number];
  wide?: [number, number];
  g6?: [number, number];
}[] = [
  { size: [320, 568], tall: [280, 350] },
  { size: [375, 667], tall: [335, 418.8] },
  { size: [375, 548], tall: [302.2, 377.8] },
  { size: [667, 375], tall: [226.4, 283] },
  { size: [568, 320], tall: [182.4, 228] },
  {
    size: [844, 390],
    insets: { left: 47, right: 47, bottom: 21 },
    tall: [212.4, 265.5],
    wide: [398.2, 265.5],
  },
  { size: [844, 390], tall: [229.2, 286.5], wide: [429.7, 286.5] },
  { size: [768, 1024], tall: [568, 710], wide: [568, 378.7] },
  { size: [1024, 768], tall: [505.6, 632], wide: [696, 464] },
  { size: [1440, 900], tall: [610.2, 762.8], wide: [1112, 741.3] },
  {
    size: [1920, 1080],
    tall: [754.2, 942.8],
    wide: [1414.2, 942.8],
    g6: [1200, 800],
  },
];

test.describe("DS §7.18: the viewer's layout (E1, E7, E11)", () => {
  for (const { size, insets, tall, wide, g6 } of FIT) {
    const [width, height] = size;
    test(`${width} × ${height}${insets ? " with safe-area insets" : ""}: every photo has the DS box, nothing overlaps or scrolls, the parts sit where DS puts them`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await gotoHydrated(page);
      if (insets) {
        const cdp = await page.context().newCDPSession(page);
        await cdp.send("Emulation.setSafeAreaInsetsOverride", {
          insets: { top: 0, ...insets },
        });
      }
      const pad = width >= 1024 ? 32 : 16;
      const margin = width >= 1024 ? 96 : width >= 768 ? 40 : 20;
      const left = Math.max(margin, insets?.left ?? 0);
      const right = width - Math.max(margin, insets?.right ?? 0);
      const bottom = height - (insets?.bottom ?? 0) - pad;
      const near = (got: number, want: number, what: string) =>
        expect(
          Math.abs(got - want),
          `${what}: ${got}, want ${want}`,
        ).toBeLessThanOrEqual(BOX_TOLERANCE_PX);

      await openPlate(page, G.g1);
      for (const [i, photo] of photos.entries()) {
        await expectShown(page, i);
        const v = await page.evaluate(readViewer);
        const is32 = width >= 768 && photo.image.ratio === "3:2";
        const want = is32 ? (photo.id === "g6" && g6) || wide! : tall;
        near(v.image.right - v.image.x, want[0], `${photo.id} width`);
        near(v.image.bottom - v.image.y, want[1], `${photo.id} height`);
        expect(overlaps(v), photo.id).toEqual([]);
        expect(v.scrollWidth).toBeLessThanOrEqual(width);
        expect(v.scrollHeight, "fits without scrolling").toBe(v.clientHeight);

        // Close: top right, on the paddings, 44 px.
        near(v.close.right, right, "Close right");
        near(v.close.y, pad, "Close top");
        for (const part of ["close", "previous", "next"] as const) {
          near(v[part].right - v[part].x, 44, `${part} width`);
          near(v[part].bottom - v[part].y, 44, `${part} height`);
        }
        near(v.previous.x, left, "Previous left");
        near(v.next.right, right, "Next right");
        near((v.image.x + v.image.right) / 2, (left + right) / 2, "centred");
        if (width >= 768) {
          const middle = (v.image.y + v.image.bottom) / 2;
          near(
            (v.previous.y + v.previous.bottom) / 2,
            middle,
            "Previous middle",
          );
          near((v.next.y + v.next.bottom) / 2, middle, "Next middle");
          near(v.text.y - v.image.bottom, 8, "text under the photo");
          near(v.text.x, v.image.x, "text left");
          near(v.text.right, v.image.right, "text right");
          near(v.image.y - pad, bottom - v.text.bottom, "stack centred");
        } else {
          near(v.previous.y, v.text.y, "Previous top on the text's top");
          near(v.next.y, v.text.y, "Next top on the text's top");
          near(v.text.x - v.previous.right, 12, "Previous to text");
          near(v.next.x - v.text.right, 12, "text to Next");
          near(v.text.bottom, bottom, "row on the bottom padding");
          expect(v.text.y - v.image.bottom).toBeGreaterThanOrEqual(
            16 - BOX_TOLERANCE_PX,
          );
          if (width > height) near(v.image.y, pad, "photo on the top padding");
          else {
            near(
              v.image.y - (v.close.bottom + 16),
              v.text.y - 16 - v.image.bottom,
              "centred between Close and the bottom row",
            );
          }
        }
        await page.keyboard.press("ArrowRight");
      }
    });
  }

  test("the visual circle is 40 px, the icons 24 px", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHydrated(page);
    await openPlate(page, G.g1);
    expect(
      await dialog(page)
        .locator("button")
        .evaluateAll((all) =>
          all.map((el) => [
            el.querySelector("span")!.getBoundingClientRect().width,
            el.querySelector("svg")!.getBoundingClientRect().width,
          ]),
        ),
    ).toEqual([
      [40, 24],
      [40, 24],
      [40, 24],
    ]);
  });
});

/** WCAG 1.4.12 text spacing, the standard bookmarklet values. */
const TEXT_SPACING_CSS = `
  * {
    line-height: 1.5 !important;
    letter-spacing: 0.12em !important;
    word-spacing: 0.16em !important;
  }
  p { margin-bottom: 2em !important; }
`;
const LARGE_TEXT_CSS = "html { font-size: 200% !important; }";
const LARGE_SPACED_CSS = `${LARGE_TEXT_CSS}\n${TEXT_SPACING_CSS}`;

type Reach = {
  /** How far the counter and caption stick out of their block, px. */
  cut: number;
  scrollWidth: number;
  scrollTop: number;
  /** scrollHeight - clientHeight. */
  range: number;
  /** Lowest edge of a part in the viewport, scrolled to the end. */
  bottom: number;
};

/**
 * Scrolls the dialog to its end and back: whether every part can be reached,
 * and whether a word is wider than the block it is in.
 */
function readReach(): Reach {
  const el = document.querySelector("dialog[data-lightbox]")!;
  const text = el.querySelector("[data-lightbox-text]")!;
  const words = document.createRange();
  words.selectNodeContents(text);
  const block = text.getBoundingClientRect();
  const cut = Math.max(
    ...[...words.getClientRects()].flatMap((r) => [
      r.right - block.right,
      block.left - r.left,
    ]),
  );
  el.scrollTop = el.scrollHeight;
  const { scrollTop } = el;
  const bottom = Math.max(
    ...[...words.getClientRects()].map((r) => r.bottom),
    ...[...el.querySelectorAll("button, [data-lightbox-image]")].map(
      (part) => part.getBoundingClientRect().bottom,
    ),
  );
  el.scrollTop = 0;
  return {
    cut,
    scrollWidth: el.scrollWidth,
    scrollTop,
    range: el.scrollHeight - el.clientHeight,
    bottom,
  };
}

test.describe("DS §7.18 Larger text and long captions (WCAG 1.4.4, 1.4.10, 1.4.12)", () => {
  for (const [name, css] of [
    ["normal text", ""],
    ["200% text", LARGE_TEXT_CSS],
    ["text spacing", TEXT_SPACING_CSS],
    ["200% text with text spacing", LARGE_SPACED_CSS],
  ] as const) {
    for (const [width, height] of [
      // 1280 × 1024 at 400% browser zoom.
      [320, 256],
      [320, 568],
      [375, 667],
      [375, 548],
      [667, 375],
      [844, 390],
      [768, 1024],
      [1440, 900],
    ]) {
      test(`${name} at ${width} × ${height}: the photo never lies under the text or a button; the dialog scrolls if it must`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height });
        await gotoHydrated(page);
        // The longest caption.
        await openPlate(page, G.g7);
        if (css) await page.addStyleTag({ content: css });
        await nextFrames(page);
        const v = await page.evaluate(readViewer);
        expect.soft(overlaps(v)).toEqual([]);
        expect(v.scrollWidth).toBeLessThanOrEqual(width);
        // All of it can be reached: nothing above the top, the text's end
        // inside what the dialog can scroll to.
        expect.soft(Math.min(v.image.y, v.close.y)).toBeGreaterThanOrEqual(0);
        const end = await dialog(page).evaluate((el) => {
          const text = el.querySelector("[data-lightbox-text]")!;
          return (
            text.getBoundingClientRect().top + el.scrollTop + text.scrollHeight
          );
        });
        expect(end).toBeLessThanOrEqual(v.scrollHeight + 1);

        // Every photo, G7 to G6: nothing overlaps, no word is cut off (the
        // widest is in G8), and the end of the dialog can be scrolled to.
        for (let n = 0; n < COUNT; n += 1) {
          const i = (G.g7 + n) % COUNT;
          const { id } = photos[i];
          await expectShown(page, i);
          const parts = await page.evaluate(readViewer);
          expect.soft(overlaps(parts), id).toEqual([]);
          expect
            .soft(Math.min(parts.image.y, parts.close.y), `${id} top`)
            .toBeGreaterThanOrEqual(0);
          const reach = await page.evaluate(readReach);
          expect.soft(reach.cut, `${id}: text cut off`).toBeLessThanOrEqual(1);
          expect.soft(reach.scrollWidth, id).toBeLessThanOrEqual(width);
          expect
            .soft(Math.abs(reach.scrollTop - reach.range), `${id} scrolls`)
            .toBeLessThanOrEqual(1);
          expect.soft(reach.bottom, `${id} end`).toBeLessThanOrEqual(height);
          await page.keyboard.press("ArrowRight");
        }
      });
    }
  }

  test("400% zoom (320 × 256) with 200% text and spacing: opens at the top, scrolls by wheel and keys to the end, Tab brings each button into view", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 256 });
    await gotoHydrated(page);
    await page.addStyleTag({ content: LARGE_SPACED_CSS });
    await openPlate(page, G.g8);
    const y = await scrollTop(page);
    const { range } = await page.evaluate(readReach);
    expect(range, "taller than the screen").toBeGreaterThan(100);
    const top = () => dialog(page).evaluate((el) => el.scrollTop);
    expect(await top()).toBe(0);
    await expect(button(page, "close")).toBeInViewport({ ratio: 1 });
    await page.mouse.move(160, 128);
    await page.mouse.wheel(0, 80);
    await expect.poll(top, "wheel").toBeGreaterThan(0);
    await page.keyboard.press("End");
    await expect
      .poll(async () => Math.abs((await top()) - range), "End")
      .toBeLessThanOrEqual(1);
    for (const name of ["previous", "next", "close"] as const) {
      await page.keyboard.press("Tab");
      await expect(button(page, name)).toBeFocused();
      await expect(button(page, name)).toBeInViewport({ ratio: 1 });
    }
    expect(await scrollTop(page), "the page behind stays").toBe(y);
  });
});

type GridState = {
  plates: Box[];
  captions: Box[];
  h2: Box;
  intro: Box;
  eyebrow: Box;
  baselines: [number, number];
};

/** The Gallery's boxes; the last baselines come from zero-size probes. */
function readGrid(): GridState {
  const section = document.getElementById("gallery")!;
  const box = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, right: r.right, bottom: r.bottom };
  };
  const h2 = section.querySelector("h2")!;
  const [eyebrow, intro] = section.querySelectorAll("p");
  const baseline = (el: Element) => {
    const probe = document.createElement("span");
    probe.style.cssText = "display:inline-block;width:0;height:0";
    el.append(probe);
    const { bottom } = probe.getBoundingClientRect();
    probe.remove();
    return bottom;
  };
  return {
    plates: [...section.querySelectorAll("figure > a")].map(box),
    captions: [...section.querySelectorAll("figure > figcaption")].map(box),
    h2: box(h2),
    intro: box(intro),
    eyebrow: box(eyebrow),
    baselines: [baseline(h2), baseline(intro)],
  };
}

/** The columns, top to bottom, by content index (brief §4.6). */
const STACKS = {
  two: [
    [G.g1, G.g2, G.g3, G.g7],
    [G.g4, G.g5, G.g6, G.g8],
  ],
  three: [
    [G.g1, G.g2, G.g3],
    [G.g4, G.g5, G.g6],
    [G.g7, G.g8],
  ],
} as const;

const sideBySide = (a: Box, b: Box) =>
  Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y) > 0;

for (const width of [375, 768, 1024, 1440]) {
  test(`E8, Z2: the gallery grid at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await gotoHydrated(page);
    await revealAll(page);
    const g = await page.evaluate(readGrid);
    const near = (
      got: number,
      want: number,
      what: string,
      tolerance = SPACING_TOLERANCE_PX,
    ) =>
      expect(
        Math.abs(got - want),
        `${what}: ${got}, want ${want}`,
      ).toBeLessThanOrEqual(tolerance);

    // Z2, Z1: the two French sets are never next to each other.
    expect(sideBySide(g.plates[G.g3], g.plates[G.g4])).toBe(false);

    // Plate to Caption 8 px; the Caption is as wide as the plate.
    for (const [i, { id }] of photos.entries()) {
      near(g.captions[i].y - g.plates[i].bottom, 8, `${id} to its caption`);
      near(g.captions[i].x, g.plates[i].x, `${id} caption left`);
    }

    const headingBottom = Math.max(g.h2.bottom, g.intro.bottom);
    const firstTop = Math.min(...g.plates.map((plate) => plate.y));
    near(firstTop - headingBottom, width >= 1024 ? 64 : 48, "heading to grid");
    near(g.h2.y - g.eyebrow.bottom, 16, "eyebrow to H2");

    const margin = width >= 1024 ? 96 : width >= 768 ? 40 : 20;
    const content = Math.min(width - 2 * margin, 1200);
    const left = (width - content) / 2;
    if (width >= 1024) {
      near(g.baselines[1], g.baselines[0], "intro on the H2's last baseline");
      near(g.intro.x, g.plates[G.g4].x, "intro starts at column 5");
      expect(g.h2.right).toBeLessThanOrEqual(g.plates[G.g1].right + 1);
    } else {
      near(g.intro.y - g.h2.bottom, 24, "H2 to intro");
      near(g.intro.x, g.h2.x, "intro under the H2");
    }

    if (width < 768) {
      const [full, half] = [content, (content - 16) / 2];
      for (const i of [G.g1, G.g4]) {
        near(g.plates[i].x, left, "large plate left");
        near(g.plates[i].right - g.plates[i].x, full, "large plate");
      }
      const pairs = [
        [G.g2, G.g3],
        [G.g5, G.g6],
        [G.g7, G.g8],
      ] as const;
      for (const [a, b] of pairs) {
        near(g.plates[a].y, g.plates[b].y, "pair top", LAYOUT_EPSILON_PX);
        near(
          g.plates[b].x - g.plates[a].right,
          16,
          "pair gap",
          LAYOUT_EPSILON_PX,
        );
        near(g.plates[a].right - g.plates[a].x, half, "pair plate");
      }
      const rows = [[G.g1], pairs[0], [G.g4], pairs[1], pairs[2]];
      for (const [n, row] of rows.slice(1).entries()) {
        const above = Math.max(...rows[n].map((i) => g.captions[i].bottom));
        near(g.plates[row[0]].y - above, 24, `row ${n + 1} to ${n + 2}`);
      }
      for (const { x, y, right, bottom } of g.plates) {
        near((right - x) / (bottom - y), 4 / 5, "every plate 4:5", 0.01);
      }
      return;
    }

    const stacks: readonly (readonly number[])[] =
      width >= 1024 ? STACKS.three : STACKS.two;
    const lefts = stacks.map((stack) => g.plates[stack[0]].x);
    near(lefts[0], left, "first column");
    const wide = g.plates[0].right - g.plates[0].x;
    const gutter = Math.min(24, Math.max(16, 0.8239 * 16 + 0.007512 * width));
    for (const [c, stack] of stacks.entries()) {
      near(g.plates[stack[0]].y, firstTop, `column ${c + 1} top`);
      near(lefts[c], left + c * (wide + gutter), `column ${c + 1} left`);
      for (const [n, i] of stack.entries()) {
        near(g.plates[i].x, lefts[c], `${photos[i].id} column`);
        near(g.plates[i].right - g.plates[i].x, wide, `${photos[i].id} width`);
        const [rw, rh] = photos[i].image.ratio.split(":").map(Number);
        near(
          (g.plates[i].right - g.plates[i].x) /
            (g.plates[i].bottom - g.plates[i].y),
          rw / rh,
          `${photos[i].id} ratio`,
          0.01,
        );
        if (n > 0) {
          near(
            g.plates[i].y - g.captions[stack[n - 1]].bottom,
            24,
            `${photos[stack[n - 1]].id} caption to ${photos[i].id}`,
          );
        }
      }
    }
    const ends = stacks.map(
      (stack) => g.captions[stack[stack.length - 1]].bottom - firstTop,
    );
    if (width === 1440) {
      near(wide, 384, "plate width");
      // E10, brief §4.6.
      for (const [c, want] of [1118.6, 1118.6, 1036.4].entries()) {
        near(ends[c], want, `stack ${c + 1} end`, BOX_TOLERANCE_PX);
      }
    }
    if (width === 768) near(ends[0], ends[1], "both stacks end level");
  });
}

test.describe("N1 at 320 px", () => {
  test.use({ viewport: { width: 320, height: 568 } });

  test("no horizontal scroll in the gallery or in the open viewer, on any photo", async ({
    page,
  }) => {
    await gotoHydrated(page);
    const widths = () =>
      page.evaluate(() => {
        const sticksOut = (el: Element) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && (r.left < -0.5 || r.right > 320.5);
        };
        return {
          page: document.documentElement.scrollWidth,
          viewer: document.querySelector("dialog[data-lightbox]")!.scrollWidth,
          out: [...document.querySelectorAll("#gallery *")]
            .filter(sticksOut)
            .map((el) => el.tagName),
        };
      });
    expect(await widths()).toEqual({ page: 320, viewer: 0, out: [] });
    await openPlate(page, G.g1);
    for (let i = 0; i < COUNT; i += 1) {
      await expectShown(page, i);
      expect(await widths()).toEqual({ page: 320, viewer: 320, out: [] });
      await page.keyboard.press("ArrowRight");
    }
  });
});

/** Paths of gallery files requested so far. */
function galleryRequests(page: Page): string[] {
  const paths: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (/^\/images\/g\d/.test(pathname)) paths.push(pathname);
  });
  return paths;
}

/** Brings every plate on screen and waits until it is drawn. */
async function loadPlates(page: Page) {
  for (let i = 0; i < COUNT; i += 1) {
    const img = page.locator("#gallery figure img").nth(i);
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate(loaded)).toBe(true);
  }
  await page.waitForLoadState("networkidle");
}

test.describe("Z9, E7: downloads", () => {
  for (const { size, dpr, plates, opened, next } of [
    {
      size: DESKTOP,
      dpr: 1,
      plates: photos.map(({ id }) => `/images/${id}-480.avif`),
      opened: "/images/g1-768.avif",
      next: "/images/g2-1200.avif",
    },
    {
      size: MOBILE,
      dpr: 2,
      plates: photos.map(
        ({ id, mobile }) =>
          `/images/${id}${mobile ? "-mobile" : ""}-${id === "g1" || id === "g4" ? 768 : 480}.avif`,
      ),
      // The viewer needs the same G1 file as its large plate.
      opened: null,
      next: "/images/g2-mobile-768.avif",
    },
  ]) {
    test(`${size.width} at DPR ${dpr}: one file per plate, never 1920; nothing for the viewer until it opens, then one file per photo`, async ({
      browser,
    }) => {
      const context = await browser.newContext({
        viewport: size,
        deviceScaleFactor: dpr,
        baseURL: test.info().project.use.baseURL,
      });
      const page = await context.newPage();
      const requests = galleryRequests(page);
      await gotoHydrated(page);
      await loadPlates(page);
      expect(requests.splice(0).sort()).toEqual([...plates].sort());
      await expect(dialog(page).locator("img")).toHaveCount(0);

      await openPlate(page, G.g1);
      await page.waitForTimeout(SETTLE_MS);
      expect(requests.splice(0)).toEqual(opened ? [opened] : []);
      await page.keyboard.press("ArrowRight");
      await expectShown(page, G.g2);
      await page.waitForTimeout(SETTLE_MS);
      expect(requests.splice(0)).toEqual([next]);
      await context.close();
    });
  }
});

for (const viewport of VIEWPORTS) {
  test.describe(`without JavaScript at ${viewport.width}`, () => {
    test.use({ viewport, javaScriptEnabled: false });

    test("E2: every plate opens its image file; the viewer never shows and loads nothing", async ({
      page,
    }) => {
      for (const [i, { image }] of photos.entries()) {
        await page.goto("/");
        await expect(dialog(page)).toBeHidden();
        await expect(dialog(page).locator("img")).toHaveCount(0);
        const file = `/images/${photos[i].id}-${image.width}.webp`;
        const response = page.waitForResponse(
          (r) => new URL(r.url()).pathname === file,
        );
        await plate(page, i).click();
        const got = await response;
        expect(got.status()).toBe(200);
        expect(got.headers()["content-type"]).toBe("image/webp");
        await expect(page).toHaveURL(new RegExp(`${file}$`));
      }
    });
  });
}

test.describe("a scrollbar that takes space (Windows, Linux, macOS setting)", () => {
  for (const viewport of [DESKTOP, { width: 800, height: 900 }]) {
    test(`F5.2 at ${viewport.width}: opening and closing shifts nothing`, async ({
      playwright,
    }) => {
      const browser = await playwright.chromium.launch({
        ignoreDefaultArgs: ["--hide-scrollbars"],
      });
      try {
        const page = await browser.newPage({
          viewport,
          baseURL: test.info().project.use.baseURL,
        });
        await gotoHydrated(page);
        // A styled scrollbar is a classic one, on every platform.
        await page.addStyleTag({
          content: "html::-webkit-scrollbar { width: 15px; }",
        });
        await plate(page, G.g1).scrollIntoViewIfNeeded();
        await nextFrames(page);
        expect(
          await page.evaluate(
            () => innerWidth - document.documentElement.clientWidth,
          ),
          "the scrollbar takes space",
        ).toBe(15);
        const before = await positions(page);
        await openPlate(page, G.g1);
        expect(await positions(page)).toEqual(before);
        expect(overlaps(await page.evaluate(readViewer))).toEqual([]);
        expect(await wheelMoves(page)).toBe(0);
        await page.keyboard.press("Escape");
        await expectClosed(page);
        expect(await positions(page)).toEqual(before);
      } finally {
        await browser.close();
      }
    });
  }
});

/**
 * Controls: each breaks one behaviour in the running page and shows that the
 * check used above sees it.
 */
test.describe("the checks can fail", () => {
  test.use({ viewport: DESKTOP });

  test("scroll lock: without the CSS lock, keys and the wheel move the page; a layout shift is seen", async ({
    page,
  }) => {
    await gotoHydrated(page);
    await openPlate(page, G.g1);
    const y = await scrollTop(page);
    // Two locks: Chromium also stops the wheel and the keys at the dialog's
    // overscroll-behavior, so both come off.
    await page.addStyleTag({
      content:
        "html { overflow: auto !important; } [data-lightbox] { overscroll-behavior: auto !important; }",
    });
    await page.keyboard.press("PageDown");
    await expect.poll(() => scrollTop(page)).not.toBe(y);
    expect(await wheelMoves(page)).not.toBe(0);
    await page.evaluate(watchShifts);
    const before = await positions(page);
    await page.addStyleTag({
      content: "#gallery figure { margin-left: 40px; }",
    });
    await nextFrames(page, 4);
    expect(await positions(page)).not.toEqual(before);
    expect(await page.evaluate(readShifts)).not.toEqual([]);
  });

  test("Tab wrap: with the key handler cut off, focus leaves the three buttons", async ({
    page,
  }) => {
    await gotoHydrated(page);
    await openPlate(page, G.g1);
    await page.evaluate(() =>
      window.addEventListener("keydown", (e) => e.stopPropagation(), true),
    );
    const seen: string[] = [];
    for (let i = 0; i < 5; i += 1) {
      await page.keyboard.press("Tab");
      seen.push(await focused(page));
    }
    const names: string[] = Object.values(copy.lightbox);
    expect(seen.filter((name) => !names.includes(name))).not.toEqual([]);
    // The arrows are dead too, so the walk test would stop at press 1.
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(SETTLE_MS);
    await expectShown(page, G.g1);
  });

  test("focus return: a close that drops focus is seen", async ({ page }) => {
    await gotoHydrated(page);
    await openPlate(page, G.g5);
    await page.evaluate(() =>
      document
        .querySelector("dialog[data-lightbox]")!
        .addEventListener("close", () =>
          setTimeout(() => (document.activeElement as HTMLElement).blur()),
        ),
    );
    await page.keyboard.press("Escape");
    await expectClosed(page);
    await expect(plate(page, G.g5)).not.toBeFocused();
  });

  test("swipe: with pointerup cut off, a swipe does nothing", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: MOBILE,
      hasTouch: true,
      isMobile: true,
      baseURL: test.info().project.use.baseURL,
    });
    const page = await context.newPage();
    await gotoHydrated(page);
    await openPlate(page, G.g1);
    await page.evaluate(() =>
      window.addEventListener("pointerup", (e) => e.stopPropagation(), true),
    );
    const { swipe } = await touchDriver(page);
    await swipe([250, 330], [100, 330]);
    await expectShown(page, G.g1);
    await context.close();
  });

  test("larger text: with the old overflow: hidden the photo lies on the text; without word breaking G8's longest word is cut off", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 256 });
    await gotoHydrated(page);
    await openPlate(page, G.g8);
    expect(overlaps(await page.evaluate(readViewer))).toEqual([]);
    const old = await page.addStyleTag({
      content: "[data-lightbox-image] { overflow: hidden !important; }",
    });
    expect(
      overlaps(await page.evaluate(readViewer)),
      "already at normal text",
    ).toEqual([expect.stringMatching(/^image and text: /)]);
    await old.evaluate((el) => (el as unknown as Element).remove());
    // Its longest word fits at 320 px, so this half needs a narrower screen.
    await page.setViewportSize({ width: 260, height: 256 });
    await page.addStyleTag({ content: LARGE_SPACED_CSS });
    expect(overlaps(await page.evaluate(readViewer))).toEqual([]);
    expect((await page.evaluate(readReach)).cut).toBeLessThanOrEqual(1);
    await page.addStyleTag({
      content: "[data-lightbox-text] { overflow-wrap: normal !important; }",
    });
    expect((await page.evaluate(readReach)).cut).toBeGreaterThan(5);
  });

  for (const viewport of [MOBILE, { width: 768, height: 1024 }]) {
    test(`zoomed pan at ${viewport.width}: with the old touch-action a sideways pan does not move the photo`, async ({
      browser,
    }) => {
      const context = await browser.newContext({
        viewport,
        hasTouch: true,
        isMobile: true,
        baseURL: test.info().project.use.baseURL,
      });
      const page = await context.newPage();
      await gotoHydrated(page);
      await page.evaluate(watchGestures);
      await page.addStyleTag({
        content:
          "[data-lightbox] { touch-action: pan-y pinch-zoom !important; }",
      });
      await openPlate(page, G.g1);
      const { drag, pinch } = await touchDriver(page);
      await pinch([viewport.width / 2, viewport.height / 2], 20, 100);
      await expect(dialog(page)).toHaveAttribute("data-zoomed", "");
      const { left } = await zoomAtRest(page);
      expect(left, "room on the left").toBeGreaterThan(PAN_PX);
      for (const dx of [-100, 100]) {
        const moved = await pan(page, drag, [dx, 0]);
        expect(moved, `finger ${dx}`).toEqual({
          end: "pointerup",
          left: 0,
          top: 0,
        });
      }
      // Up and down worked before too, so the pan check itself is sound.
      expect((await pan(page, drag, [0, -100])).top).toBeGreaterThan(PAN_PX);
      await context.close();
    });
  }

  test("description: a dialog that opens before its text is filled, and one without aria-describedby, are seen", async ({
    page,
  }) => {
    await gotoHydrated(page);
    await page.evaluate(spyOnShowModal);
    // The old order: showModal() in the click, the text a render later.
    await page.evaluate(() =>
      window.addEventListener(
        "click",
        (event) => {
          if ((event.target as Element).closest("a[data-lightbox-open]")) {
            document
              .querySelector<HTMLDialogElement>("dialog[data-lightbox]")!
              .showModal();
          }
        },
        true,
      ),
    );
    await openPlate(page, G.g1);
    expect((await modalCalls(page))[0], "first open").toEqual({
      text: ["", ""],
      alt: null,
    });
    await page.keyboard.press("Escape");
    await openPlate(page, G.g5);
    expect((await modalCalls(page))[0], "another photo").toEqual({
      text: [counter(G.g1), photos[G.g1].caption],
      alt: photos[G.g1].alt,
    });
    expect(await browserDescription(page)).not.toBe("");
    await dialog(page).evaluate((el) => el.removeAttribute("aria-describedby"));
    await expect(dialog(page)).toHaveAccessibleDescription("");
    expect(await browserDescription(page)).toBe("");
  });

  test("downloads: with sizes 100vw a 1920 px plate downloads; an early viewer image is seen", async ({
    page,
  }) => {
    const requests = galleryRequests(page);
    await gotoHydrated(page);
    await page.evaluate(() => {
      for (const el of document.querySelectorAll("#gallery [sizes]")) {
        el.setAttribute("sizes", "100vw");
      }
    });
    await loadPlates(page);
    expect(requests.filter((path) => path.includes("-1920."))).not.toEqual([]);
    requests.length = 0;
    await page.evaluate(() => {
      const img = new Image();
      img.src = "/images/g1-768.avif";
      document.querySelector("[data-lightbox-image]")!.append(img);
    });
    await expect.poll(() => requests).toEqual(["/images/g1-768.avif"]);
    await expect(dialog(page).locator("img")).not.toHaveCount(0);
  });

  test("painting: a photo that loads but does not show is seen", async ({
    page,
  }) => {
    await gotoHydrated(page);
    await openPlate(page, G.g1);
    await expectPainted(page);
    await page.addStyleTag({
      content: "[data-lightbox] img { opacity: 0 !important; }",
    });
    await nextFrames(page);
    expect(await photoSpread(page)).toBeLessThan(PAINTED_SPREAD);
  });

  test("geometry: a moved part and a forced overlap are seen; contrast of a dark counter is seen", async ({
    page,
  }) => {
    await gotoHydrated(page);
    const before = await page.evaluate(readGrid);
    expect(sideBySide(before.plates[G.g2], before.plates[G.g5])).toBe(true);
    await openPlate(page, G.g1);
    expect(overlaps(await page.evaluate(readViewer))).toEqual([]);
    expect((await viewerContrast(page)).counter).toBeGreaterThan(4.5);
    await page.addStyleTag({
      content:
        "[data-lightbox-text] { translate: 0 -20px; } [data-lightbox-text] p { color: #6b4a5a !important; }",
    });
    expect(overlaps(await page.evaluate(readViewer))).toEqual([
      expect.stringMatching(/^image and text: /),
    ]);
    expect((await viewerContrast(page)).counter).toBeLessThan(4.5);
  });
});

/**
 * Review evidence only (QA definition of done: screenshots at 375 and 1440):
 * the Gallery, and the viewer on a 4:5 and a 3:2 photo. Asserts nothing.
 */
test.describe("evidence screenshots", () => {
  for (const viewport of VIEWPORTS) {
    test(`Gallery and viewer at ${viewport.width}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await gotoHydrated(page);
      await loadPlates(page);
      const save = async (name: string, png: Buffer) =>
        test.info().attach(`gallery-${viewport.width}-${name}`, {
          body: png,
          contentType: "image/png",
        });
      const path = (name: string) =>
        test.info().outputPath(`gallery-${viewport.width}-${name}.png`);
      await save(
        "section",
        await page.locator("#gallery").screenshot({
          path: path("section"),
          style: "header, [data-bottombar] { visibility: hidden !important; }",
        }),
      );
      await openPlate(page, G.g1);
      await fontsReady(page);
      await expectPainted(page);
      await save(
        "viewer-g1",
        await page.screenshot({ path: path("viewer-g1") }),
      );
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("ArrowRight");
      await expectShown(page, G.g3);
      await expectPainted(page);
      await save(
        "viewer-g3",
        await page.screenshot({ path: path("viewer-g3") }),
      );
    });
  }
});
