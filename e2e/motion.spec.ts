import { expect, test, type Page } from "@playwright/test";

import { defaultLook, finishes, shades, type FinishId } from "@/content/shades";

import {
  DESKTOP,
  MOBILE,
  VIEWPORTS,
  fontsReady,
  gotoHydrated,
  gotoNotFound,
  nextFrames,
  revealAll,
  settled,
  toTop,
} from "./helpers";
import {
  BASE,
  COLOUR_TOLERANCE,
  SECTION,
  TIP,
  distance,
  paintedAt,
  rgb,
} from "./nails";

/**
 * Motion (T4.1): the reveals, the icon draw-on, the colour change (F10.1) and
 * the micro-motions; PRD §10, 28 Dec, J20; brief §7, §7.1; DS §3.3, §8.
 *
 * No check depends on how fast the machine is. What an animation does is read
 * from its own timing (`getComputedTiming`), and the colour change is paused
 * and set to a given millisecond before the screenshot.
 */

const REVEAL = "[data-reveal]";
const ICON_PATH = "[data-animated] path";

/** DS §8.2, written out: the test must not read them from the page. */
const REVEAL_MS = 600;
const RISE_PX = 12;
const DRAW_MS = 800;
const STAGGER_MS = 80;
const COLOUR_MS = 400;
const BRUSH_MS = 500;
/** F10.1. */
const PAINT_LIMIT_MS = 500;

type Started = {
  name: string;
  /** `data-shot` of the element, set by the test. */
  id: string;
  delay: number;
  duration: number;
};

/** Notes every transition and keyframe animation that starts from now on. */
function watchMotion() {
  const w = window as unknown as { __started: Started[] };
  w.__started = [];
  const note = (event: Event) => {
    const target = event.target as Element;
    const { propertyName, animationName } = event as Event & {
      propertyName?: string;
      animationName?: string;
    };
    const name = (propertyName ?? animationName)!;
    const own = target.getAnimations().find((animation) => {
      const { transitionProperty, animationName: keyframes } =
        animation as Animation & {
          transitionProperty?: string;
          animationName?: string;
        };
      return (transitionProperty ?? keyframes) === name;
    });
    const timing = own?.effect?.getComputedTiming();
    w.__started.push({
      name,
      id: target.closest<HTMLElement>("[data-shot]")?.dataset.shot ?? "",
      delay: Math.round(timing?.delay ?? -1),
      duration: Math.round(Number(timing?.duration ?? -1)),
    });
  };
  document.addEventListener("transitionrun", note, true);
  document.addEventListener("animationstart", note, true);
}
const started = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as { __started: Started[] }).__started.splice(0),
  );

/** Opacity and rise of every block, and whether every icon line is whole. */
function readHidden([reveal, path]: readonly [string, string]) {
  const seen = (el: Element) => {
    const { top } = el.getBoundingClientRect();
    return top < innerHeight;
  };
  const blocks = [...document.querySelectorAll(reveal)].map((el) => {
    const { opacity, translate } = getComputedStyle(el);
    return { inView: seen(el), opacity, translate };
  });
  const lines = [...document.querySelectorAll(path)].map((el) => {
    const { strokeDasharray, strokeDashoffset } = getComputedStyle(el);
    return {
      inView: seen(el.closest("svg")!),
      drawn: strokeDasharray === "none" || parseFloat(strokeDashoffset) === 0,
    };
  });
  return { blocks, lines };
}
const hidden = (page: Page) =>
  page.evaluate(readHidden, [REVEAL, ICON_PATH] as const);

async function expectAllShown(page: Page, message: string) {
  const { blocks, lines } = await hidden(page);
  expect(blocks.length, message).toBeGreaterThan(10);
  expect(lines.length, message).toBeGreaterThan(20);
  expect(
    blocks.filter((b) => b.opacity !== "1" || b.translate !== "none"),
    `${message}: every block`,
  ).toEqual([]);
  expect(
    lines.filter((line) => !line.drawn),
    `${message}: every icon`,
  ).toEqual([]);
}

for (const viewport of VIEWPORTS) {
  test.describe(`reveals and draw-on at ${viewport.width}`, () => {
    test.use({ viewport });

    test("J20: after hydration only what lies below the screen waits, 12 px low and transparent; the hero never does", async ({
      page,
    }) => {
      await gotoHydrated(page);
      const { blocks, lines } = await hidden(page);
      expect(
        blocks.filter((b) => b.inView && b.opacity !== "1"),
        "nothing on show is hidden",
      ).toEqual([]);
      expect(lines.filter((line) => line.inView && !line.drawn)).toEqual([]);
      const below = blocks.filter((b) => !b.inView);
      expect(below.length).toBeGreaterThan(10);
      for (const block of below) {
        expect(block).toMatchObject({
          opacity: "0",
          translate: `0px ${RISE_PX}px`,
        });
      }
      expect(lines.some((line) => !line.drawn)).toBe(true);
      await expect(
        page.locator("[data-hero] [data-motion], header [data-motion]"),
      ).toHaveCount(0);
    });

    test("brief §7: a group fades and rises over 600 ms, 80 ms apart, once; its icons draw over 800 ms, 80 ms per line", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await page.evaluate((selector) => {
        document
          .querySelectorAll<HTMLElement>(`#services ${selector}`)
          .forEach((el, i) => (el.dataset.shot = `${i}`));
      }, REVEAL);
      const rows = await page.locator(`#services ${REVEAL}`).count();
      expect(rows).toBe(4);
      await page.evaluate(watchMotion);
      // The whole list comes into view in one step, so it is one group.
      const show = () =>
        page
          .locator("#services [data-reveal-group]")
          .evaluate((el) =>
            el.scrollIntoView({ block: "end", behavior: "instant" }),
          );
      await show();
      await page.waitForFunction(
        () => !document.querySelector("#services [data-motion]"),
      );
      await settled(page);
      const events = (await started(page)).filter(({ id }) => id !== "");
      for (const property of ["opacity", "translate"]) {
        const moves = events.filter(({ name }) => name === property);
        expect(moves.map(({ id }) => id).sort(), property).toEqual(
          Array.from({ length: rows }, (_, i) => `${i}`),
        );
        for (const move of moves) {
          expect(move, property).toMatchObject({ duration: REVEAL_MS });
          expect(move.delay % STAGGER_MS, "a whole number of steps").toBe(0);
        }
        expect(
          Math.max(...moves.map(({ delay }) => delay)),
          "the last row waits for the others",
        ).toBeGreaterThan(0);
      }
      const draws = events.filter(({ name }) => name === "draw");
      expect(draws.length, "at least one line per row").toBeGreaterThanOrEqual(
        rows,
      );
      for (const draw of draws) {
        expect(draw.duration).toBe(DRAW_MS);
        expect(draw.delay % STAGGER_MS).toBe(0);
      }
      expect(new Set(draws.map(({ delay }) => delay)).size).toBeGreaterThan(1);

      // Once: away and back starts nothing.
      await toTop(page);
      await nextFrames(page, 5);
      await started(page);
      await show();
      await nextFrames(page, 5);
      expect(
        (await started(page)).filter(({ id }) => id !== ""),
        "the second time",
      ).toEqual([]);
    });

    test("J20: at the end of the page everything is shown, also what a jump went past", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await revealAll(page);
      await expectAllShown(page, "after a jump to the end");
      await expect(page.locator("[data-motion]")).toHaveCount(0);
    });

    for (const id of ["gallery", "studio", "visit"]) {
      test(`J20: opened at #${id}, everything on screen is shown`, async ({
        page,
      }) => {
        await gotoHydrated(page, `/#${id}`);
        await settled(page);
        const { blocks, lines } = await page.evaluate(
          ([reveal, path]) => {
            // At least a fifth in view, or as much as fits (brief §7).
            const due = (el: Element) => {
              const { top, bottom, height } = el.getBoundingClientRect();
              const shown = Math.min(bottom, innerHeight) - Math.max(top, 0);
              return shown > Math.min(height * 0.25, innerHeight / 2);
            };
            return {
              blocks: [...document.querySelectorAll(reveal)]
                .filter(due)
                .map((el) => getComputedStyle(el).opacity),
              lines: [...document.querySelectorAll(path)]
                .filter((el) => due(el.closest("svg")!))
                .map((el) => {
                  const cs = getComputedStyle(el);
                  return (
                    cs.strokeDasharray === "none" ||
                    parseFloat(cs.strokeDashoffset) === 0
                  );
                }),
            };
          },
          [REVEAL, ICON_PATH] as const,
        );
        expect(blocks.filter((opacity) => opacity !== "1")).toEqual([]);
        expect(lines.filter((drawn) => !drawn)).toEqual([]);
      });
    }

    test("J20: on the way down nothing in view is left waiting", async ({
      page,
    }) => {
      await gotoHydrated(page);
      const end = await page.evaluate(
        () => document.documentElement.scrollHeight - innerHeight,
      );
      // `revealAll` jumps to the end, which starts everything at once.
      const step = Math.round(viewport.height * 0.4);
      for (let top = 0; top < end + step; top += step) {
        await page.evaluate(
          (y) => window.scrollTo({ top: y, behavior: "instant" }),
          top,
        );
        await nextFrames(page, 3);
        const waiting = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('[data-motion="wait"]')]
            .filter((el) => {
              const { top, bottom, height } = el.getBoundingClientRect();
              const shown = Math.min(bottom, innerHeight) - Math.max(top, 0);
              return shown > Math.min(height * 0.25, innerHeight / 2);
            })
            .map((el) => `${el.closest("section")?.id} ${el.dataset.icon}`),
        );
        expect(waiting, `scrolled to ${top}`).toEqual([]);
      }
      await settled(page);
      await expectAllShown(page, "at the end");
    });

    test("J20: keyboard focus never lands on something hidden", async ({
      page,
    }) => {
      await gotoHydrated(page);
      const seen = await page.evaluate(() => {
        const block = document.querySelector<HTMLElement>(
          "#services li:last-child[data-reveal]",
        )!;
        const before = getComputedStyle(block).opacity;
        // Without the scroll that would reveal it anyway.
        block.querySelector("a")!.focus({ preventScroll: true });
        return { before, focused: getComputedStyle(block).opacity };
      });
      expect(seen).toEqual({ before: "0", focused: "1" });
    });

    test("J20: on paper nothing is missing", async ({ page }) => {
      await gotoHydrated(page);
      await page.emulateMedia({ media: "print" });
      await expectAllShown(page, "print");
    });

    test("J20: with reduced motion everything is there from the start and nothing starts; the setting also counts in the middle of a visit", async ({
      page,
    }) => {
      await gotoHydrated(page);
      expect(
        (await hidden(page)).blocks.some(({ opacity }) => opacity === "0"),
        "with motion the page has blocks that wait",
      ).toBe(true);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expectAllShown(page, "switched on during the visit");

      await page.reload();
      await gotoHydrated(page);
      await expectAllShown(page, "from the start");
      await page.evaluate(watchMotion);
      await revealAll(page);
      expect(
        (await started(page)).filter(({ duration }) => duration > 0),
      ).toEqual([]);
    });
  });

  test.describe(`without JavaScript at ${viewport.width}`, () => {
    test.use({ viewport, javaScriptEnabled: false });

    test("J20: every block and icon is shown", async ({ page }) => {
      await page.goto("/");
      await fontsReady(page);
      await expectAllShown(page, "no JavaScript");
    });
  });
}

/* ------------------------------------------------------------------------ */
/* The colour change in Shade studio (F10.1, DS §3.3)                        */
/* ------------------------------------------------------------------------ */

const pick = (page: Page, id: string) =>
  page.locator(`${SECTION} [data-look-option="${id}"]`).click();

/**
 * Stops the section's running motion at `ms` after its start. With `picked` it
 * picks that shade first: in one go, so a slow machine cannot let the motion
 * end in between.
 */
const seek = (page: Page, ms: number, picked?: string) =>
  page.evaluate(
    async ([selector, time, id]) => {
      const section = document.querySelector(selector)!;
      if (id) {
        section
          .querySelector<HTMLElement>(`[data-look-option="${id}"]`)!
          .click();
        // React renders right after the click; nothing has painted yet.
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      const list = section.getAnimations({ subtree: true });
      for (const animation of list) {
        animation.pause();
        animation.currentTime = time;
      }
      return list.length;
    },
    [SECTION, ms, picked] as const,
  );

for (const viewport of VIEWPORTS) {
  test.describe(`the colour change at ${viewport.width}`, () => {
    test.use({ viewport, deviceScaleFactor: 3 });

    const open = async (page: Page, finish: FinishId) => {
      await gotoHydrated(page);
      await pick(page, "cherry");
      await pick(page, finish);
      await page
        .locator(`${SECTION} [data-hand]`)
        .evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
      await settled(page);
    };
    /** A pick that does not scroll the hand away. */
    const pickInPlace = (page: Page, ids: readonly string[]) =>
      page.evaluate(
        ([selector, list]) => {
          for (const id of list) {
            document
              .querySelector<HTMLElement>(
                `${selector} [data-look-option="${id}"]`,
              )!
              .click();
          }
        },
        [SECTION, ids] as const,
      );

    for (const { id: finish } of finishes) {
      test(`F10.1, F10.3, DS §3.3: ${finish}: the colour takes 400 ms, the brush 500 ms, together and within the limit`, async ({
        page,
      }) => {
        await open(page, finish);
        const list = await page.evaluate(
          async ([selector]) => {
            const section = document.querySelector(selector)!;
            section
              .querySelector<HTMLElement>('[data-look-option="neon-pink"]')!
              .click();
            // React renders right after the click; nothing has painted yet.
            await new Promise((resolve) => requestAnimationFrame(resolve));
            return section
              .querySelector("[data-hand]")!
              .getAnimations({ subtree: true })
              .map((animation) => {
                const { delay, duration, endTime } =
                  animation.effect!.getComputedTiming();
                const target = (animation.effect as KeyframeEffect).target!;
                return {
                  brush: target.matches("[data-brush]"),
                  delay,
                  duration: Number(duration),
                  end: Number(endTime),
                };
              });
          },
          [SECTION] as const,
        );
        const brush = list.filter((a) => a.brush);
        expect(brush).toEqual([
          { brush: true, delay: 0, duration: BRUSH_MS, end: BRUSH_MS },
        ]);
        const coats = list.filter((a) => !a.brush);
        expect(coats.length, "the coat's stops").toBeGreaterThan(0);
        for (const coat of coats) {
          expect(coat).toMatchObject({ delay: 0, duration: COLOUR_MS });
        }
        expect(Math.max(...list.map(({ end }) => end))).toBeLessThanOrEqual(
          PAINT_LIMIT_MS,
        );
      });
    }

    test("DS §3.3: the brush runs from the cuticle to the tip, and at 500 ms the nail has the new colour", async ({
      page,
    }) => {
      await open(page, "gloss");
      const [cherry, pink] = ["cherry", "neon-pink"].map((id) =>
        rgb(shades.find((shade) => shade.id === id)!.hex),
      );
      for (const colour of (await paintedAt(page, [BASE, TIP])).flat()) {
        expect(distance(colour, cherry), "before").toBeLessThanOrEqual(
          COLOUR_TOLERANCE,
        );
      }
      expect(await seek(page, 180, "neon-pink")).toBeGreaterThan(0);
      const [cuticle, tip] = await paintedAt(page, [BASE, TIP]);
      for (const [i, colour] of cuticle.entries()) {
        expect(
          distance(colour, pink),
          `at 180 ms the cuticle is painted, nail ${i + 1}`,
        ).toBeLessThanOrEqual(COLOUR_TOLERANCE);
        expect(
          distance(tip[i], pink),
          `at 180 ms the tip is not, nail ${i + 1}`,
        ).toBeGreaterThan(COLOUR_TOLERANCE * 2);
      }
      await seek(page, PAINT_LIMIT_MS);
      for (const colour of (await paintedAt(page, [BASE, TIP])).flat()) {
        expect(distance(colour, pink), "at 500 ms").toBeLessThanOrEqual(
          COLOUR_TOLERANCE,
        );
      }
    });

    test("F10.1: quick picks end in the last colour, and each one starts the brush again", async ({
      page,
    }) => {
      await open(page, "gloss");
      const names: string[] = [];
      for (const id of ["neon-pink", "midnight-black", "neon-pink"]) {
        await pickInPlace(page, [id]);
        await nextFrames(page, 3);
        names.push(
          await page.evaluate(
            () =>
              getComputedStyle(document.querySelector("[data-brush]")!)
                .animationName,
          ),
        );
      }
      expect(names[0]).not.toBe(names[1]);
      expect(names[2]).toBe(names[0]);
      // Three in one task: one change, to the last.
      await pickInPlace(page, ["cherry", "neon-pink", "midnight-black"]);
      await settled(page);
      const black = rgb(shades.find((s) => s.id === "midnight-black")!.hex);
      for (const colour of (await paintedAt(page, [BASE, TIP])).flat()) {
        expect(distance(colour, black)).toBeLessThanOrEqual(COLOUR_TOLERANCE);
      }
    });

    test("F10.8: a look from the URL is there at once, with no brush", async ({
      page,
    }) => {
      const other = shades.find((shade) => shade.id !== defaultLook.shade)!;
      await page.addInitScript(watchMotion);
      await gotoHydrated(
        page,
        `/?shade=${other.id}&finish=chrome#shade-studio`,
      );
      await nextFrames(page, 5);
      await expect(page.locator(`${SECTION} [data-turn="0"]`)).toHaveCount(1);
      const names = (await started(page)).map(({ name }) => name);
      expect(names.filter((name) => /^brush|stop-color/.test(name))).toEqual(
        [],
      );
    });
  });
}

/* ------------------------------------------------------------------------ */
/* Micro-motions (brief §7.1)                                                */
/* ------------------------------------------------------------------------ */

/**
 * `hold`: the part moves away and stays there while the pointer is on
 * `trigger`. `play`: it moves once and is back where it was.
 */
const MICRO = [
  [
    "Services: the lash blinks",
    '#services a[data-prices-tab="lashes"]',
    '[data-part="eyelid"]',
    "play",
  ],
  [
    "Services: the bottle tilts",
    '#services a[data-prices-tab="nails"]',
    '[data-part="bottle"]',
    "hold",
  ],
  [
    "Services: the bottle drips",
    '#services a[data-prices-tab="nails"]',
    '[data-part="drip"]',
    "hold",
  ],
  [
    "Services: the foot flexes",
    '#services a[data-prices-tab="feet"]',
    '[data-part="toes"]',
    "hold",
  ],
  [
    "Services: the strip pulls",
    '#services a[data-prices-tab="waxing"]',
    '[data-part="strip"]',
    "hold",
  ],
  [
    "Services: the arrow slides",
    '#services a[data-prices-tab="nails"]',
    '[data-part="arrow"]',
    "hold",
  ],
  [
    "Hero: the arrow slides",
    "[data-hero-see-prices]",
    '[data-part="arrow"]',
    "hold",
  ],
  [
    "Hero: the phone rocks",
    '[data-hero] a[href^="tel:"]',
    '[data-part="handset"]',
    "play",
  ],
  [
    "Offers: the lid lifts",
    "[data-offers-call]",
    '[data-offers-note] [data-part="lid"]',
    "hold",
  ],
  [
    "Shade studio: the swatch lifts",
    '[data-look-option="cherry"]',
    "[data-swatch]",
    "hold",
  ],
  [
    "Reviews: the heart beats",
    "#reviews figure[data-micro]",
    '[data-part="heart"]',
    "play",
  ],
  [
    "Visit: the clock's hand moves",
    '#visit [data-micro]:has([data-part="minute"])',
    '[data-part="minute"]',
    "hold",
  ],
  [
    "Visit: the pin hops",
    '#visit [data-micro]:has([data-part="pin"])',
    '[data-part="pin"]',
    "play",
  ],
] as const;

/** Where the part is, in all the ways this page moves things. */
const pose = (page: Page, id: string) =>
  page.locator(`[data-shot="${id}"]`).evaluate((el) => {
    const { transform, translate, opacity } = getComputedStyle(el);
    // The identity written as a matrix is no move.
    const none = /^(none|matrix\(1, 0, 0, 1, 0, 0\)|0px)$/;
    return {
      moved: !none.test(transform) || !none.test(translate),
      opacity,
    };
  });

test.describe("micro-motions", () => {
  test.use({ viewport: DESKTOP });

  for (const reduced of [false, true]) {
    test(
      reduced
        ? "brief §7.1: with reduced motion no part moves on hover"
        : "brief §7.1: each graphic answers the pointer with its one motion, 400 ms at most",
      async ({ page }) => {
        if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
        await gotoHydrated(page);
        await revealAll(page);
        for (const [name, trigger, part, kind] of MICRO) {
          const target = page
            .locator(trigger)
            .filter({ visible: true })
            .first();
          await target.scrollIntoViewIfNeeded();
          // The part inside the trigger, or named from the page.
          await target.evaluate(
            (el, [selector, shot]) => {
              const found =
                el.querySelector<HTMLElement>(selector) ??
                document.querySelector<HTMLElement>(selector);
              if (!found) throw new Error(`no ${selector}`);
              found.dataset.shot = shot;
            },
            [part, name] as const,
          );
          await page.mouse.move(2, 450);
          await settled(page);
          const rest = await pose(page, name);
          await page.evaluate(watchMotion);
          await target.hover();
          await settled(page);
          const hovered = await pose(page, name);
          const moves = (await started(page)).filter(({ id }) => id === name);
          if (reduced) {
            expect(hovered, name).toEqual(rest);
            expect(
              moves.filter(({ duration }) => duration > 0),
              name,
            ).toEqual([]);
            continue;
          }
          expect(moves.length, name).toBeGreaterThan(0);
          for (const { duration } of moves) {
            expect(duration, name).toBeGreaterThan(0);
            expect(duration, name).toBeLessThanOrEqual(400);
          }
          if (kind === "hold") expect(hovered, name).not.toEqual(rest);
          else expect(hovered, name).toEqual(rest);
        }
      },
    );
  }

  test("brief §7.1: keyboard focus starts the same motions as the pointer", async ({
    page,
  }) => {
    await gotoHydrated(page);
    await revealAll(page);
    // The pointer rests on nothing; the key press makes focus visible.
    await page.mouse.move(2, 450);
    await page.keyboard.press("Tab");
    const links = MICRO.filter(([, trigger]) =>
      /^(#services a|\[data-hero|\[data-offers-call)/.test(trigger),
    );
    expect(links).toHaveLength(9);
    for (const [name, trigger, part, kind] of links) {
      const target = page.locator(trigger).filter({ visible: true }).first();
      await target.evaluate(
        (el, [selector, shot]) => {
          (document.activeElement as HTMLElement).blur();
          const found =
            el.querySelector<HTMLElement>(selector) ??
            document.querySelector<HTMLElement>(selector)!;
          found.dataset.shot = shot;
        },
        [part, name] as const,
      );
      await settled(page);
      const rest = await pose(page, name);
      await page.evaluate(watchMotion);
      await target.focus();
      expect(await target.evaluate((el) => el.matches(":focus-visible"))).toBe(
        true,
      );
      await settled(page);
      const focused = await pose(page, name);
      const moves = (await started(page)).filter(({ id }) => id === name);
      expect(moves.length, name).toBeGreaterThan(0);
      if (kind === "hold") expect(focused, name).not.toEqual(rest);
      else expect(focused, name).toEqual(rest);
    }
  });

  test("DS §7.13: the FAQ plus turns into a cross and back", async ({
    page,
  }) => {
    await gotoHydrated(page);
    const item = page.locator("#faq details").last();
    const plus = item.locator("[data-faq-plus]");
    const angle = () => plus.evaluate((el) => getComputedStyle(el).rotate);
    await item.scrollIntoViewIfNeeded();
    expect(await item.getAttribute("open")).toBeNull();
    const rest = await angle();
    await item.locator("summary").click();
    await settled(page);
    expect(await angle()).toBe("45deg");
    await item.locator("summary").click();
    await settled(page);
    expect(await angle()).toBe(rest);
  });

  test("brief §7.1: a new tab's panel fades in; the one open on load does not", async ({
    page,
  }) => {
    await page.addInitScript(watchMotion);
    await gotoHydrated(page, "/#prices");
    await settled(page);
    await page.evaluate(() =>
      document
        .querySelectorAll<HTMLElement>("[data-tab-panel]")
        .forEach((el, i) => (el.dataset.shot = `panel ${i}`)),
    );
    const panels = (list: Started[]) =>
      list.filter(({ id, name }) => /^panel/.test(id) && name === "opacity");
    await started(page);
    await page.locator('#prices [role="tab"]').nth(1).click();
    await settled(page);
    expect(panels(await started(page))).toEqual([
      { id: "panel 1", name: "opacity", delay: 0, duration: 200 },
    ]);
  });

  test("S14: a new bundle result rises in; the live region and its lines are never replaced by the motion", async ({
    page,
  }) => {
    await gotoHydrated(page);
    const toggles = page.locator("#offers [data-bundle-toggle]");
    await toggles.first().scrollIntoViewIfNeeded();
    await settled(page);
    await toggles.nth(0).click();
    await toggles.nth(1).click();
    await settled(page);
    await page.evaluate(() => {
      const region = document.querySelector("[data-bundle-result]")!;
      Object.assign(window, { __region: region, __added: 0 });
      new MutationObserver((records) => {
        const w = window as unknown as { __added: number };
        for (const { addedNodes } of records) {
          for (const node of addedNodes)
            if (node instanceof Element) w.__added += 1;
        }
      }).observe(region, { childList: true, subtree: true });
    });
    await page.evaluate(watchMotion);
    // From two services to three: the same lines with new words.
    await toggles.nth(2).click();
    await settled(page);
    const names = (await started(page)).map(({ name }) => name);
    expect(names.some((name) => /^rise-[12]$/.test(name))).toBe(true);
    expect(
      await page.evaluate(() => {
        const w = window as unknown as { __region: Element; __added: number };
        return {
          same: w.__region === document.querySelector("[data-bundle-result]"),
          added: w.__added,
        };
      }),
    ).toEqual({ same: true, added: 0 });
  });

  test("J20: reduced motion switched on and off starts nothing again that a press once started", async ({
    page,
  }) => {
    await gotoHydrated(page);
    await revealAll(page);
    const toggles = page.locator("#offers [data-bundle-toggle]");
    const press = async (shade: string, services: readonly number[]) => {
      await pick(page, shade);
      for (const n of services) await toggles.nth(n).click();
      await page.mouse.move(0, 0);
      await settled(page);
    };
    // The brush, the ticks and the result: once with motion, once without.
    await press("neon-pink", [0, 1]);
    await page.evaluate(watchMotion);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await nextFrames(page, 5);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await nextFrames(page, 5);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await press("cherry", [2]);
    // Nobody changes the setting while a press would still be moving.
    await page.evaluate(async (ms) => {
      const now = () => Number(document.timeline.currentTime);
      for (const end = now() + ms; now() <= end;)
        await new Promise((resolve) => requestAnimationFrame(resolve));
    }, REVEAL_MS);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await nextFrames(page, 5);
    expect(
      (await started(page)).filter(
        ({ name, duration }) => /^(brush|draw|rise)/.test(name) && duration > 0,
      ),
    ).toEqual([]);
    // The check can see them: the next press starts all three.
    await press("neon-pink", [0, 0]);
    const names = (await started(page)).map(({ name }) => name);
    for (const name of ["brush", "draw", "rise"]) {
      expect(
        names.some((n) => n.startsWith(name)),
        name,
      ).toBe(true);
    }
  });

  test("DS §7.18: the lightbox fades in and one photo fades into the next, over 200 ms", async ({
    page,
  }) => {
    await gotoHydrated(page);
    const plate = page.locator("#gallery a[data-lightbox-open]").first();
    await plate.scrollIntoViewIfNeeded();
    await settled(page);
    await page.evaluate(watchMotion);
    await plate.click();
    await settled(page);
    const fades = (list: Started[]) =>
      list.filter(({ name }) => name === "appear");
    const opened = fades(await started(page));
    expect(opened.length).toBeGreaterThan(0);
    await page.keyboard.press("ArrowRight");
    await settled(page);
    const next = fades(await started(page));
    expect(next).toHaveLength(1);
    for (const { duration } of [...opened, ...next]) expect(duration).toBe(200);
    await expect(page.locator("[data-lightbox-slide]:visible")).toHaveCount(1);
  });

  test("DS §7.18: between photos of a different shape the last one fades out in its own size and place", async ({
    page,
  }) => {
    await gotoHydrated(page);
    await page.locator("#gallery a[data-lightbox-open]").first().click();
    await settled(page);
    const slides = () =>
      page.evaluate(() =>
        [...document.querySelectorAll("[data-lightbox-slide]")]
          .filter((el) => getComputedStyle(el).display !== "none")
          .map((el) => {
            const { x, y, width, height } = el.getBoundingClientRect();
            return [x, y, width, height].map(Math.round);
          }),
      );
    const [portrait] = await slides();
    expect(portrait[3], "a 4:5 photo first").toBeGreaterThan(portrait[2]);
    // Both photos, held half-way through the fade.
    await page.evaluate(async () => {
      document
        .querySelector<HTMLElement>("dialog [data-lightbox-next]")!
        .click();
      await new Promise((resolve) => requestAnimationFrame(resolve));
      for (const animation of document.getAnimations()) animation.pause();
    });
    const [last, next] = await slides();
    expect(last).toEqual(portrait);
    expect(next[2], "then a 3:2 photo").toBeGreaterThan(next[3]);
    // Nothing between the photo and the dialog cuts it to the new shape.
    await expect(page.locator("[data-lightbox-image]")).toHaveCSS(
      "overflow",
      "visible",
    );
  });

  test("brief §7.1: the 404's bottle drips once, and not at all with reduced motion", async ({
    page,
  }) => {
    await page.addInitScript(watchMotion);
    await gotoNotFound(page);
    await expect
      .poll(async () => (await started(page)).map(({ name }) => name))
      .toContain("drip");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await gotoNotFound(page);
    await nextFrames(page, 10);
    expect(
      (await started(page)).filter(({ duration }) => duration > 0),
    ).toEqual([]);
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: MOBILE, isMobile: true, hasTouch: true });

  test("brief §7.1: the bottom bar's phone rocks on a tap", async ({
    page,
  }) => {
    await gotoHydrated(page);
    await page.evaluate(() => {
      // The tap must not leave for the dialler.
      document.addEventListener("click", (event) => event.preventDefault());
    });
    await page.evaluate(watchMotion);
    await page.locator('[data-bottombar] a[href^="tel:"]').tap();
    await settled(page);
    expect((await started(page)).map(({ name }) => name)).toContain("rock");
  });
});
