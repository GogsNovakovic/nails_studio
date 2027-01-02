import { expect, test, type Locator, type Page } from "@playwright/test";

import { NAIL_SHAPES } from "@/components/icons/nail-shapes";
import { copy } from "@/content/copy";
import {
  defaultLook,
  defaultTone,
  finishes,
  nailLight,
  shades,
  shapes,
  tones,
  type FinishId,
  type Look,
  type ShadeId,
  type ShapeId,
  type ToneId,
} from "@/content/shades";
import { telHref } from "@/lib/links";
import { lookLabels } from "@/lib/look";

import {
  DESKTOP,
  LANDING_OFFSET_PX,
  LANDING_TOLERANCE_PX,
  MOBILE,
  VIEWPORTS,
  fontsReady,
  gotoHydrated,
  nextFrames,
  settled,
  tokenColour,
  waitForHydration,
} from "./helpers";
import {
  BASE,
  COLOUR_TOLERANCE,
  FINGERS,
  SECTION,
  TIP,
  distance,
  metallic,
  mix,
  nailPoints,
  paintedAt,
  rgb,
  shaded,
  stopAt,
  type NailBoxes,
  type Point,
  type Rgb,
} from "./nails";

/**
 * Shade studio in the browser (T2.6, T2.6c): F10.1 and F10.3 for the hand,
 * F10.2, F10.4, F10.7, F10.8, F10.9, F10.11; PRD §10, 24 Dec, J3 to J11, 30 Dec,
 * J24; DS §3.3, §7.8 to §7.10a; brief §4.7. The static markup (groups, names, ids, the empty live
 * region, no shade data in JS) is covered by `tests/built-html.test.ts`; this
 * file checks what only a running page shows: the look after a pick, a load
 * or Back, the painted nails, the URL and history, focus and geometry.
 *
 * Labels, ids and colours come from `content/`, never typed. Nail colours are
 * read from single points inside the nails, far from any edge or text, so the
 * result does not depend on the platform's fonts.
 */

const KEYS = ["shade", "shape", "finish"] as const;
type Key = (typeof KEYS)[number];

const IDS: Record<Key, readonly string[]> = {
  shade: shades.map((s) => s.id),
  shape: shapes.map((s) => s.id),
  finish: finishes.map((f) => f.id),
};
const WIDTHS = [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
  { width: 768, height: 1024 },
  { width: 375, height: 667 },
  { width: 320, height: 568 },
] as const;

/** WCAG 2.5.5 and DS §7.8 to §7.10 (J11): every target is at least this. */
const MIN_TARGET_PX = 44;
/** Sub-pixel layout: positions that must not move, and edges. */
const LAYOUT_EPSILON_PX = 0.5;
/** Sizes and gaps from DS and the brief: 1 px either way. */
const SIZE_TOLERANCE_PX = 1;
/** F10.1. */
const PAINT_LIMIT_MS = 500;
/**
 * Per channel, at a gradient's stop (chrome) and in the cat-eye band's solid
 * core, 1.7 px on the phone. The colours told apart are 100 or more away.
 */
const GRADIENT_TOLERANCE = 20;

/** Ten looks that use every shade, shape and finish at least once. */
const TEN_LOOKS: readonly Look[] = shades.map((shade, i) => ({
  shade: shade.id,
  shape: shapes[i % shapes.length].id,
  finish: finishes[i % finishes.length].id,
}));

const options = (page: Page) => page.locator(`${SECTION} [data-look-option]`);
const option = (page: Page, key: Key, id: string): Locator =>
  page.locator(
    `${SECTION} [data-look-group="${key}"] [data-look-option="${id}"]`,
  );
const query = (look: Look) =>
  `?${KEYS.map((key) => `${key}=${look[key]}`).join("&")}`;

type Studio = {
  /** Ids of the pressed buttons, per group: exactly one each. */
  pressed: Record<Key, string[]>;
  /** aria-pressed values other than "true" and "false". */
  badPressed: number;
  /** The visible line as a screen reader gets it. */
  summary: string;
  live: string;
  liveRegions: number;
  hand: { shape?: string; finish?: string; colour: string };
  search: string;
  hash: string;
  history: number;
  scrollY: number;
};

function readStudio(): Studio {
  const section = document.getElementById("shade-studio")!;
  const pressed = (key: string) =>
    [
      ...section.querySelectorAll<HTMLElement>(
        `[data-look-group="${key}"] [aria-pressed="true"]`,
      ),
    ].map((el) => el.dataset.lookOption!);
  const summary = section
    .querySelector("[data-look-summary]")!
    .cloneNode(true) as HTMLElement;
  for (const el of summary.querySelectorAll('[aria-hidden="true"]')) {
    el.remove();
  }
  const regions = section.querySelectorAll("[aria-live]");
  const wrapper = section.querySelector<HTMLElement>("[data-finish]")!;
  return {
    pressed: {
      shade: pressed("shade"),
      shape: pressed("shape"),
      finish: pressed("finish"),
    },
    badPressed: [...section.querySelectorAll("[data-look-option]")].filter(
      (el) => !/^(true|false)$/.test(el.getAttribute("aria-pressed") ?? ""),
    ).length,
    summary: summary.textContent!.replace(/\s+/g, " ").trim(),
    live: regions[0].textContent!,
    liveRegions: regions.length,
    hand: {
      shape: wrapper.dataset.shape,
      finish: wrapper.dataset.finish,
      colour: getComputedStyle(wrapper)
        .getPropertyValue("--nail-color")
        .trim()
        .toUpperCase(),
    },
    search: location.search,
    hash: location.hash,
    history: history.length,
    scrollY: window.scrollY,
  };
}

/** What a screen reader hears for `look`, built from content. */
function announced(look: Look): string {
  const labels = lookLabels(look);
  return KEYS.map((key) => labels[key]).join(", ");
}

/**
 * Every part of the section shows `look`: one pressed button per group, the
 * hand's attributes and colour, the visible line and, when `live` is given,
 * what the live region holds.
 */
async function expectLook(
  page: Page,
  look: Look,
  live: "announced" | "empty",
  message = JSON.stringify(look),
): Promise<Studio> {
  const want = {
    pressed: {
      shade: [look.shade],
      shape: [look.shape],
      finish: [look.finish],
    },
    badPressed: 0,
    summary: announced(look),
    live: live === "announced" ? announced(look) : "",
    liveRegions: 1,
    hand: {
      shape: look.shape,
      finish: look.finish,
      colour: shades.find((s) => s.id === look.shade)!.hex,
    },
  };
  await expect
    .poll(
      async () => {
        const { pressed, badPressed, summary, live, liveRegions, hand } =
          await page.evaluate(readStudio);
        return { pressed, badPressed, summary, live, liveRegions, hand };
      },
      { message },
    )
    .toEqual(want);
  return page.evaluate(readStudio);
}

/** Collects uncaught errors and console errors (hydration mismatches too). */
function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

/** Clicks several options in one task, before React can render in between. */
async function pickTogether(
  page: Page,
  picks: readonly (readonly [Key, string])[],
): Promise<void> {
  await page.evaluate((list) => {
    for (const [key, id] of list) {
      document
        .querySelector<HTMLElement>(
          `[data-look-group="${key}"] [data-look-option="${id}"]`,
        )!
        .click();
    }
  }, picks);
}

for (const viewport of VIEWPORTS) {
  test.describe(`Shade studio at ${viewport.width} × ${viewport.height}`, () => {
    test.use({ viewport });

    test("F10.1 to F10.4: every option of each picker changes its own value and keeps the other two", async ({
      page,
    }) => {
      const errors = watchErrors(page);
      await gotoHydrated(page);
      await expectLook(page, defaultLook, "empty", "default look");
      // Start away from the defaults, so a value that resets is seen.
      let look: Look = { shade: "cherry", shape: "square", finish: "chrome" };
      for (const key of KEYS) await option(page, key, look[key]).click();
      await expectLook(page, look, "announced");
      for (const key of KEYS) {
        for (const id of [...IDS[key], look[key]]) {
          await option(page, key, id).click();
          look = { ...look, [key]: id } as Look;
          await expectLook(page, look, "announced", `${key} ${id}`);
        }
      }
      expect(errors).toEqual([]);
    });

    test("F10.4: picking the selected option again keeps it pressed", async ({
      page,
    }) => {
      await gotoHydrated(page);
      for (const key of KEYS) {
        await option(page, key, defaultLook[key]).click();
        await expectLook(page, defaultLook, "announced", key);
      }
    });

    test("F10.4: Tab visits the ten shades, three shapes, four finishes, then the Call, each ringed; Space and Enter pick and focus stays", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await option(page, "shade", IDS.shade[0]).focus();
      const focused = () =>
        page.evaluate(() => {
          const el = document.activeElement as HTMLElement;
          const cs = getComputedStyle(el);
          return {
            stop:
              el.dataset.lookOption ??
              ("lookCall" in el.dataset ? "call" : el.tagName),
            ringed:
              el.matches(":focus-visible") &&
              cs.outlineStyle !== "none" &&
              parseFloat(cs.outlineWidth) >= 2,
          };
        });
      let look: Look = defaultLook;
      let press = 0;
      for (const key of KEYS) {
        for (const id of IDS[key]) {
          if (press > 0) await page.keyboard.press("Tab");
          else {
            // From script focus to keyboard focus: leave and come back.
            await page.keyboard.press("Tab");
            await page.keyboard.press("Shift+Tab");
          }
          expect(await focused(), `${key} ${id}`).toEqual({
            stop: id,
            ringed: true,
          });
          await page.keyboard.press(press % 2 === 0 ? "Space" : "Enter");
          press += 1;
          look = { ...look, [key]: id } as Look;
          await expectLook(page, look, "announced", `${key} ${id} by key`);
          expect((await focused()).stop, "focus stays").toBe(id);
        }
      }
      await page.keyboard.press("Tab");
      expect(await focused()).toEqual({ stop: "call", ringed: true });
    });

    test("F10.7, J5: a pick writes the three params and the hash with one replaceState: other params kept, no history entry, no scroll, no request", async ({
      page,
    }) => {
      await countHistoryCalls(page);
      const foreign = "utm_source=insta&tag=a&tag=b&q=nails%20%26%20lashes";
      await gotoHydrated(page, `/?${foreign}`);
      // Each option is on screen before it is clicked, so any scroll is ours.
      const requests: string[] = [];
      page.on("request", (request) => {
        if (request.isNavigationRequest()) requests.push(request.url());
      });
      let look: Look = defaultLook;
      for (const [key, id] of [
        ["shade", "teal-cat-eye"],
        ["shape", "coffin"],
        ["finish", "cat-eye"],
      ] as const) {
        await option(page, key, id).scrollIntoViewIfNeeded();
        await nextFrames(page);
        const before = await page.evaluate(readStudio);
        const calls = await historyCalls(page);
        await option(page, key, id).click();
        look = { ...look, [key]: id } as Look;
        const after = await expectLook(page, look, "announced");
        await nextFrames(page);
        expect(await historyCalls(page), "native calls").toEqual({
          replace: calls.replace + 1,
          push: calls.push,
        });
        expect(after.history).toBe(before.history);
        expect(
          Math.abs(after.scrollY - before.scrollY),
          "no scroll",
        ).toBeLessThanOrEqual(LAYOUT_EPSILON_PX);
        expect(after.hash).toBe(SECTION);
        expect([...new URLSearchParams(after.search)]).toEqual([
          ...new URLSearchParams(foreign),
          ...KEYS.map((k) => [k, look[k]]),
        ]);
      }
      // The same pick again has nothing to write.
      const calls = await historyCalls(page);
      await option(page, "finish", "cat-eye").click();
      await nextFrames(page);
      expect(await historyCalls(page)).toEqual(calls);
      expect(requests).toEqual([]);
    });

    test("F10.7, F10.8: Back and Forward restore the look of each entry; a hash-only change keeps it", async ({
      page,
    }) => {
      const errors = watchErrors(page);
      await gotoHydrated(page);
      const first: Look = { ...defaultLook, shade: "cherry" };
      const second: Look = { ...first, shape: "square", finish: "french" };
      await option(page, "shade", first.shade).click();
      const start = await expectLook(page, first, "announced");

      await page.locator('a[href="#prices"]:visible').first().click();
      await expect(page).toHaveURL(/#prices$/);
      const moved = await expectLook(page, first, "announced", "nav link");
      expect(moved.search, "the nav link keeps the look").toBe(start.search);
      expect(moved.history).toBe(start.history + 1);

      await option(page, "shape", second.shape).click();
      await option(page, "finish", second.finish).click();
      const picked = await expectLook(page, second, "announced");
      expect(picked.hash).toBe(SECTION);
      expect(picked.history).toBe(start.history + 1);

      await page.goBack();
      const back = await expectLook(page, first, "announced", "Back");
      expect(back.search + back.hash).toBe(query(first) + SECTION);
      await page.goForward();
      const forward = await expectLook(page, second, "announced", "Forward");
      expect(forward.search + forward.hash).toBe(query(second) + SECTION);

      await page.evaluate(() => {
        location.hash = "offers";
      });
      await nextFrames(page);
      const hashed = await expectLook(page, second, "announced", "hash only");
      expect(hashed.hash).toBe("#offers");

      // And a pick after all that still builds on the look on screen.
      await option(page, "shade", "sky-french").click();
      const last = await expectLook(
        page,
        { ...second, shade: "sky-french" },
        "announced",
      );
      expect(last.hash).toBe(SECTION);
      expect(errors).toEqual([]);
    });

    test("F10.7, F10.8: a reload after a pick shows the same look, URL and an empty live region", async ({
      page,
    }) => {
      const look: Look = {
        shade: "peach-ombre",
        shape: "coffin",
        finish: "chrome",
      };
      await gotoHydrated(page, "/?ref=x");
      await pickTogether(
        page,
        KEYS.map((key) => [key, look[key]] as const),
      );
      const before = await expectLook(page, look, "announced");
      await page.reload();
      await waitForHydration(page);
      const after = await expectLook(page, look, "empty", "after reload");
      expect(after.search + after.hash).toBe(before.search + before.hash);
      expect(after.history).toBe(before.history);
    });

    test("F10.8: a shared link opens on the section, header + 16 px, with its look and nothing announced", async ({
      page,
    }) => {
      const look = TEN_LOOKS[4];
      await gotoHydrated(page, `/${query(look)}${SECTION}`);
      await expectLook(page, look, "empty");
      const { top, want } = await page.evaluate(
        ([selector, offset]) => ({
          top: document.querySelector(String(selector))!.getBoundingClientRect()
            .top,
          want:
            document.querySelector("header")!.getBoundingClientRect().height +
            Number(offset),
        }),
        [SECTION, LANDING_OFFSET_PX] as const,
      );
      expect(Math.abs(top - want)).toBeLessThanOrEqual(LANDING_TOLERANCE_PX);
    });

    test("F10.9: 'Call to book this look' is a visible tel: link under the summary, with the note under it", async ({
      page,
    }) => {
      await gotoHydrated(page);
      const call = page
        .locator(SECTION)
        .getByRole("link", { name: copy.shadeStudio.call, exact: true });
      await expect(call).toHaveCount(1);
      await expect(call).toBeVisible();
      await expect(call).toHaveAttribute("href", telHref());
      await call.scrollIntoViewIfNeeded();
      const box = (await call.boundingBox())!;
      const summary = (await page
        .locator(`${SECTION} [data-look-summary]`)
        .boundingBox())!;
      const note = (await page
        .locator(SECTION)
        .getByText(copy.shadeStudio.note, { exact: true })
        .boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(summary.y + summary.height);
      expect(note.y).toBeGreaterThanOrEqual(box.y + box.height);
      // Nothing covers it: the Call is what a tap at its centre hits.
      expect(
        await call.evaluate((el) => {
          el.scrollIntoView({ block: "center" });
          const r = el.getBoundingClientRect();
          const hit = document.elementFromPoint(
            r.left + r.width / 2,
            r.top + r.height / 2,
          );
          return el.contains(hit);
        }),
      ).toBe(true);
    });
  });
}

test.describe("F10.8: looks from the URL", () => {
  test.use({ viewport: DESKTOP });

  test("ten valid links restore their look, with no hydration error", async ({
    page,
  }) => {
    const errors = watchErrors(page);
    for (const look of TEN_LOOKS) {
      const path = `/${query(look)}`;
      await gotoHydrated(page, path);
      const state = await expectLook(page, look, "empty");
      expect(state.search + state.hash, "the URL is left alone").toBe(
        query(look),
      );
    }
    expect(errors).toEqual([]);
  });

  const { shade, shape, finish } = defaultLook;
  const CASES: readonly (readonly [string, string, Look])[] = [
    ["one param", "?finish=french", { shade, shape, finish: "french" }],
    [
      "an unknown shade falls back alone",
      "?shade=nope&shape=coffin&finish=chrome",
      { shade, shape: "coffin", finish: "chrome" },
    ],
    [
      "wrong case and an empty value",
      "?shade=Cherry&shape=square&finish=",
      { shade, shape: "square", finish },
    ],
    [
      "names from Object.prototype",
      "?shade=__proto__&shape=constructor&finish=toString",
      defaultLook,
    ],
    [
      "percent-encoded ids",
      "?shade=%74eal%2Dcat-eye&shape=c%6Fffin&finish=cat%2Deye",
      { shade: "teal-cat-eye", shape: "coffin", finish: "cat-eye" },
    ],
    [
      "a repeated param uses its first value",
      "?shade=cherry&shade=neon-pink",
      { shade: "cherry", shape, finish },
    ],
    [
      "a repeated param with an invalid first value",
      "?shade=nope&shade=cherry",
      defaultLook,
    ],
    [
      "a broken escape and markup",
      "?shade=%E0%A4%A&shape=%3Cb%3E&finish=chrome",
      { shade, shape, finish: "chrome" },
    ],
  ];
  for (const [name, search, look] of CASES) {
    test(`${name}: ${search}`, async ({ page }) => {
      const errors = watchErrors(page);
      await gotoHydrated(page, `/${search}`);
      await expectLook(page, look, "empty");
      expect(errors, "silently").toEqual([]);
      // The first pick replaces the bad or repeated values: three clean params.
      const next: Look = { ...look, shade: "lilac-french" };
      await option(page, "shade", next.shade).click();
      const state = await expectLook(page, next, "announced");
      const params = new URLSearchParams(state.search);
      expect([...params.keys()].sort()).toEqual([...KEYS].sort());
      for (const key of KEYS) expect(params.getAll(key)).toEqual([next[key]]);
    });
  }
});

test.describe("F10.4, J4: the live region", () => {
  test.use({ viewport: MOBILE });

  for (const [name, path] of [
    ["a plain load", "/"],
    ["a shared link", `/${query(TEN_LOOKS[3])}${SECTION}`],
  ] as const) {
    test(`${name}: it never holds text before the first pick, then says each new look once`, async ({
      page,
    }) => {
      // Record every text the region holds, from before hydration on.
      let release!: () => void;
      const gate = new Promise<void>((resolve) => (release = resolve));
      await page.route(/\/_next\/static\/.*\.js(\?.*)?$/, async (route) => {
        await gate;
        await route.continue();
      });
      await page.goto(path, { waitUntil: "domcontentloaded" });
      const before = await page.evaluate((selector) => {
        const region = document.querySelector(`${selector} [aria-live]`)!;
        const w = window as unknown as { __said: string[]; __region: Element };
        w.__said = [];
        w.__region = region;
        new MutationObserver(() => {
          w.__said.push(region.textContent!);
        }).observe(region, {
          subtree: true,
          childList: true,
          characterData: true,
        });
        return region.textContent;
      }, SECTION);
      expect(before).toBe("");
      release();
      await waitForHydration(page);
      await fontsReady(page);
      await nextFrames(page);
      const said = () =>
        page.evaluate((selector) => {
          const w = window as unknown as {
            __said: string[];
            __region: Element;
          };
          return {
            said: w.__said,
            same:
              document.querySelector(`${selector} [aria-live]`) === w.__region,
          };
        }, SECTION);
      expect(await said()).toEqual({ said: [], same: true });

      const look = path === "/" ? defaultLook : TEN_LOOKS[3];
      const first: Look = { ...look, shade: "sky-french" };
      const second: Look = { ...first, shape: "square" };
      await option(page, "shade", first.shade).click();
      await expectLook(page, first, "announced");
      await option(page, "shape", second.shape).click();
      await expectLook(page, second, "announced");
      // Picking the same option again says nothing new.
      await option(page, "shape", second.shape).click();
      await nextFrames(page);
      expect(await said()).toEqual({
        said: [announced(first), announced(second)],
        same: true,
      });
    });
  }
});

/**
 * Counts the calls that reach the browser's own History methods. The wrapper
 * sits on the prototype before any page script runs, so calls the Next router
 * makes on its own are counted as well.
 */
async function countHistoryCalls(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const counts = { replace: 0, push: 0 };
    (window as unknown as { __history: typeof counts }).__history = counts;
    const { replaceState, pushState } = History.prototype;
    History.prototype.replaceState = function (...args) {
      counts.replace += 1;
      return replaceState.apply(this, args);
    };
    History.prototype.pushState = function (...args) {
      counts.push += 1;
      return pushState.apply(this, args);
    };
  });
}

const historyCalls = (page: Page) =>
  page.evaluate(() => ({
    ...(window as unknown as { __history: { replace: number; push: number } })
      .__history,
  }));

/** Safari: "more than 100 times per 10 seconds" throws a SecurityError. */
const WRITE_LIMIT = 100;

/**
 * Gives the page Safari's write limit in any browser: the 101st native call
 * throws until `__liftLimit()` runs. CI has Chromium only (Tech §10); the
 * same test passes in WebKit, where the browser's own limit applies too.
 */
async function limitHistoryWrites(page: Page): Promise<void> {
  await page.addInitScript((limit) => {
    let left = limit;
    const w = window as unknown as {
      __liftLimit: () => void;
      __refused: number;
    };
    w.__refused = 0;
    w.__liftLimit = () => {
      left = Infinity;
    };
    for (const name of ["replaceState", "pushState"] as const) {
      const native = History.prototype[name];
      History.prototype[name] = function (...args) {
        if (left <= 0) {
          w.__refused += 1;
          throw new DOMException(
            `Attempt to use history.${name}() more than ${limit} times per 10 seconds`,
            "SecurityError",
          );
        }
        left -= 1;
        return native.apply(this, args);
      };
    }
  }, WRITE_LIMIT);
}

test.describe("regressions found while building T2.6", () => {
  test.use({ viewport: DESKTOP });

  for (const [name, path] of [
    ["a plain load", "/"],
    ["a shared link", `/${query(TEN_LOOKS[3])}${SECTION}`],
  ] as const) {
    test(`one pick is one native replaceState call, after ${name}`, async ({
      page,
    }) => {
      await countHistoryCalls(page);
      await gotoHydrated(page, path);
      const start = await historyCalls(page);
      const ids = IDS.shade.filter((id) => !path.includes(id));
      for (const [i, id] of ids.slice(0, 5).entries()) {
        await option(page, "shade", id).click();
        await expect(option(page, "shade", id)).toHaveAttribute(
          "aria-pressed",
          "true",
        );
        // The router's own write came an effect later: give it two frames.
        await nextFrames(page);
        expect(await historyCalls(page), `after pick ${i + 1}`).toEqual({
          replace: start.replace + i + 1,
          push: start.push,
        });
      }
    });
  }

  test(`${WRITE_LIMIT + 30} quick picks past Safari's write limit: the page stays up and shows the last pick; the URL catches up once writes work again`, async ({
    page,
  }) => {
    const errors = watchErrors(page);
    await limitHistoryWrites(page);
    await gotoHydrated(page);
    const count = WRITE_LIMIT + 30;
    await page.evaluate(
      async ([selector, total]) => {
        const buttons = [
          ...document.querySelectorAll<HTMLElement>(
            `${selector} [data-look-group="shade"] [data-look-option]`,
          ),
        ];
        for (let i = 0; i < Number(total); i += 1) {
          buttons[i % buttons.length].click();
          // Let React and the router run between picks, as with a real hand.
          if (i % 2 === 1) {
            await new Promise((resolve) => requestAnimationFrame(resolve));
          }
        }
      },
      [SECTION, count] as const,
    );
    const last: Look = {
      ...defaultLook,
      shade: IDS.shade[(count - 1) % IDS.shade.length] as ShadeId,
    };
    const state = await expectLook(page, last, "announced", "the last pick");
    expect(errors).toEqual([]);
    expect(
      await page.evaluate(
        () => (window as unknown as { __refused: number }).__refused,
      ),
      "the limit was reached",
    ).toBeGreaterThan(0);
    // The URL holds an earlier pick: still a valid look, never a broken one.
    const params = new URLSearchParams(state.search);
    for (const key of KEYS) expect(IDS[key]).toContain(params.get(key));

    // A pick that cannot be written still builds on the look on screen.
    await option(page, "shape", "square").click();
    const refused: Look = { ...last, shape: "square" };
    await expectLook(page, refused, "announced", "a refused pick");

    // In WebKit the browser's own 10 s window has to pass as well.
    const { browserName } = test.info().project.use;
    if (browserName === "webkit") await page.waitForTimeout(10_500);
    await page.evaluate(() =>
      (window as unknown as { __liftLimit: () => void }).__liftLimit(),
    );
    await option(page, "finish", "chrome").click();
    const saved: Look = { ...refused, finish: "chrome" };
    const after = await expectLook(page, saved, "announced", "after the limit");
    expect(after.search + after.hash).toBe(query(saved) + SECTION);
    expect(errors).toEqual([]);
  });

  test("two and three picks before a render keep all of them", async ({
    page,
  }) => {
    await gotoHydrated(page);
    await pickTogether(page, [
      ["shade", "neon-pink"],
      ["shape", "coffin"],
    ]);
    let look: Look = { ...defaultLook, shade: "neon-pink", shape: "coffin" };
    let state = await expectLook(page, look, "announced", "two groups");
    expect(state.search + state.hash).toBe(query(look) + SECTION);
    await pickTogether(page, [
      ["finish", "french"],
      ["shade", "cherry"],
      ["shape", "square"],
      ["shade", "blush-nude"],
    ]);
    look = { shade: "blush-nude", shape: "square", finish: "french" };
    state = await expectLook(page, look, "announced", "four picks, last wins");
    expect(state.search + state.hash).toBe(query(look) + SECTION);
  });
});

/* ------------------------------------------------------------------------ */
/* The painted hand                                                          */
/* ------------------------------------------------------------------------ */

/** Inside the square outline only: the tapered shapes are narrower here. */
const SQUARE_CORNER: Point = { x: 17, y: 12 };
/** Inside coffin's flat tip, outside almond's round one (J24). Not for square. */
const COFFIN_TIP: Point = { x: 20.2, y: 7.9 };
/** Halfway along the reflection, on its centre line (DS §3.3, J24). */
const REFLECTION_MID: Point = { x: 19.85, y: 25.1 };
/** Where that is on the reflection's own gradient, from y 38 to y 9. */
const REFLECTION_OFFSET = (38 - REFLECTION_MID.y) / 29;
/** The cat-eye band's centre line at rest (DS §3.3). */
const BAND_Y: Record<ShapeId, number> = {
  almond: 20.2,
  coffin: 21.4,
  square: 22.6,
};

for (const viewport of VIEWPORTS) {
  test.describe(`the painted hand at ${viewport.width}`, () => {
    // Three device pixels per CSS pixel: the phone's nails are 30 px long.
    test.use({ viewport, deviceScaleFactor: 3 });

    const load = async (page: Page, look: Look) => {
      await gotoHydrated(page);
      await pickTogether(
        page,
        KEYS.map((key) => [key, look[key]] as const),
      );
      await expectLook(page, look, "announced");
      await nextFrames(page);
    };
    /** The ink-900 token, which the shading is made of. */
    const inkOf = async (page: Page) =>
      (await tokenColour(page, "ink-900"))
        .match(/\d+/g)!
        .map(Number) as unknown as Rgb;
    const expectAll = (
      found: Rgb[],
      want: string | Rgb,
      message: string,
      tolerance = COLOUR_TOLERANCE,
    ) => {
      for (const [i, colour] of found.entries()) {
        expect(
          distance(colour, typeof want === "string" ? rgb(want) : want),
          `${message}, nail ${i + 1}: rgb(${colour}) against ${want}`,
        ).toBeLessThanOrEqual(tolerance);
      }
    };

    test("F10.1: each of the ten shades paints all five nails in its colour", async ({
      page,
    }) => {
      await gotoHydrated(page);
      for (const shade of shades) {
        await option(page, "shade", shade.id).click();
        await expectLook(
          page,
          { ...defaultLook, shade: shade.id },
          "announced",
        );
        const [base, tip] = await paintedAt(page, [BASE, TIP]);
        if ("gradientFrom" in shade) {
          // The ombre runs from its cuticle colour to its hex at the tip.
          for (const [i, colour] of base.entries()) {
            expect(
              distance(colour, rgb(shade.gradientFrom)),
              `${shade.id} at the cuticle, nail ${i + 1}`,
            ).toBeLessThan(distance(colour, rgb(shade.hex)));
            expect(
              distance(tip[i], rgb(shade.hex)),
              `${shade.id} at the tip, nail ${i + 1}`,
            ).toBeLessThan(distance(tip[i], rgb(shade.gradientFrom)));
          }
        } else {
          expectAll(base, shade.hex, shade.id);
        }
      }
    });

    test("DS §3.3, J24: the reflection on all five nails is the light at the recipe's strength", async ({
      page,
    }) => {
      // On the darkest shade the light and the ink are furthest apart.
      const shade = shades.find((s) => s.id === "midnight-black")!;
      const ink = await gotoHydrated(page).then(() => inkOf(page));
      const { opacity } = stopAt(nailLight.reflection.stops, REFLECTION_OFFSET);
      const want = mix(
        shaded(rgb(shade.hex), REFLECTION_MID, ink),
        rgb(nailLight.light),
        opacity,
      );
      for (const { id: shape } of shapes) {
        await load(page, { shade: shade.id, shape, finish: "gloss" });
        const [found] = await paintedAt(page, [REFLECTION_MID]);
        expectAll(found, want, `${shape} reflection`, GRADIENT_TOLERANCE);
      }
    });

    test("F10.2: each shape redraws all five nails and keeps the colour", async ({
      page,
    }) => {
      const shade = shades.find((s) => s.id === "neon-pink")!;
      // Which shape's outline holds each point: together they name the shape.
      for (const { id } of shapes) {
        await load(page, { shade: shade.id, shape: id, finish: "cat-eye" });
        const [base, corner, tip] = await paintedAt(page, [
          BASE,
          SQUARE_CORNER,
          COFFIN_TIP,
        ]);
        expectAll(base, shade.hex, `${id} base`);
        const ink = await inkOf(page);
        // The polish is darker at the walls and the tip (DS §3.3).
        const painted = (colours: Rgb[], point: Point) =>
          colours.map(
            (c) => distance(c, shaded(rgb(shade.hex), point, ink)) <= 40,
          );
        expect(painted(corner, SQUARE_CORNER), `${id}: square corner`).toEqual(
          Array(FINGERS).fill(id === "square"),
        );
        // The square ends just below this point, so it says nothing there.
        if (id !== "square") {
          expect(painted(tip, COFFIN_TIP), `${id}: coffin tip`).toEqual(
            Array(FINGERS).fill(id === "coffin"),
          );
        }
      }
    });

    test("F10.3: chrome, cat-eye and French show on all five nails in every shape; gloss has neither band nor metal", async ({
      page,
    }) => {
      const shade = shades.find((s) => s.id === "teal-cat-eye")!;
      for (const { id: shape } of shapes) {
        const band: Point = { x: 24, y: BAND_Y[shape] };
        const ink = await gotoHydrated(page).then(() => inkOf(page));
        /** 35% and 70% across the nail: x 15 + 18 × 0.35 and 0.7. */
        const mid: Point = { x: 21.3, y: 34 };
        const dark: Point = { x: 27.6, y: 34 };
        const read = async (finish: FinishId) => {
          await load(page, { shade: shade.id, shape, finish });
          const [base, tip, centre, m, d] = await paintedAt(page, [
            BASE,
            TIP,
            band,
            mid,
            dark,
          ]);
          return { base, tip, centre, mid: m, dark: d };
        };
        const gloss = await read("gloss");
        expectAll(gloss.base, shade.hex, `${shape} gloss base`);
        expectAll(
          gloss.centre,
          shade.hex,
          `${shape} gloss has no band`,
          GRADIENT_TOLERANCE,
        );

        const chrome = await read("chrome");
        for (const i of chrome.mid.keys()) {
          // The shade's own stops, under the metal overlay (DS §3.3, J24).
          expect(
            distance(chrome.mid[i], metallic(rgb(shade.hex), mid, ink)),
            `${shape} chrome 35%, nail ${i + 1}`,
          ).toBeLessThanOrEqual(GRADIENT_TOLERANCE);
          expect(
            distance(
              chrome.dark[i],
              metallic(rgb(shade.chrome.shadow), dark, ink),
            ),
            `${shape} chrome 70%, nail ${i + 1}`,
          ).toBeLessThanOrEqual(GRADIENT_TOLERANCE);
        }

        const catEye = await read("cat-eye");
        expectAll(catEye.base, shade.hex, `${shape} cat-eye base`);
        expectAll(
          catEye.centre,
          shade.catEyeBand,
          `${shape} cat-eye band`,
          GRADIENT_TOLERANCE,
        );

        const french = await read("french");
        // The base is see-through: the recipe's nude over the finger itself.
        const [skin] = await paintedAt(page, [BASE], { bare: true });
        const nude = stopAt(
          nailLight.frenchBase,
          (43 - BASE.y) / (43 - 22),
          ({ colour }) => rgb(colour),
        );
        for (const [i, colour] of french.base.entries()) {
          expectAll(
            [colour],
            mix(skin[i], nude.colour, nude.opacity),
            `${shape} French base on finger ${i + 1}`,
          );
        }
        expectAll(french.tip, shade.hex, `${shape} French tip`);
      }
    });

    // With motion allowed the colour is brushed on: `motion.spec.ts` (J20).
    test.describe("with reduced motion", () => {
      test.use({ reducedMotion: "reduce" });

      test("F10.1, J8, J20: the new colour is painted at once, well within 500 ms, with nothing animated", async ({
        page,
      }) => {
        await gotoHydrated(page);
        await option(page, "shade", "cherry").scrollIntoViewIfNeeded();
        const hex = shades.find((s) => s.id === "neon-pink")!.hex;
        const result = await page.evaluate(
          async ([selector, colour]) => {
            const section = document.querySelector(selector)!;
            const button = section.querySelector<HTMLElement>(
              '[data-look-option="neon-pink"]',
            )!;
            const nail = section.querySelector(
              '[data-hand] [data-nail-shape="almond"] [data-nail-layer="polish"]',
            )!;
            const start = performance.now();
            button.click();
            const shown = () =>
              getComputedStyle(nail)
                .getPropertyValue("--nail-color")
                .trim()
                .toUpperCase() === colour;
            let frames = 0;
            while (!shown() && frames < 120) {
              await new Promise((resolve) => requestAnimationFrame(resolve));
              frames += 1;
            }
            await new Promise((resolve) => requestAnimationFrame(resolve));
            return {
              shown: shown(),
              ms: performance.now() - start,
              animations: section.getAnimations({ subtree: true }).length,
            };
          },
          [SECTION, hex] as const,
        );
        expect(result.shown).toBe(true);
        expect(result.ms).toBeLessThan(PAINT_LIMIT_MS);
        expect(result.animations).toBe(0);
        const [base] = await paintedAt(page, [BASE]);
        expectAll(base, hex, "right after the pick");
      });
    });
  });
}

/* ------------------------------------------------------------------------ */
/* Layout                                                                    */
/* ------------------------------------------------------------------------ */

/** Nails whose outline leaves the hand's box or the page. They have no stroke (J24). */
function cropped({ box, nails }: NailBoxes, viewport: number): string[] {
  return Object.entries(nails).flatMap(([finger, points]) =>
    points.some(
      ({ x, y }) =>
        x < -LAYOUT_EPSILON_PX ||
        y < -LAYOUT_EPSILON_PX ||
        x > box.right - box.left + LAYOUT_EPSILON_PX ||
        y > box.bottom - box.top + LAYOUT_EPSILON_PX ||
        box.left + x > viewport,
    )
      ? [finger]
      : [],
  );
}

/** Section parts outside the viewport; the hand is clipped by its box. */
function sticksOut(selector: string): string[] {
  const vw = document.documentElement.clientWidth;
  return [...document.querySelectorAll(`${selector}, ${selector} *`)]
    .filter((el) => !el.parentElement!.closest("[data-hand]"))
    .filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && (r.left < -0.5 || r.right > vw + 0.5);
    })
    .map((el) => `${el.tagName}.${el.getAttribute("class")?.slice(0, 40)}`);
}

/** Browser text size at 200%: every rem on the page doubles. */
async function enlargeText(page: Page): Promise<void> {
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  await nextFrames(page);
}

/** DS §7.8, brief §4.7: niche size per width; the ledge is its bottom 18%. */
const NICHE: Record<number, readonly [number, number]> = {
  1440: [320, 400],
  1024: [263, 329],
  768: [256, 320],
  375: [136, 170],
  320: [136, 170],
};

for (const viewport of WIDTHS) {
  const { width } = viewport;
  test.describe(`layout at ${width} × ${viewport.height}`, () => {
    test.use({ viewport });

    test("J7, F10.2: all five nails are whole in every shape", async ({
      page,
    }) => {
      await gotoHydrated(page);
      const hand = page.locator(`${SECTION} [data-hand]`);
      for (const { id } of shapes) {
        await option(page, "shape", id).click();
        await expect(option(page, "shape", id)).toHaveAttribute(
          "aria-pressed",
          "true",
        );
        const found = await hand.evaluate(nailPoints, {
          path: NAIL_SHAPES[id],
        });
        expect(Object.keys(found.nails)).toHaveLength(FINGERS);
        expect(cropped(found, width), id).toEqual([]);
      }
    });

    test("J11: every target is at least 44 × 44 px and none overlaps another", async ({
      page,
    }) => {
      await gotoHydrated(page);
      const targets = await page
        .locator(`${SECTION} :is([data-look-option], [data-look-call])`)
        .evaluateAll((els) =>
          els.map((el) => {
            const r = el.getBoundingClientRect();
            return {
              name: el.textContent!.trim(),
              x: r.left,
              y: r.top,
              width: r.width,
              height: r.height,
            };
          }),
        );
      expect(targets).toHaveLength(
        tones.length +
          IDS.shade.length +
          IDS.shape.length +
          IDS.finish.length +
          1,
      );
      const small = targets.filter(
        (t) =>
          t.width < MIN_TARGET_PX - 0.01 || t.height < MIN_TARGET_PX - 0.01,
      );
      expect(small).toEqual([]);
      const overlaps = targets.flatMap((a, i) =>
        targets
          .slice(i + 1)
          .filter(
            (b) =>
              a.x + a.width > b.x + LAYOUT_EPSILON_PX &&
              b.x + b.width > a.x + LAYOUT_EPSILON_PX &&
              a.y + a.height > b.y + LAYOUT_EPSILON_PX &&
              b.y + b.height > a.y + LAYOUT_EPSILON_PX,
          )
          .map((b) => `${a.name} / ${b.name}`),
      );
      expect(overlaps).toEqual([]);
    });

    test("N1, brief §4.7: in all 120 looks nothing leaves the page and the Call never moves", async ({
      page,
    }) => {
      await gotoHydrated(page);
      const result = await page.evaluate(
        async ([selector, ids]) => {
          const button = (key: string, id: string) =>
            document.querySelector<HTMLElement>(
              `${selector} [data-look-group="${key}"] [data-look-option="${id}"]`,
            )!;
          const call = document.querySelector(`${selector} [data-look-call]`)!;
          const line = document.querySelector(
            `${selector} [data-look-summary]`,
          )!;
          const tops: number[] = [];
          const wide: string[] = [];
          const seen = new Set<string>();
          for (const shade of ids.shade) {
            for (const shape of ids.shape) {
              for (const finish of ids.finish) {
                button("shade", shade).click();
                button("shape", shape).click();
                button("finish", finish).click();
                // React commits a click's update in a microtask.
                await new Promise((resolve) => setTimeout(resolve));
                seen.add(line.textContent!);
                tops.push(call.getBoundingClientRect().top + scrollY);
                if (
                  document.documentElement.scrollWidth >
                    document.documentElement.clientWidth ||
                  line.scrollWidth > line.clientWidth
                ) {
                  wide.push(line.textContent!);
                }
              }
            }
          }
          return {
            looks: seen.size,
            travel: Math.max(...tops) - Math.min(...tops),
            wide,
          };
        },
        [SECTION, IDS] as const,
      );
      expect(result.looks).toBe(
        IDS.shade.length * IDS.shape.length * IDS.finish.length,
      );
      expect(result.wide).toEqual([]);
      expect(result.travel).toBeLessThanOrEqual(LAYOUT_EPSILON_PX);
      expect(await page.evaluate(sticksOut, SECTION)).toEqual([]);
    });

    test("J6, J11: the niche is 4:5 at its final size, the ledge its bottom 18%, the hand's box beside it", async ({
      page,
    }) => {
      await gotoHydrated(page);
      const box = async (selector: string) =>
        (await page.locator(`${SECTION} ${selector}`).boundingBox())!;
      const niche = await box("[data-bottle-niche]");
      const ledge = await box("[data-bottle-niche] > div");
      const hand = await box("[data-hand]");
      const near = (a: number, b: number, what: string) =>
        expect(
          Math.abs(a - b),
          `${what}: ${a} against ${b}`,
        ).toBeLessThanOrEqual(SIZE_TOLERANCE_PX);
      const [w, h] = NICHE[width];
      near(niche.width, w, "niche width");
      near(niche.height, h, "niche height");
      near(ledge.height, niche.height * 0.18, "ledge height");
      near(ledge.y + ledge.height, niche.y + niche.height, "ledge bottom");
      near(hand.y + hand.height, niche.y + niche.height, "one baseline");
      near(hand.height, width < 768 ? 220 : h, "stage height");
      expect(niche.x).toBeGreaterThan(hand.x + hand.width);
    });

    test("larger text (200%): the section grows taller, never wider than the page (DS §7.8)", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await enlargeText(page);
      expect(await page.evaluate(sticksOut, SECTION)).toEqual([]);
    });
  });
}

for (const { width, height } of [WIDTHS[3], WIDTHS[4]]) {
  test(`F10.9 with larger text (200%, WCAG 1.4.4) at ${width}: the Call's whole label stays on its button`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await gotoHydrated(page);
    await enlargeText(page);
    const spill = await page
      .locator(`${SECTION} [data-look-call]`)
      .evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const text = range.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        return Math.max(
          r.top - text.top,
          text.bottom - r.bottom,
          r.left - text.left,
          text.right - r.right,
        );
      });
    // Below 768 px the button is an outline: past it the label crosses the line.
    expect(spill, "px of the label outside the button").toBeLessThanOrEqual(
      LAYOUT_EPSILON_PX,
    );
  });
}

/** DS §7.1, §7.2 (J14): one link, two looks, on each side of the breakpoint. */
const CALL_LOOKS = [
  { width: 767, look: "secondary", fill: null, label: "ink-900", border: 1 },
  {
    width: 768,
    look: "primary",
    fill: "magenta-600",
    label: "porcelain-50",
    border: 0,
  },
] as const;
for (const { width, look, fill, label, border } of CALL_LOOKS) {
  test(`J14: the Call is the ${look} button at ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await gotoHydrated(page);
    const call = page.locator(`${SECTION} [data-look-call]`);
    const token = (name: string) => tokenColour(page, name);
    await expect(call).toHaveCSS(
      "background-color",
      fill ? await token(fill) : "rgba(0, 0, 0, 0)",
    );
    await expect(call).toHaveCSS("color", await token(label));
    await expect(call).toHaveCSS("border-top-width", `${border}px`);
    if (border) {
      await expect(call).toHaveCSS("border-top-color", await token("ink-900"));
    }
  });
}

/** DS §7.1, §7.2: each look has its own fills under the mouse. */
for (const { width, hover, pressed, label } of [
  { width: 767, hover: "blush-100", pressed: "blush-300", label: "ink-900" },
  {
    width: 768,
    hover: "magenta-700",
    pressed: "magenta-800",
    label: "porcelain-50",
  },
]) {
  test(`J14: the Call's hover and pressed fills at ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await gotoHydrated(page);
    const call = page.locator(`${SECTION} [data-look-call]`);
    const expectFill = async (fill: string) => {
      await expect(call).toHaveCSS(
        "background-color",
        await tokenColour(page, fill),
      );
      await expect(call).toHaveCSS("color", await tokenColour(page, label));
    };
    await call.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await call.hover();
    await expectFill(hover);
    await page.mouse.down();
    await expectFill(pressed);
    // Let go elsewhere, so the tel: link is not followed.
    await page.mouse.move(0, 450);
    await page.mouse.up();
  });
}

test("DS §7.10: a pressed finish word is ink at 80% without any hover, as on a phone", async ({
  page,
}) => {
  await page.setViewportSize(MOBILE);
  await gotoHydrated(page);
  const word = option(page, "finish", "chrome");
  await expect(word).toHaveCSS("color", await tokenColour(page, "stone-500"));
  await word.focus();
  // A held Space presses the button with no pointer over it.
  await page.keyboard.down("Space");
  expect(await word.evaluate((el) => el.matches(":hover"))).toBe(false);
  await expect(word).toHaveAttribute("aria-pressed", "false");
  await expect(word).toHaveCSS("color", await tokenColour(page, "ink-900"));
  await expect(word).toHaveCSS("opacity", "0.8");
  await page.keyboard.up("Space");
});

/**
 * Brief §4.7 (J24): the stage, the skin tones and the whole shade card fit one
 * screen at 1440 × 900; on smaller ones the first row of swatches still does.
 */
for (const { part, last, ...viewport } of [
  { ...DESKTOP, part: "whole shade card", last: 10 },
  { width: 1024, height: 768, part: "first row of swatches", last: 5 },
  { ...MOBILE, part: "first row of swatches", last: 5 },
]) {
  test(`the stage, the skin tones and the ${part} fit one screen at ${viewport.width} × ${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await gotoHydrated(page);
    const { used, free } = await page.evaluate(
      ([selector, count]) => {
        const rect = (s: string) =>
          document.querySelector(s)!.getBoundingClientRect();
        const bar = rect("[data-bottombar]").height;
        return {
          used:
            rect(`${selector} [data-look-group="shade"] > :nth-child(${count})`)
              .bottom - rect(`${selector} [data-hand]`).top,
          free: innerHeight - rect("header").height - bar,
        };
      },
      [SECTION, last] as const,
    );
    expect(used).toBeLessThanOrEqual(free);
  });
}

test.describe("DS §7.8 to §7.10: the selected option is marked twice, not by colour alone", () => {
  test.use({ viewport: DESKTOP });

  test("swatch ring and underlined name; shape filled with the shade and underlined; finish underlined", async ({
    page,
  }) => {
    await gotoHydrated(page);
    const look: Look = { shade: "cherry", shape: "coffin", finish: "chrome" };
    for (const key of KEYS) await option(page, key, look[key]).click();
    await expectLook(page, look, "announced");
    const marks = await options(page).evaluateAll((buttons) =>
      buttons.map((button) => {
        const swatch = button.querySelector<HTMLElement>("[data-swatch]");
        const name = [...button.children].find(
          (el) => el.getAttribute("aria-hidden") !== "true" && el !== swatch,
        )!;
        const line = button.querySelector("[data-look-underline]");
        const outline = button.querySelector("svg path");
        return {
          id: (button as HTMLElement).dataset.lookOption!,
          ring: swatch
            ? getComputedStyle(swatch).outlineStyle !== "none" &&
              parseFloat(getComputedStyle(swatch).outlineWidth) === 2
            : null,
          underline: line
            ? getComputedStyle(line).opacity === "1"
            : getComputedStyle(name).textDecorationLine === "underline",
          fill: outline ? getComputedStyle(outline).fill : null,
        };
      }),
    );
    const hex = shades.find((s) => s.id === look.shade)!.hex;
    expect(marks).toEqual([
      // The selected tone's name stands beside the row (DS §7.10a).
      ...tones.map(({ id }) => ({
        id,
        ring: id === defaultTone,
        underline: false,
        fill: null,
      })),
      ...IDS.shade.map((id) => ({
        id,
        ring: id === look.shade,
        underline: id === look.shade,
        fill: null,
      })),
      ...IDS.shape.map((id) => ({
        id,
        ring: null,
        underline: id === look.shape,
        fill: id === look.shape ? `rgb(${rgb(hex).join(", ")})` : "none",
      })),
      ...IDS.finish.map((id) => ({
        id,
        ring: null,
        underline: id === look.finish,
        fill: null,
      })),
    ]);
  });
});

/* ------------------------------------------------------------------------ */
/* The skin tone (F10.11, J24)                                               */
/* ------------------------------------------------------------------------ */

/** The one file a tone needs at this width. */
const handFile = (tone: ToneId, width: number) =>
  `/images/hand-${tone}-${width < 768 ? "mobile" : "desktop"}.avif`;
/** The frame that is on show, whichever it is. */
const NAILS_ON_SHOW = "[data-hand] svg[viewBox]:visible";

/** Paths of the hand photos the page asks for, in order. */
function watchHands(page: Page): string[] {
  const asked: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith("/images/hand-")) asked.push(pathname);
  });
  return asked;
}

const toneButton = (page: Page, id: ToneId) =>
  page.locator(
    `${SECTION} [data-look-group="tone"] [data-look-option="${id}"]`,
  );

/** The photos on show, bottom to top, with what each one has loaded. */
const photosShown = (page: Page) =>
  page.locator(`${SECTION} [data-photo]`).evaluateAll((pictures) =>
    pictures
      .filter((el) => getComputedStyle(el).visibility === "visible")
      .map((el) => {
        const img = el.querySelector("img")!;
        return img.complete && img.naturalWidth
          ? new URL(img.currentSrc).pathname
          : "not loaded";
      }),
  );

/** The hand, the pressed button and the visible name are all `tone`. */
async function expectTone(
  page: Page,
  tone: ToneId,
  width: number,
): Promise<void> {
  const group = page.locator(`${SECTION} [data-look-group="tone"]`);
  await expect(group.locator('[aria-pressed="true"]')).toHaveCount(1);
  await expect(toneButton(page, tone)).toHaveAttribute("aria-pressed", "true");
  const name = page.locator(`${SECTION} [data-tone-name]`);
  await expect(name).toHaveText(tones.find(({ id }) => id === tone)!.name);
  await expect(name).toBeVisible();
  await page
    .locator(`${SECTION} [data-hand]`)
    .evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await expect.poll(() => photosShown(page)).toEqual([handFile(tone, width)]);
  await expect(page.locator(`${SECTION} ${NAILS_ON_SHOW}`)).toHaveCount(1);
}

/** Holds back the photos until `release(tone)`; `fail` ones never arrive. */
async function holdHands(page: Page, fail: readonly ToneId[] = []) {
  const gates = new Map<string, () => void>();
  const open = new Set<string>();
  await page.route("**/images/hand-*.avif", async (route) => {
    const tone = /hand-([a-z]+)-/.exec(route.request().url())![1];
    if (fail.includes(tone as ToneId)) return route.abort();
    if (!open.has(tone)) {
      await new Promise<void>((resolve) => gates.set(tone, resolve));
    }
    await route.continue();
  });
  return {
    waiting: (tone: ToneId) => gates.has(tone),
    release: (tone: ToneId) => {
      open.add(tone);
      gates.get(tone)?.();
    },
  };
}

/**
 * Picks at a visitor's pace, with every photo in the cache: each one lands
 * somewhere in the fades before it. The last one is the hand that stays.
 */
function quickPicks(width: number) {
  for (const gap of [30, 80, 150]) {
    test(`quick picks ${gap} ms apart end on the last one's hand`, async ({
      page,
    }) => {
      await gotoHydrated(page);
      await expectTone(page, defaultTone, width);
      await page.evaluate(
        (files) =>
          Promise.all(files.map((file) => fetch(file).then((r) => r.blob()))),
        tones.map(({ id }) => handFile(id, width)),
      );
      // Each row starts from the tone the one before it ended on.
      for (const ids of [
        ["tan", "brown", "tan"],
        ["fair", "deep", "light", "fair"],
        ["deep", "light", "fair"],
        [...tones.map(({ id }) => id), tones[0].id],
        ["deep", "fair", "deep", "fair", "medium", "deep"],
      ] as ToneId[][]) {
        await page.evaluate(
          async ([selector, ids, gap]) => {
            for (const id of ids) {
              document
                .querySelector<HTMLElement>(
                  `${selector} [data-look-option="${id}"]`,
                )!
                .click();
              await new Promise((resolve) => setTimeout(resolve, gap));
            }
          },
          [SECTION, ids, gap] as const,
        );
        await settled(page);
        await expectTone(page, ids.at(-1)!, width);
        await expect(page.locator(`${SECTION} [data-hand] img`)).toHaveCount(1);
      }
    });
  }

  test("quick picks over a photo that fails and one that is late end on the last one's hand", async ({
    page,
  }) => {
    const hands = await holdHands(page, ["brown"]);
    for (const tone of [defaultTone, "tan", "fair"] as const) {
      hands.release(tone);
    }
    await gotoHydrated(page);
    await expectTone(page, defaultTone, width);
    // Brown never arrives, Deep only once Tan is picked again.
    for (const id of ["tan", "brown", "deep", "fair", "deep", "tan"] as const) {
      await toneButton(page, id).evaluate((el: HTMLElement) => el.click());
      await page.waitForTimeout(80);
    }
    hands.release("deep");
    await settled(page);
    await expectTone(page, "tan", width);
    await expect(page.locator(`${SECTION} [data-hand] img`)).toHaveCount(1);
    // And a tone that fails on top of it leaves it where it is.
    await toneButton(page, "brown").click();
    await nextFrames(page, 5);
    expect(await photosShown(page)).toEqual([handFile("tan", width)]);
    await expect(page.locator(`${SECTION} ${NAILS_ON_SHOW}`)).toHaveCount(1);
  });
}

for (const viewport of VIEWPORTS) {
  const { width } = viewport;
  test.describe(`F10.11: the skin tone at ${width}`, () => {
    test.use({ viewport });

    test("each tone shows its own hand, pressed button and name, downloads one file for the frame on show, and leaves the look, the summary and the brush alone", async ({
      page,
    }) => {
      const errors = watchErrors(page);
      const asked = watchHands(page);
      await gotoHydrated(page, "/?ref=x");
      await expectTone(page, defaultTone, width);
      expect(asked).toEqual([handFile(defaultTone, width)]);
      const start = await expectLook(page, defaultLook, "empty");
      expect(start.search, "nothing written before a pick").toBe("?ref=x");

      for (const { id } of tones) {
        await toneButton(page, id).click();
        await expectTone(page, id, width);
        const state = await expectLook(page, defaultLook, "empty", id);
        expect(state.search + state.hash).toBe(
          `?ref=x&${query(defaultLook).slice(1)}&tone=${id}${SECTION}`,
        );
        expect(state.history, "no history entry").toBe(start.history);
        await expect(page.locator(`${SECTION} [data-turn="0"]`)).toHaveCount(1);
      }
      // As a set: Medium comes up twice, on load and as a pick, and the browser
      // may ask the server again whether its copy is still good.
      expect([...new Set(asked)].sort()).toEqual(
        tones.map(({ id }) => handFile(id, width)).sort(),
      );
      expect(errors).toEqual([]);
    });

    test("the nails stay where they are and keep their paint when the tone changes", async ({
      page,
    }) => {
      // Gloss: opaque, so the skin cannot show through as it does on French.
      const look = TEN_LOOKS[4];
      expect(look.finish).toBe("gloss");
      await gotoHydrated(page, `/${query(look)}&tone=fair`);
      await expectTone(page, "fair", width);
      const hand = page.locator(`${SECTION} [data-hand]`);
      const place = () =>
        hand.evaluate(nailPoints, { points: [BASE, TIP] as Point[] });
      const before = {
        at: await place(),
        paint: await paintedAt(page, [BASE]),
      };
      await toneButton(page, "deep").click();
      await expectTone(page, "deep", width);
      expect((await place()).nails).toEqual(before.at.nails);
      const [after] = await paintedAt(page, [BASE]);
      for (const [i, colour] of after.entries()) {
        expect(distance(colour, before.paint[0][i])).toBeLessThanOrEqual(1);
      }
    });

    test("F10.8: a shared link loads its own tone only and never shows Medium", async ({
      page,
    }) => {
      const asked = watchHands(page);
      const look = TEN_LOOKS[6];
      const path = `/${query(look)}&tone=brown${SECTION}`;
      await page.addInitScript(() => {
        const seen = new Set<string>();
        (window as unknown as { __hands: Set<string> }).__hands = seen;
        const step = () => {
          for (const img of document.querySelectorAll<HTMLImageElement>(
            "[data-hand] img",
          )) {
            seen.add(img.getAttribute("src")!);
          }
          requestAnimationFrame(step);
        };
        step();
      });
      await gotoHydrated(page, path);
      await expectTone(page, "brown", width);
      const state = await expectLook(page, look, "empty");
      expect(state.search + state.hash, "the URL is left alone").toBe(
        path.slice(1),
      );
      expect(asked).toEqual([handFile("brown", width)]);
      expect(
        await page.evaluate(() => [
          ...(window as unknown as { __hands: Set<string> }).__hands,
        ]),
      ).toEqual(["/images/hand-brown-desktop.avif"]);
    });

    test("the nails show only once the photo has loaded, however late", async ({
      page,
    }) => {
      const hands = await holdHands(page);
      await gotoHydrated(page);
      await page
        .locator(`${SECTION} [data-hand]`)
        .evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
      await expect.poll(() => hands.waiting(defaultTone)).toBe(true);
      await nextFrames(page, 5);
      await expect(page.locator(`${SECTION} ${NAILS_ON_SHOW}`)).toHaveCount(0);
      // A look pick in the meantime does not bring them out.
      await pickTogether(page, [["shade", "cherry"]]);
      await nextFrames(page, 5);
      await expect(page.locator(`${SECTION} ${NAILS_ON_SHOW}`)).toHaveCount(0);
      hands.release(defaultTone);
      await expectTone(page, defaultTone, width);
    });

    test("a photo that fails leaves no floating nails; a tone that loads brings the hand back", async ({
      page,
    }) => {
      await holdHands(page, [defaultTone]).then((h) => h.release("tan"));
      await gotoHydrated(page);
      const failed = page.waitForEvent("requestfailed");
      await page
        .locator(`${SECTION} [data-hand]`)
        .evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
      await failed;
      await nextFrames(page, 5);
      await expect(page.locator(`${SECTION} ${NAILS_ON_SHOW}`)).toHaveCount(0);
      await toneButton(page, "tan").click();
      await expectTone(page, "tan", width);
    });

    test("a new tone: the old hand stays until the new photo is there, then they cross-fade; the last of several picks wins", async ({
      page,
    }) => {
      const hands = await holdHands(page);
      hands.release(defaultTone);
      await gotoHydrated(page);
      await expectTone(page, defaultTone, width);
      const old = handFile(defaultTone, width);

      await toneButton(page, "deep").click();
      await expect.poll(() => hands.waiting("deep")).toBe(true);
      await nextFrames(page, 5);
      expect(await photosShown(page)).toEqual([old]);
      await expect(page.locator(`${SECTION} ${NAILS_ON_SHOW}`)).toHaveCount(1);

      // Another pick before it arrives; then both arrive, the older one last.
      await toneButton(page, "fair").click();
      await expect.poll(() => hands.waiting("fair")).toBe(true);
      const fade = page.evaluate(
        (selector) =>
          new Promise<{ layers: number; ms: number; nails: boolean }>(
            (resolve) => {
              document
                .querySelector(`${selector} [data-hand]`)!
                .addEventListener("animationstart", (event) => {
                  const target = event.target as HTMLElement;
                  resolve({
                    layers: document.querySelectorAll(
                      `${selector} [data-photo]`,
                    ).length,
                    ms: Number(
                      target.getAnimations()[0]?.effect!.getTiming().duration,
                    ),
                    nails: target.matches("picture"),
                  });
                });
            },
          ),
        SECTION,
      );
      hands.release("fair");
      hands.release("deep");
      expect(await fade).toEqual({ layers: 2, ms: 300, nails: true });
      await expectTone(page, "fair", width);
      await settled(page);
      expect(await photosShown(page)).toEqual([handFile("fair", width)]);
    });

    test("six quick picks, and back again, end on the last one with one photo left", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await expectTone(page, defaultTone, width);
      for (const ids of [
        tones.map(({ id }) => id),
        ["fair", "deep", "fair"],
        ["deep", "fair", "deep"],
      ] as const) {
        for (const id of ids) {
          await toneButton(page, id).evaluate((el: HTMLElement) => el.click());
          await nextFrames(page, 3);
        }
        await expectTone(page, ids[ids.length - 1] as ToneId, width);
        await expect(page.locator(`${SECTION} [data-hand] img`)).toHaveCount(1);
      }
    });

    for (const [name, last] of [
      ["a tone picked again", "deep"],
      ["the tone it all started from, picked again", defaultTone],
    ] as const) {
      test(`${name} while the next one is still fading in ends on that tone, not on the other hand`, async ({
        page,
      }) => {
        await gotoHydrated(page);
        await expectTone(page, defaultTone, width);
        // Each pick lands while the fades before it still run: three hands. The
        // pause keeps the two last fades from ending in the same frame.
        await page.evaluate(
          async ([selector, last]) => {
            const pick = (tone: string) =>
              document
                .querySelector<HTMLElement>(
                  `${selector} [data-look-option="${tone}"]`,
                )!
                .click();
            const layers = async (count: number) => {
              const end = performance.now() + 3_000;
              while (
                document.querySelectorAll(`${selector} [data-photo]`).length !==
                count
              ) {
                if (performance.now() > end)
                  throw new Error(`no ${count} hands`);
                await new Promise(requestAnimationFrame);
              }
              await new Promise((resolve) => setTimeout(resolve, 80));
            };
            // Both files in the cache first.
            for (const tone of ["deep", "fair"]) {
              await fetch(`/images/hand-${tone}-desktop.avif`);
              await fetch(`/images/hand-${tone}-mobile.avif`);
            }
            pick("deep");
            await layers(2);
            pick("fair");
            await layers(3);
            pick(last);
          },
          [SECTION, last] as const,
        );
        await settled(page);
        await expectTone(page, last, width);
        await expect(page.locator(`${SECTION} [data-hand] img`)).toHaveCount(1);
      });
    }

    quickPicks(width);

    test.describe("with reduced motion", () => {
      test.use({ reducedMotion: "reduce" });

      quickPicks(width);

      test("F10.5: the new tone is there at once, with no fade", async ({
        page,
      }) => {
        await gotoHydrated(page);
        await expectTone(page, defaultTone, width);
        await page.evaluate((selector) => {
          const w = window as unknown as { __fade: number[] };
          w.__fade = [];
          const step = () => {
            for (const el of document.querySelectorAll(
              `${selector} [data-photo]`,
            )) {
              w.__fade.push(Number(getComputedStyle(el).opacity));
            }
            requestAnimationFrame(step);
          };
          step();
        }, SECTION);
        await toneButton(page, "light").click();
        await expectTone(page, "light", width);
        const seen = await page.evaluate(
          () => (window as unknown as { __fade: number[] }).__fade,
        );
        expect([...new Set(seen)]).toEqual([1]);
      });
    });
  });
}

test.describe("F10.7, F10.8: the skin tone in the link", () => {
  test.use({ viewport: DESKTOP });

  const urlAfter = async (page: Page) => {
    const { search, hash } = await page.evaluate(readStudio);
    return search + hash;
  };

  test("a link without a tone never gets one from a look pick; the first tone pick adds it, Medium too, and later picks keep it", async ({
    page,
  }) => {
    await gotoHydrated(page, `/${query(TEN_LOOKS[2])}`);
    await option(page, "shade", "cherry").click();
    const cherry: Look = { ...TEN_LOOKS[2], shade: "cherry" };
    await expectLook(page, cherry, "announced");
    expect(await urlAfter(page)).toBe(query(cherry) + SECTION);

    await toneButton(page, defaultTone).click();
    await expect(page).toHaveURL(/tone=/);
    expect(await urlAfter(page)).toBe(
      `${query(cherry)}&tone=${defaultTone}${SECTION}`,
    );
    const square: Look = { ...cherry, shape: "square" };
    await option(page, "shape", "square").click();
    await expectLook(page, square, "announced");
    expect(await urlAfter(page)).toBe(
      `${query(square)}&tone=${defaultTone}${SECTION}`,
    );
  });

  test("a link with a tone keeps it through look picks, a reload, Back and Forward", async ({
    page,
  }) => {
    await gotoHydrated(page, "/?tone=deep&ref=x");
    await expectTone(page, "deep", DESKTOP.width);
    await option(page, "shade", "neon-pink").click();
    const pink: Look = { ...defaultLook, shade: "neon-pink" };
    await expectLook(page, pink, "announced");
    const url = `?tone=deep&ref=x&${query(pink).slice(1)}${SECTION}`;
    expect(await urlAfter(page)).toBe(url);
    await page.reload();
    await waitForHydration(page);
    await expectTone(page, "deep", DESKTOP.width);
    expect(await urlAfter(page)).toBe(url);

    await page.evaluate(() => {
      location.hash = "offers";
    });
    await toneButton(page, "fair").click();
    await expectTone(page, "fair", DESKTOP.width);
    await page.goBack();
    await expectTone(page, "deep", DESKTOP.width);
    await page.goForward();
    await expectTone(page, "fair", DESKTOP.width);
  });

  for (const value of ["nope", "Deep", "", "__proto__", "nope&tone=deep"]) {
    test(`?tone=${value} shows Medium, silently, and the next pick drops it`, async ({
      page,
    }) => {
      const errors = watchErrors(page);
      await gotoHydrated(page, `/?tone=${value}`);
      await expectTone(page, defaultTone, DESKTOP.width);
      await option(page, "shade", "cherry").click();
      const cherry: Look = { ...defaultLook, shade: "cherry" };
      await expectLook(page, cherry, "announced");
      expect(await urlAfter(page)).toBe(query(cherry) + SECTION);
      expect(errors).toEqual([]);
    });
  }

  test("a tone the browser refuses to write still shows, and is saved with the next pick", async ({
    page,
  }) => {
    await limitHistoryWrites(page);
    await gotoHydrated(page);
    await page.evaluate((limit) => {
      for (let i = 0; i < limit; i += 1) {
        try {
          history.replaceState(history.state, "");
        } catch {
          return;
        }
      }
    }, WRITE_LIMIT);
    const before = await urlAfter(page);
    await toneButton(page, "tan").click();
    await expectTone(page, "tan", DESKTOP.width);
    expect(await urlAfter(page)).toBe(before);
    const { browserName } = test.info().project.use;
    if (browserName === "webkit") await page.waitForTimeout(10_500);
    await page.evaluate(() =>
      (window as unknown as { __liftLimit: () => void }).__liftLimit(),
    );
    await option(page, "finish", "chrome").click();
    const chrome: Look = { ...defaultLook, finish: "chrome" };
    await expectLook(page, chrome, "announced");
    expect(await urlAfter(page)).toBe(`${query(chrome)}&tone=tan${SECTION}`);
    await expectTone(page, "tan", DESKTOP.width);
  });

  test("F10.4: the tones are reached and picked by keyboard, before the shades, each with the focus ring", async ({
    page,
  }) => {
    await gotoHydrated(page);
    await toneButton(page, "fair").focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    for (const [i, { id }] of tones.entries()) {
      if (i > 0) await page.keyboard.press("Tab");
      const button = toneButton(page, id);
      await expect(button).toBeFocused();
      await expect(button).toHaveCSS("outline-style", "solid");
      await page.keyboard.press(i % 2 ? "Enter" : "Space");
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await expect(button).toBeFocused();
    }
    await page.keyboard.press("Tab");
    await expect(option(page, "shade", IDS.shade[0])).toBeFocused();
  });

  test("turning the screen: the photo of the other frame is fetched, and no nail shows on the wrong one", async ({
    page,
  }) => {
    const asked = watchHands(page);
    await page.setViewportSize(MOBILE);
    await gotoHydrated(page, "/?tone=tan");
    await expectTone(page, "tan", MOBILE.width);
    const hands = await holdHands(page);
    await page.setViewportSize(DESKTOP);
    await expect.poll(() => hands.waiting("tan")).toBe(true);
    await nextFrames(page, 5);
    await expect(page.locator(`${SECTION} ${NAILS_ON_SHOW}`)).toHaveCount(0);
    hands.release("tan");
    await expectTone(page, "tan", DESKTOP.width);
    expect(asked).toEqual([
      handFile("tan", MOBILE.width),
      handFile("tan", DESKTOP.width),
    ]);
  });

  test("turning the screen in the middle of a pick, on a slow network: a photo without this frame's file never shows", async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE);
    await gotoHydrated(page);
    await expectTone(page, defaultTone, MOBILE.width);
    const hands = await holdHands(page);
    await toneButton(page, "deep").click();
    await expect.poll(() => hands.waiting("deep")).toBe(true);
    await page.setViewportSize(DESKTOP);
    await expect.poll(() => hands.waiting(defaultTone)).toBe(true);
    await page.evaluate((selector) => {
      const w = window as unknown as { __wrong: string[] };
      w.__wrong = [];
      const step = () => {
        for (const el of document.querySelectorAll(`${selector} picture`)) {
          const img = el.querySelector("img")!;
          if (
            getComputedStyle(el).visibility === "visible" &&
            !(img.complete && img.naturalWidth > img.naturalHeight)
          ) {
            w.__wrong.push(
              `${img.currentSrc} ${img.naturalWidth}x${img.naturalHeight}`,
            );
          }
        }
        requestAnimationFrame(step);
      };
      step();
    }, SECTION);
    // Deep's wide file arrives first, Medium's is still on its way.
    hands.release("deep");
    await expectTone(page, "deep", DESKTOP.width);
    await settled(page);
    expect(
      await page.evaluate(
        () => (window as unknown as { __wrong: string[] }).__wrong,
      ),
    ).toEqual([]);
  });
});

test("DS §7.10a: at 200% text the first and last circle stay flush with the module", async ({
  page,
}) => {
  await page.setViewportSize(MOBILE);
  await gotoHydrated(page);
  await enlargeText(page);
  const gaps = await page.evaluate((selector) => {
    const circles = document.querySelectorAll(
      `${selector} [data-look-group="tone"] [data-swatch]`,
    );
    const row = circles[0]
      .closest('[data-look-group="tone"]')!
      .parentElement!.getBoundingClientRect();
    return [
      circles[0].getBoundingClientRect().left - row.left,
      circles[circles.length - 1].getBoundingClientRect().right - row.right,
    ];
  }, SECTION);
  for (const gap of gaps) {
    expect(Math.abs(gap)).toBeLessThanOrEqual(SIZE_TOLERANCE_PX);
  }
});

/** DS §7.10a: circle size, gaps, and where the row stands (brief §4.7). */
for (const viewport of WIDTHS) {
  const { width } = viewport;
  test(`DS §7.10a: the skin tone row at ${width}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await gotoHydrated(page);
    const found = await page.evaluate((selector) => {
      const box = (el: Element) => {
        const { left, right, top, bottom, width, height } =
          el.getBoundingClientRect();
        return { left, right, top, bottom, width, height };
      };
      const group = document.querySelector(
        `${selector} [data-look-group="tone"]`,
      )!;
      return {
        circles: [...group.querySelectorAll("[data-swatch]")].map(box),
        targets: [...group.children].map(box),
        label: box(group.parentElement!.querySelector("p")!),
        name: box(document.querySelector(`${selector} [data-tone-name]`)!),
        stage: box(
          document.querySelector(`${selector} [data-hand]`)!.parentElement!,
        ),
      };
    }, SECTION);
    const near = (a: number, b: number, what: string) =>
      expect(Math.abs(a - b), `${what}: ${a} against ${b}`).toBeLessThanOrEqual(
        SIZE_TOLERANCE_PX,
      );
    const { circles, targets, label, name, stage } = found;
    expect(circles).toHaveLength(tones.length);
    for (const circle of circles) {
      near(circle.width, 28, "circle");
      near(circle.height, 28, "circle");
      near(circle.top, circles[0].top, "one row");
    }
    if (width < 768) {
      // The name is the taller of the two, and the label is centred on it.
      near(
        Math.min(label.top, name.top),
        stage.bottom + 16,
        "row of label and name under the stage",
      );
      near(
        (name.top + name.bottom) / 2,
        (label.top + label.bottom) / 2,
        "name",
      );
      expect(targets[0].top).toBeGreaterThanOrEqual(label.bottom);
      near(circles[0].left, stage.left, "first circle flush");
      near(circles[5].right, stage.right, "last circle flush");
    } else {
      near(targets[0].top, stage.bottom + 20, "row under the stage");
      near(circles[0].left, label.right + 16, "label to circle");
      near(circles[1].left, circles[0].right + 16, "circle to circle");
      near(name.left, targets[5].right + 16, "name after the row");
    }
  });
}

for (const viewport of VIEWPORTS) {
  test.describe(`J9 without JavaScript at ${viewport.width}`, () => {
    test.use({ viewport, javaScriptEnabled: false });

    test("the pickers are hidden and take no space; the default hand, niche, summary, Call and note stay, a look in the URL or not", async ({
      page,
    }) => {
      for (const path of ["/", `/${query(TEN_LOOKS[3])}${SECTION}`]) {
        await page.goto(path);
        const section = page.locator(SECTION);
        await expect(options(page)).toHaveCount(
          tones.length +
            IDS.shade.length +
            IDS.shape.length +
            IDS.finish.length,
        );
        for (const group of await section.locator("[data-look-group]").all()) {
          await expect(group).toBeHidden();
        }
        for (const label of ["groupTone", "groupFinish"] as const) {
          await expect(
            section.getByText(copy.shadeStudio[label], { exact: true }),
          ).toBeHidden();
        }
        // J24: the Medium hand, and the nails on it.
        const photo = section.locator("[data-hand] img");
        await photo.scrollIntoViewIfNeeded();
        await expect
          .poll(() =>
            photo.evaluate((img: HTMLImageElement) =>
              img.naturalWidth ? new URL(img.currentSrc).pathname : "",
            ),
          )
          .toBe(handFile(defaultTone, viewport.width));
        await expect(photo).toBeVisible();
        await expect(section.locator(NAILS_ON_SHOW)).toBeVisible();
        for (const attr of ["data-hand", "data-bottle-niche"]) {
          await expect(section.locator(`[${attr}]`)).toBeVisible();
        }
        const wrapper = section.locator("[data-finish]");
        await expect(wrapper).toHaveAttribute("data-shape", defaultLook.shape);
        await expect(wrapper).toHaveAttribute(
          "data-finish",
          defaultLook.finish,
        );
        const summary = section.locator("[data-look-summary]");
        await expect(summary).toBeVisible();
        for (const label of Object.values(lookLabels(defaultLook))) {
          await expect(summary).toContainText(label);
        }
        const call = section.locator("[data-look-call]");
        await expect(call).toBeVisible();
        await expect(call).toHaveAttribute("href", telHref());
        await expect(
          section.getByText(copy.shadeStudio.note, { exact: true }),
        ).toBeVisible();
        // The summary's hairline sits 40 px below the stage block.
        const stage = (await wrapper.boundingBox())!;
        const label = (await section
          .getByText(copy.shadeStudio.summaryLabel, { exact: true })
          .boundingBox())!;
        const hairlineAndPadding = 40 + 1 + 24;
        expect(
          Math.abs(label.y - (stage.y + stage.height) - hairlineAndPadding),
        ).toBeLessThanOrEqual(SIZE_TOLERANCE_PX);
      }
    });
  });
}

test.describe("the checks can fail", () => {
  test.use({ viewport: MOBILE });

  test("cropping: a hand moved 30 px to the left is seen", async ({ page }) => {
    await gotoHydrated(page);
    await page.addStyleTag({
      content: "[data-hand] svg[viewBox] { translate: -30px; }",
    });
    const found = await page
      .locator(`${SECTION} [data-hand]`)
      .evaluate(nailPoints, { path: NAIL_SHAPES.almond });
    expect(cropped(found, MOBILE.width).length).toBeGreaterThan(0);
  });

  test("paint: a hand that stops following the shade is seen", async ({
    page,
  }) => {
    await gotoHydrated(page);
    await page.locator(`${SECTION} [data-hand]`).evaluate(
      (el, hex) => {
        (el as HTMLElement).style.setProperty("--nail-color", hex);
      },
      shades.find((s) => s.id === defaultLook.shade)!.hex,
    );
    await option(page, "shade", "sky-french").click();
    const [base] = await paintedAt(page, [BASE]);
    const want = rgb(shades.find((s) => s.id === "sky-french")!.hex);
    for (const colour of base) {
      expect(distance(colour, want)).toBeGreaterThan(COLOUR_TOLERANCE);
    }
  });
});

test.describe("evidence screenshots", () => {
  for (const viewport of [
    DESKTOP,
    { width: 768, height: 1024 },
    MOBILE,
  ] as const) {
    test(`Shade studio at ${viewport.width}, default and a shared look`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      for (const [name, path] of [
        ["default", "/"],
        ["shared", `/${query(TEN_LOOKS[3])}`],
      ] as const) {
        await gotoHydrated(page, path);
        const file = `shade-studio-${viewport.width}-${name}`;
        const out = test.info().outputPath(`${file}.png`);
        // As in prices.spec.ts: the sticky header would be painted over it.
        await page.locator(SECTION).screenshot({
          path: out,
          style: "header, [data-bottombar] { visibility: hidden !important; }",
        });
        await test.info().attach(file, { path: out, contentType: "image/png" });
      }
    });
  }
});
