import { expect, test, type Locator, type Page } from "@playwright/test";
import sharp from "sharp";

import { NAIL_SHAPES } from "@/components/icons/nail-shapes";
import { copy } from "@/content/copy";
import {
  defaultLook,
  finishes,
  frenchBase,
  handFinishes,
  shades,
  shapes,
  type FinishId,
  type Look,
  type ShadeId,
  type ShapeId,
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
  tokenColour,
  waitForHydration,
} from "./helpers";

/**
 * Shade studio in the browser (T2.6): F10.1 and F10.3 for the hand, F10.2,
 * F10.4, F10.7, F10.8, F10.9; PRD §10, 24 Dec, J3 to J11; DS §3.3, §7.8 to
 * §7.10; brief §4.7. The static markup (groups, names, ids, the empty live
 * region, no shade data in JS) is covered by `tests/built-html.test.ts`; this
 * file checks what only a running page shows: the look after a pick, a load
 * or Back, the painted nails, the URL and history, focus and geometry.
 *
 * Labels, ids and colours come from `content/`, never typed. Nail colours are
 * read from single points inside the nails, far from any edge or text, so the
 * result does not depend on the platform's fonts.
 */

const SECTION = "#shade-studio";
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
const FINGERS = 5;

/** WCAG 2.5.5 and DS §7.8 to §7.10 (J11): every target is at least this. */
const MIN_TARGET_PX = 44;
/** Sub-pixel layout: positions that must not move, and edges. */
const LAYOUT_EPSILON_PX = 0.5;
/** Sizes and gaps from DS and the brief: 1 px either way. */
const SIZE_TOLERANCE_PX = 1;
/** F10.1. */
const PAINT_LIMIT_MS = 500;
/** Per channel, for a point inside a flat fill. */
const COLOUR_TOLERANCE = 8;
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

type Point = { x: number; y: number };
type NailBoxes = {
  box: { left: number; top: number; right: number; bottom: number };
  /** Per finger, `points` (nail frame) as positions inside the hand's box. */
  nails: Record<string, Point[]>;
};

/**
 * Where points of the 48 × 48 nail frame land on screen for all five nails,
 * through the visible frame's matrix and each nail's own transform. With a
 * path instead of points, 120 points along that outline.
 */
function nailPoints(
  hand: Element,
  { points, path }: { points?: Point[]; path?: string },
): NailBoxes {
  const frame = [
    ...hand.querySelectorAll<SVGSVGElement>("svg[viewBox]"),
  ].filter((svg) => getComputedStyle(svg).display !== "none");
  if (frame.length !== 1) throw new Error(`${frame.length} visible frames`);
  const use = frame[0].querySelector("use")!;
  const toScreen = use.getScreenCTM()!;
  let source = points ?? [];
  if (path) {
    const outline = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "path",
    );
    outline.setAttribute("d", path);
    const length = outline.getTotalLength();
    source = Array.from({ length: 120 }, (_, i) => {
      const { x, y } = outline.getPointAtLength((length * i) / 120);
      return { x, y };
    });
  }
  const r = hand.getBoundingClientRect();
  const nails: Record<string, Point[]> = {};
  for (const nail of hand.querySelectorAll<SVGUseElement>("[data-nail]")) {
    const place = nail.transform.baseVal.consolidate()!.matrix;
    nails[nail.dataset.nail!] = source.map(({ x, y }) => {
      const p = new DOMPoint(x, y)
        .matrixTransform(DOMMatrix.fromMatrix(place))
        .matrixTransform(toScreen);
      return { x: p.x - r.left, y: p.y - r.top };
    });
  }
  return {
    box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
    nails,
  };
}

type Rgb = readonly [number, number, number];
const rgb = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];
const distance = (a: Rgb, b: Rgb) =>
  Math.max(...a.map((channel, i) => Math.abs(channel - b[i])));

/**
 * The painted colour at `points` (nail frame) on each of the five nails, from
 * a screenshot of the viewport. Returns one list per point, thumb to little.
 */
async function paintedAt(page: Page, points: Point[]): Promise<Rgb[][]> {
  const hand = page.locator(`${SECTION} [data-hand]`);
  await hand.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await nextFrames(page);
  const { box, nails } = await hand.evaluate(nailPoints, { points });
  // The viewport, not the element: an element screenshot starts on a whole
  // pixel, up to 1 px off the hand's own fractional position.
  const png = await page.screenshot({
    style: "header, [data-bottombar] { visibility: hidden !important; }",
  });
  const { data, info } = await sharp(png)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const scale = info.width / page.viewportSize()!.width;
  const fingers = Object.values(nails);
  expect(fingers).toHaveLength(FINGERS);
  return points.map((_, i) =>
    fingers.map((nail) => {
      const x = Math.floor((box.left + nail[i].x) * scale);
      const y = Math.floor((box.top + nail[i].y) * scale);
      const at = (y * info.width + x) * info.channels;
      return [data[at], data[at + 1], data[at + 2]] as const;
    }),
  );
}

/** Flat polish near the cuticle, left of the gloss highlight. */
const BASE: Point = { x: 20, y: 34 };
/** Inside the French tip on all three shapes (smile centres 15.6 to 18.5). */
const TIP: Point = { x: 24, y: 12 };
/** Inside the square outline only: the tapered shapes are narrower here. */
const SQUARE_CORNER: Point = { x: 17, y: 12 };
/** Inside coffin; on almond's outline, which is a point here. Coffin only. */
const COFFIN_TIP: Point = { x: 21, y: 8.9 };
/** Halfway along the gloss highlight's path (DS §3.3). */
const HIGHLIGHT_MID: Point = { x: 28.9, y: 25.3 };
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
    const expectAll = (
      found: Rgb[],
      hex: string,
      message: string,
      tolerance = COLOUR_TOLERANCE,
    ) => {
      for (const [i, colour] of found.entries()) {
        expect(
          distance(colour, rgb(hex)),
          `${message}, nail ${i + 1}: rgb(${colour}) against ${hex}`,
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

    test("DS §3.3: the gloss highlight is cream at 60%, never the outline's ink", async ({
      page,
    }) => {
      // On the darkest shade cream and ink are furthest apart.
      const shade = shades.find((s) => s.id === "midnight-black")!;
      for (const { id: shape } of shapes) {
        await load(page, { shade: shade.id, shape, finish: "gloss" });
        const cream = (await tokenColour(page, "cream-100"))
          .match(/\d+/g)!
          .map(Number);
        const want = rgb(shade.hex).map(
          (c, i) => c + (cream[i] - c) * handFinishes.gloss.highlightOpacity,
        ) as unknown as Rgb;
        const [highlight] = await paintedAt(page, [HIGHLIGHT_MID]);
        for (const [i, colour] of highlight.entries()) {
          expect(
            distance(colour, want),
            `${shape}, nail ${i + 1}: rgb(${colour}) against rgb(${want})`,
          ).toBeLessThanOrEqual(GRADIENT_TOLERANCE);
        }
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
        const painted = (colours: Rgb[]) =>
          colours.map((c) => distance(c, rgb(shade.hex)) <= 40);
        expect(painted(corner), `${id}: square corner`).toEqual(
          Array(FINGERS).fill(id === "square"),
        );
        // The square's top edge runs through this point, so it says nothing there.
        if (id !== "square") {
          expect(painted(tip), `${id}: coffin tip`).toEqual(
            Array(FINGERS).fill(id === "coffin"),
          );
        }
      }
    });

    test("F10.3: chrome, cat-eye and French show on all five nails in every shape; gloss is flat", async ({
      page,
    }) => {
      const shade = shades.find((s) => s.id === "teal-cat-eye")!;
      for (const { id: shape } of shapes) {
        const band: Point = { x: 24, y: BAND_Y[shape] };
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
        expectAll(gloss.mid, shade.hex, `${shape} gloss middle`);

        const chrome = await read("chrome");
        for (const i of chrome.mid.keys()) {
          // A gradient: near its stops, and no longer flat.
          expect(
            distance(chrome.mid[i], rgb(shade.hex)),
            `${shape} chrome 35%, nail ${i + 1}`,
          ).toBeLessThanOrEqual(GRADIENT_TOLERANCE);
          expect(
            distance(chrome.dark[i], rgb(shade.chrome.shadow)),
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
        expectAll(french.base, frenchBase, `${shape} French base`);
        expectAll(french.tip, shade.hex, `${shape} French tip`);
      }
    });

    test("F10.1, J8: the new colour is painted at once, well within 500 ms, with nothing animated", async ({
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
}

/* ------------------------------------------------------------------------ */
/* Layout                                                                    */
/* ------------------------------------------------------------------------ */

/** Half of the nail's 1.25 px outline, which `non-scaling-stroke` keeps. */
const HALF_STROKE_PX = 0.625;

/** Nails whose outline, stroke included, leaves the hand's box or the page. */
function cropped({ box, nails }: NailBoxes, viewport: number): string[] {
  return Object.entries(nails).flatMap(([finger, points]) =>
    points.some(
      ({ x, y }) =>
        x - HALF_STROKE_PX < -LAYOUT_EPSILON_PX ||
        y - HALF_STROKE_PX < -LAYOUT_EPSILON_PX ||
        x + HALF_STROKE_PX > box.right - box.left + LAYOUT_EPSILON_PX ||
        y + HALF_STROKE_PX > box.bottom - box.top + LAYOUT_EPSILON_PX ||
        box.left + x + HALF_STROKE_PX > viewport,
    )
      ? [finger]
      : [],
  );
}

/** Section parts outside the viewport; the hand's lines are clipped by its box. */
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
        IDS.shade.length + IDS.shape.length + IDS.finish.length + 1,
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

/** Brief §4.7: a pick and its result are on screen together. */
for (const viewport of [DESKTOP, { width: 1024, height: 768 }, MOBILE]) {
  test(`the stage and the whole shade card fit one screen at ${viewport.width} × ${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await gotoHydrated(page);
    const { used, free } = await page.evaluate((selector) => {
      const rect = (s: string) =>
        document.querySelector(s)!.getBoundingClientRect();
      const bar = rect("[data-bottombar]").height;
      return {
        used:
          rect(`${selector} [data-look-group="shade"]`).bottom -
          rect(`${selector} [data-hand]`).top,
        free: innerHeight - rect("header").height - bar,
      };
    }, SECTION);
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
          IDS.shade.length + IDS.shape.length + IDS.finish.length,
        );
        for (const group of await section.locator("[data-look-group]").all()) {
          await expect(group).toBeHidden();
        }
        await expect(
          section.getByText(copy.shadeStudio.groupFinish, { exact: true }),
        ).toBeHidden();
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
