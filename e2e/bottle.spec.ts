import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";

import { copy } from "@/content/copy";
import {
  defaultLook,
  shades,
  type FinishId,
  type Shade,
  type ShadeId,
} from "@/content/shades";

import {
  DESKTOP,
  gotoHydrated,
  MOBILE,
  nextFrames,
  VIEWPORTS,
} from "./helpers";

/**
 * Shade studio, the 3D bottle (T4.4; F10.1, F10.3, F10.5, F10.6; N3; Tech §6;
 * DS §3.4; PRD §10, 28 Dec, J19).
 *
 * WebGL is drawn in software here, a few frames a second. Visitors in that
 * situation get the image, so `watchWebGL` names a GPU for the tests that need
 * the canvas. None of them waits for a frame rate or compares exact pixels:
 * - time comes from `page.clock`, stopped once the canvas is live, and jumps;
 * - "it draws" is a count of the page's own WebGL draw calls (`watchWebGL`);
 * - colours are the median of a patch of polish, matched to the nearest shade.
 */

const SECTION = "#shade-studio";
const NICHE = `${SECTION} [data-bottle-niche]`;
const CANVAS = `${NICHE} canvas`;
const IMAGE = `${NICHE} img`;
const HINT = `${SECTION} [data-drag-hint]`;

/** F10.6: how near the section must be before anything loads. */
const NEAR_PX = 200;
/** F10.1. */
const PAINT_LIMIT_MS = 500;
/** N3: the longest the automatic turn may last. */
const SPIN_LIMIT_MS = 5000;
/** How long a lost context may take to come back before the image shows. */
const RESTORE_LIMIT_MS = 3000;
/** Software WebGL compiles the glass in seconds, not milliseconds. */
const LIVE_TIMEOUT_MS = 30_000;
/**
 * `page.clock.pauseAt` jumps to a time that must still be ahead when the call
 * arrives, however slow the machine.
 */
const PAUSE_AHEAD_MS = 60_000;
/** Sub-pixel layout. */
const LAYOUT_EPSILON_PX = 0.5;
/** Mean difference per channel, 0 to 255: the same picture, and another one. */
const SAME = 0.5;
const CHANGED = 1.5;
/** How far, in RGB, the lit polish may be from its hex. */
const POLISH_LIMIT = 45;

type Watch = {
  /** WebGL 2 draw calls so far. */
  draws: number;
  contexts: WebGL2RenderingContext[];
  /** Sum of layout shifts. */
  shift: number;
};
type Watched = Window & { __webgl: Watch; __loss?: WEBGL_lose_context };

/** UNMASKED_RENDERER_WEBGL: the graphics card's name. */
const RENDERER = 37446;

/** Every page here that asks for the graphics card's name gets `name`. */
const nameGpu = (page: Page, name: string) =>
  page.addInitScript(
    ([key, value]) => {
      const proto = WebGL2RenderingContext.prototype;
      const { getParameter } = proto;
      proto.getParameter = function (this: WebGL2RenderingContext, what) {
        return what === key ? value : getParameter.call(this, what);
      };
    },
    [RENDERER, name] as const,
  );

/** Counts draw calls, contexts and layout shifts from the first script on. */
function countWebGL() {
  const watch: Watch = { draws: 0, contexts: [], shift: 0 };
  (window as unknown as Watched).__webgl = watch;
  const proto = WebGL2RenderingContext.prototype;
  for (const name of ["drawElements", "drawArrays"] as const) {
    const draw = proto[name] as (...args: number[]) => void;
    proto[name] = function (this: WebGL2RenderingContext, ...args: number[]) {
      watch.draws += 1;
      draw.apply(this, args);
    };
  }
  const { getContext } = HTMLCanvasElement.prototype;
  HTMLCanvasElement.prototype.getContext = function (
    this: HTMLCanvasElement,
    ...args: Parameters<typeof getContext>
  ) {
    const context = getContext.apply(this, args);
    if (
      context instanceof WebGL2RenderingContext &&
      !watch.contexts.includes(context)
    ) {
      watch.contexts.push(context);
    }
    return context;
  } as typeof getContext;
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      watch.shift += (entry as unknown as { value: number }).value;
    }
  }).observe({ type: "layout-shift", buffered: true });
}

async function watchWebGL(page: Page) {
  await nameGpu(page, "A graphics card");
  await page.addInitScript(countWebGL);
}

const watched = (page: Page) =>
  page.evaluate(() => {
    const { draws, contexts, shift } = (window as unknown as Watched).__webgl;
    return { draws, contexts: contexts.length, shift };
  });

/** Scrolls, without a glide, so that `selector` is `where` in the viewport. */
const show = (page: Page, selector = NICHE) =>
  page
    .locator(selector)
    .evaluate((el) =>
      el.scrollIntoView({ behavior: "instant", block: "center" }),
    );

const toTop = (page: Page) =>
  page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));

/**
 * Waits until the canvas is in or out of view. The scene watches the same
 * canvas and is told first, so it knows by then.
 */
const inView = (page: Page, want: boolean) =>
  page.locator(CANVAS).evaluate(
    (canvas, visible) =>
      new Promise<void>((resolve) => {
        new IntersectionObserver(([entry], observer) => {
          if (entry.isIntersecting !== visible) return;
          observer.disconnect();
          resolve();
        }).observe(canvas);
      }),
    want,
  );

const pick = (page: Page, id: ShadeId | FinishId) =>
  page
    .locator(`${SECTION} [data-look-option="${id}"]`)
    .evaluate((button) => (button as HTMLElement).click());

/** The first frame is on screen: only then does the hint have its text. */
const live = (page: Page) =>
  expect(page.locator(HINT)).toHaveText(copy.shadeStudio.dragHint, {
    timeout: LIVE_TIMEOUT_MS,
  });

/** Puts the section's top `px` below the viewport. */
const away = (page: Page, px: number) =>
  page.locator(SECTION).evaluate((el, gap) => {
    const { top } = el.getBoundingClientRect();
    window.scrollBy({ top: top - innerHeight - gap, behavior: "instant" });
  }, px);

/**
 * Opens the page with a live canvas in view and the page's clock stopped. The
 * clock stops before the canvas comes into view, so at the return the
 * automatic turn is about to start, however slow the machine.
 */
async function openLive(page: Page, path = "/") {
  await watchWebGL(page);
  await page.clock.install();
  await gotoHydrated(page, path);
  await away(page, NEAR_PX / 2);
  await live(page);
  const now = await page.evaluate(() => Date.now());
  await page.clock.pauseAt(now + PAUSE_AHEAD_MS);
  await show(page);
  await inView(page, true);
  await page.clock.runFor(50);
}

/** Jumps ahead, then lets the frames that are now due be drawn. */
async function pass(page: Page, ms: number) {
  await page.clock.fastForward(ms);
  await page.clock.runFor(50);
}

/** Past the automatic turn, so that only the test moves the bottle. */
const settle = (page: Page) => pass(page, SPIN_LIMIT_MS);

type Picture = { data: Buffer; width: number; height: number };

/** The niche as it is drawn now, once the canvas has faded in (CSS time). */
async function picture(page: Page): Promise<Picture> {
  await page
    .locator(NICHE)
    .evaluate((el) =>
      Promise.allSettled(
        el.getAnimations({ subtree: true }).map(({ finished }) => finished),
      ),
    );
  const { data, info } = await sharp(await page.locator(NICHE).screenshot())
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/** Mean difference per channel between two pictures. */
function difference(a: Picture, b: Picture): number {
  expect([a.width, a.height]).toEqual([b.width, b.height]);
  let sum = 0;
  for (let i = 0; i < a.data.length; i += 1) {
    sum += Math.abs(a.data[i] - b.data[i]);
  }
  return sum / a.data.length;
}

/**
 * The polish on the bottle's front: `from` and `to` as parts of the height,
 * `left` and `right` as parts of the width.
 */
function polishAt(
  { data, width, height }: Picture,
  from: number,
  to: number,
  left = 0.5,
  right = 0.6,
): number[] {
  const channels: number[][] = [[], [], []];
  for (let y = Math.round(height * from); y < height * to; y += 1) {
    for (let x = Math.round(width * left); x < width * right; x += 1) {
      for (const c of [0, 1, 2])
        channels[c].push(data[(y * width + x) * 3 + c]);
    }
  }
  return channels.map(
    (values) => values.sort((a, b) => a - b)[values.length >> 1],
  );
}

/** How far a colour is from a hex. */
const far = (colour: number[], hex: string) =>
  Math.hypot(
    ...colour.map((v, c) => v - parseInt(hex.slice(1 + c * 2, 3 + c * 2), 16)),
  );

/** The shade nearest to the polish on the bottle's front. */
function nearestShade(shown: Picture): ShadeId {
  const colour = polishAt(shown, 0.66, 0.74);
  return [...shades].sort((a, b) => far(colour, a.hex) - far(colour, b.hex))[0]
    .id;
}

const altOf = (id: ShadeId) =>
  copy.shadeStudio.bottleAlt.replace(
    "{shade}",
    shades.find((shade) => shade.id === id)!.name,
  );

/** The static image for `id` is shown and nothing of the canvas is left. */
async function expectImage(page: Page, id: ShadeId) {
  const image = page
    .locator(SECTION)
    .getByRole("img", { name: altOf(id), exact: true });
  await expect(image).toBeVisible();
  await expect(image).toHaveAttribute("src", `/images/bottle-${id}-640.avif`);
  await expect(image).toHaveAttribute("width", "640");
  await expect(image).toHaveAttribute("height", "800");
  await expect
    .poll(() => image.evaluate((el) => (el as HTMLImageElement).naturalWidth))
    .toBe(640);
  await expect(page.locator(CANVAS)).toHaveCount(0);
  await expect(page.locator(HINT)).toHaveText("");
}

for (const viewport of VIEWPORTS) {
  test(`F10.6, J19 at ${viewport.width}: nothing loads or draws until the section is ${NEAR_PX} px away; then the canvas and its hint appear and nothing moves`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await watchWebGL(page);
    const late: string[] = [];
    await gotoHydrated(page);
    page.on("request", (request) => {
      if (/\/_next\/.*\.js|\/images\/bottle-/.test(request.url())) {
        late.push(request.url());
      }
    });
    await away(page, NEAR_PX + 20);
    await nextFrames(page, 10);
    expect(late).toEqual([]);
    expect((await watched(page)).contexts).toBe(0);
    await expect(page.locator(`${NICHE} > *`)).toHaveCount(1);

    await away(page, NEAR_PX - 20);
    await live(page);
    expect(late.length).toBeGreaterThan(0);
    expect(late.filter((url) => url.includes("/images/"))).toEqual([]);

    await show(page);
    await nextFrames(page);
    const boxes = await page.evaluate(
      ([niche, canvas, hint, section]) => {
        const box = (el: Element | Range) => {
          const { left, top, right, bottom } = el.getBoundingClientRect();
          return { left, top, right, bottom };
        };
        const range = document.createRange();
        range.selectNodeContents(document.querySelector(hint)!);
        return {
          niche: box(document.querySelector(niche)!),
          canvas: box(document.querySelector(canvas)!),
          hint: box(range),
          lines: range.getClientRects().length,
          intro: box(document.querySelector(`${section} p.text-lead`)!),
          card: box(
            document.querySelector(`${section} [data-look-group="shade"]`)!,
          ),
          hidden: document.querySelector(canvas)!.closest("[aria-hidden=true]")
            ? "yes"
            : "no",
        };
      },
      [NICHE, CANVAS, HINT, SECTION] as const,
    );
    const { niche, canvas, hint, intro, card } = boxes;
    for (const side of ["left", "top", "right", "bottom"] as const) {
      expect(
        Math.abs(canvas[side] - niche[side]),
        `canvas ${side}`,
      ).toBeLessThanOrEqual(1);
    }
    expect(boxes.hidden, "the canvas is hidden from screen readers").toBe(
      "yes",
    );
    expect(Math.abs(hint.left - niche.left)).toBeLessThanOrEqual(1);
    if (viewport.width < 768) {
      expect(boxes.lines).toBe(2);
      expect(hint.top).toBeGreaterThan(intro.bottom);
      expect(hint.bottom).toBeLessThanOrEqual(niche.top);
    } else {
      expect(boxes.lines).toBe(1);
      expect(hint.top).toBeGreaterThanOrEqual(niche.bottom);
      expect(hint.bottom).toBeLessThanOrEqual(card.top);
    }

    // The same page without the canvas has the niche in the same place.
    const top = await page
      .locator(NICHE)
      .evaluate((el) => el.getBoundingClientRect().top + scrollY);
    const { shift } = await watched(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator(CANVAS)).toHaveCount(0);
    expect(
      Math.abs(
        (await page
          .locator(NICHE)
          .evaluate((el) => el.getBoundingClientRect().top + scrollY)) - top,
      ),
    ).toBeLessThanOrEqual(LAYOUT_EPSILON_PX);
    // Fonts may shift a cold page a little; the bottle adds nothing to it.
    expect((await watched(page)).shift).toBe(shift);
    expect(shift).toBeLessThan(0.01);
  });
}

test("N3, F10.6: the bottle turns by itself once, for 5 s at most; at rest and off-screen nothing is drawn", async ({
  page,
}) => {
  await page.setViewportSize(MOBILE);
  await openLive(page);
  const start = await picture(page);
  await pass(page, SPIN_LIMIT_MS / 2);
  expect(difference(start, await picture(page)), "it turns").toBeGreaterThan(
    CHANGED,
  );
  await pass(page, SPIN_LIMIT_MS / 2);
  const rest = await picture(page);
  const { draws } = await watched(page);
  expect(draws).toBeGreaterThan(0);
  await page.clock.runFor(2000);
  expect((await watched(page)).draws, "at rest").toBe(draws);

  // Out of view even a new colour waits; back in view it is there, at rest.
  await toTop(page);
  await inView(page, false);
  await pick(page, "sky-french");
  await page.clock.runFor(1000);
  expect((await watched(page)).draws, "off-screen").toBe(draws);
  await show(page);
  await expect
    .poll(async () => {
      await page.clock.runFor(100);
      return (await watched(page)).draws;
    })
    .toBeGreaterThan(draws);
  expect(nearestShade(await picture(page))).toBe("sky-french");
  await pick(page, defaultLook.shade);
  await pass(page, PAINT_LIMIT_MS);
  expect(difference(rest, await picture(page)), "no second turn").toBeLessThan(
    SAME,
  );
});

test("F10.1, F10.3: a pick recolours the bottle within 500 ms; chrome and cat-eye look different, French is gloss, the ombre runs as on its swatch", async ({
  page,
}) => {
  test.slow();
  await page.setViewportSize(DESKTOP);
  await openLive(page, "/?shade=cherry");
  await settle(page);
  expect(nearestShade(await picture(page)), "from the URL").toBe("cherry");

  for (const id of ["teal-cat-eye", "neon-pink", "sky-french"] as const) {
    const before = await picture(page);
    await pick(page, id);
    await pass(page, PAINT_LIMIT_MS / 5);
    const early = await picture(page);
    await pass(page, (PAINT_LIMIT_MS * 4) / 5 - 100);
    const done = await picture(page);
    expect(nearestShade(done)).toBe(id);
    expect(difference(early, before), "it fades").toBeGreaterThan(0);
    expect(difference(early, done), "it fades").toBeGreaterThan(CHANGED);
    await pass(page, 1000);
    expect(difference(done, await picture(page)), "and stays").toBeLessThan(
      SAME,
    );
  }

  const looks = {} as Record<FinishId, Picture>;
  for (const id of ["gloss", "chrome", "cat-eye", "french"] as const) {
    await pick(page, id);
    await pass(page, PAINT_LIMIT_MS);
    looks[id] = await picture(page);
  }
  expect(difference(looks.gloss, looks.chrome)).toBeGreaterThan(CHANGED);
  expect(difference(looks.gloss, looks["cat-eye"])).toBeGreaterThan(CHANGED);
  expect(difference(looks.chrome, looks["cat-eye"])).toBeGreaterThan(CHANGED);
  expect(difference(looks.gloss, looks.french)).toBeLessThan(SAME);

  // As on its swatch: the light `gradientFrom` on top, `hex` at the bottom.
  const ombre: Shade = shades.find(({ id }) => id === "peach-ombre")!;
  await pick(page, "peach-ombre");
  for (const finish of ["gloss", "cat-eye"] as const) {
    await pick(page, finish);
    await pass(page, PAINT_LIMIT_MS);
    const shown = await picture(page);
    const [top, bottom] = [
      polishAt(shown, 0.56, 0.6),
      polishAt(shown, 0.76, 0.8),
    ];
    expect(far(top, ombre.gradientFrom!)).toBeLessThan(far(top, ombre.hex));
    expect(far(bottom, ombre.hex)).toBeLessThan(
      far(bottom, ombre.gradientFrom!),
    );
  }
});

test("F10.1: each of the ten shades shows its own colour on the hand and in the bottle", async ({
  page,
}) => {
  test.slow();
  await page.setViewportSize(DESKTOP);
  await openLive(page);
  await settle(page);
  for (const shade of shades) {
    const { id } = shade;
    const { hex, gradientFrom }: Shade = shade;
    await pick(page, id);
    await pass(page, PAINT_LIMIT_MS);
    const nail = await page
      .locator(`${SECTION} [data-hand]`)
      .evaluate((el) =>
        getComputedStyle(el).getPropertyValue("--nail-color").trim(),
      );
    expect(nail.toUpperCase(), `${id} on the hand`).toBe(hex);
    // An ombre is its hex only at the bottom.
    const shown = await picture(page);
    const colour = gradientFrom
      ? polishAt(shown, 0.76, 0.8)
      : polishAt(shown, 0.66, 0.74);
    expect(far(colour, hex), `${id} in the bottle`).toBeLessThan(POLISH_LIMIT);
  }
});

/** A pointer drag across the niche in small steps, clock ticking along. */
async function drag(page: Page, dx: number, dy: number) {
  const box = (await page.locator(NICHE).boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 6 });
  await page.mouse.up();
  await pass(page, 1000);
}

test("brief §7.3: a drag turns the bottle and it stays there; the wheel over it scrolls the page", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await openLive(page);
  await settle(page);
  const before = await picture(page);
  await drag(page, 60, 0);
  const turned = await picture(page);
  expect(difference(before, turned)).toBeGreaterThan(CHANGED);
  await pass(page, 2 * SPIN_LIMIT_MS);
  expect(difference(turned, await picture(page))).toBeLessThan(SAME);
  // Up and down, the bottle tips only so far: a second long drag adds nothing.
  await drag(page, 0, 180);
  const tipped = await picture(page);
  expect(difference(turned, tipped)).toBeGreaterThan(CHANGED);
  await drag(page, 0, 180);
  expect(difference(tipped, await picture(page))).toBeLessThan(SAME);

  const y = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 200);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(y);
});

test("J19: no lamp washes out the polish when the bottle is turned", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await openLive(page, "/?shade=midnight-black");
  await settle(page);
  const { width } = (await page.locator(NICHE).boundingBox())!;
  const { hex } = shades.find(({ id }) => id === "midnight-black")!;
  const degrees = (angle: number) => (angle / 180) * width;

  // Both sides at 45°, each facing a side lamp.
  await drag(page, degrees(30), 0);
  const corner = await picture(page);
  for (const [left, right] of [
    [0.32, 0.42],
    [0.6, 0.68],
  ]) {
    expect(far(polishAt(corner, 0.62, 0.74, left, right), hex)).toBeLessThan(
      POLISH_LIMIT,
    );
  }
  // At eye level with the front towards the key light, the brightest one.
  await drag(page, degrees(25), -width / 2);
  const front = await picture(page);
  expect(far(polishAt(front, 0.62, 0.74, 0.34, 0.48), hex)).toBeLessThan(
    POLISH_LIMIT,
  );
});

test("N3: a drag during the automatic turn ends it for good", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await openLive(page);
  await pass(page, SPIN_LIMIT_MS / 4);
  await drag(page, 40, 0);
  const taken = await picture(page);
  await pass(page, SPIN_LIMIT_MS);
  expect(difference(taken, await picture(page))).toBeLessThan(SAME);
});

test("Tech §6: a live canvas follows the niche when the window is resized", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await openLive(page);
  await settle(page);
  for (const viewport of [MOBILE, DESKTOP]) {
    await page.setViewportSize(viewport);
    await show(page);
    // One pixel per CSS px: the tests run on a 1x screen.
    await expect
      .poll(
        () =>
          page.evaluate(
            ([niche, canvas]) => {
              const box = document.querySelector(niche)!;
              const live = document.querySelector<HTMLCanvasElement>(canvas)!;
              return Math.max(
                Math.abs(live.clientWidth - box.clientWidth),
                Math.abs(live.clientHeight - box.clientHeight),
                Math.abs(live.width - box.clientWidth),
              );
            },
            [NICHE, CANVAS] as const,
          ),
        `the canvas at ${viewport.width}`,
      )
      .toBeLessThanOrEqual(1);
    await inView(page, true);
    await page.clock.runFor(100);
    expect(nearestShade(await picture(page))).toBe(defaultLook.shade);
  }
});

test.describe("touch", () => {
  test.use({ viewport: MOBILE, hasTouch: true, isMobile: true });

  test("brief §7.3: a sideways drag turns the bottle and the page stays; a vertical swipe scrolls the page and the bottle stays", async ({
    page,
  }) => {
    await openLive(page);
    await settle(page);
    await page.evaluate(() => {
      const w = window as unknown as { __ends: string[] };
      w.__ends = [];
      for (const type of ["pointerup", "pointercancel"]) {
        addEventListener(type, () => w.__ends.push(type));
      }
    });
    const ends = () =>
      page.evaluate(() => (window as unknown as { __ends: string[] }).__ends);
    const scroll = () => page.evaluate(() => scrollY);

    // Through the browser's own input pipeline, so `touch-action` counts.
    const cdp = await page.context().newCDPSession(page);
    const swipe = async (dx: number, dy: number) => {
      const box = (await page.locator(NICHE).boundingBox())!;
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
      const send = (
        type: "touchStart" | "touchMove" | "touchEnd",
        ...touchPoints: { x: number; y: number }[]
      ) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
      await send("touchStart", { x: x - dx / 2, y: y - dy / 2 });
      for (let i = 1; i <= 8; i += 1) {
        await send("touchMove", {
          x: x + dx * (i / 8 - 0.5),
          y: y + dy * (i / 8 - 0.5),
        });
      }
      await send("touchEnd");
    };

    const [y, before] = [await scroll(), await picture(page)];
    await swipe(60, 0);
    await expect.poll(ends).toEqual(["pointerup"]);
    await pass(page, 1000);
    const turned = await picture(page);
    expect(difference(before, turned), "it turns").toBeGreaterThan(CHANGED);
    expect(await scroll(), "the page stays").toBe(y);

    await swipe(0, -120);
    await expect.poll(ends).toEqual(["pointerup", "pointercancel"]);
    await expect.poll(scroll, "the page scrolls").toBeGreaterThan(y);
    await show(page);
    await pass(page, 1000);
    expect(
      difference(turned, await picture(page)),
      "the bottle stays",
    ).toBeLessThan(SAME);
  });
});

/** F10.5: every reason to show the image that is known before the canvas. */
const STILL: Record<string, (page: Page) => Promise<unknown>> = {
  "reduced motion": (page) => page.emulateMedia({ reducedMotion: "reduce" }),
  "no WebGL": (page) =>
    page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    }),
  "WebGL without a graphics card": (page) => nameGpu(page, "SwiftShader"),
  "2 GB of memory": (page) =>
    page.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, "deviceMemory", { value: 2 });
    }),
  "save-data": (page) =>
    page.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, "connection", {
        value: { saveData: true },
      });
    }),
};

for (const [reason, prepare] of Object.entries(STILL)) {
  test(`F10.5: with ${reason} the image is shown, only the one needed is loaded, and a pick swaps it`, async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE);
    await nameGpu(page, "A graphics card");
    await prepare(page);
    const images: string[] = [];
    page.on("request", (request) => {
      const { pathname } = new URL(request.url());
      if (pathname.startsWith("/images/bottle-")) images.push(pathname);
    });
    await gotoHydrated(page);
    expect(images, "nothing before the section is near").toEqual([]);
    const scripts: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "script") scripts.push(request.url());
    });
    await show(page);
    await expectImage(page, defaultLook.shade);
    await pick(page, "peach-ombre");
    await expectImage(page, "peach-ombre");
    expect(images).toEqual(
      [defaultLook.shade, "peach-ombre"].map(
        (id) => `/images/bottle-${id}-640.avif`,
      ),
    );
    expect(scripts, "the 3D code is not downloaded").toEqual([]);
  });
}

test("F10.5: a 3D download that fails shows the image", async ({ page }) => {
  await page.setViewportSize(MOBILE);
  await nameGpu(page, "A graphics card");
  await gotoHydrated(page);
  await page.route(/\/_next\/.*\.js/, (route) => route.abort());
  await show(page);
  await expectImage(page, defaultLook.shade);
});

test("F10.5: reduced motion switched on during the visit swaps the canvas for the image, and back", async ({
  page,
}) => {
  await page.setViewportSize(MOBILE);
  await watchWebGL(page);
  await gotoHydrated(page);
  await show(page);
  await live(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expectImage(page, defaultLook.shade);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await live(page);
  await expect(page.locator(IMAGE)).toHaveCount(0);
});

test("F10.5: a lost WebGL context comes back on a new canvas; one that does not is replaced by the image", async ({
  page,
}) => {
  await page.setViewportSize(MOBILE);
  await openLive(page);
  await settle(page);
  const before = await picture(page);
  /** Loses the context of the canvas on the page, for `restore` to give back. */
  const lose = () =>
    page.evaluate(async () => {
      const w = window as unknown as Watched;
      const gl = w.__webgl.contexts.findLast(
        ({ canvas }) => (canvas as HTMLCanvasElement).isConnected,
      )!;
      w.__loss = gl.getExtension("WEBGL_lose_context")!;
      const lost = new Promise((done) =>
        gl.canvas.addEventListener("webglcontextlost", done, { once: true }),
      );
      w.__loss.loseContext();
      await lost;
    });
  const restore = () =>
    page.evaluate(() =>
      (window as unknown as Watched).__loss!.restoreContext(),
    );

  const { contexts } = await watched(page);
  await lose();
  await expect(page.locator(HINT), "nothing to drag").toHaveText("");
  await restore();
  await expect
    .poll(async () => (await watched(page)).contexts)
    .toBe(contexts + 1);
  // The old canvas is gone, so this is the new one, faded in.
  await expect
    .poll(
      async () => {
        await page.clock.runFor(100);
        return difference(before, await picture(page));
      },
      { timeout: LIVE_TIMEOUT_MS },
    )
    .toBeLessThan(SAME);
  await live(page);
  await pass(page, RESTORE_LIMIT_MS);
  await expect(page.locator(CANVAS), "it stays").toHaveCount(1);

  await lose();
  await pass(page, RESTORE_LIMIT_MS);
  await expectImage(page, defaultLook.shade);
});
