import { readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";

import { copy } from "@/content/copy";

import {
  DESKTOP,
  MOBILE,
  VIEWPORTS,
  gotoHydrated,
  nextFrames,
  settled,
  toTop,
} from "./helpers";

/**
 * The hero video (T4.2): F12.1 to F12.3; PRD §10, 28 Dec, J20; brief §4.2; DS
 * §7.5. The static markup, a poster and no `<video>` or button, is covered by
 * `tests/built-html.test.ts`; this file checks what only a running page shows:
 * which file is fetched, when it plays and what the button says.
 *
 * Playback is read from the `<video>` element itself, never timed.
 */

const ROOT = "[data-hero-video]";
const video = (page: Page) => page.locator(`${ROOT} video`);
const button = (page: Page) => page.locator(`${ROOT} button`);
const labelled = (page: Page, name: string) =>
  page.locator(ROOT).getByRole("button", { name, exact: true });
const PAUSE = copy.hero.pause;
const PLAY = copy.hero.play;

/** DS §7.5. */
const TARGET_PX = 44;

/** Every video file the page asks for, from now on. */
function watchVideo(page: Page): string[] {
  const files: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (/\.(webm|mp4)$/.test(pathname)) files.push(pathname);
  });
  return files;
}

const paused = (page: Page) =>
  video(page).evaluate((el) => (el as HTMLVideoElement).paused);

/** It is on show and its time moves on. */
async function expectPlaying(page: Page) {
  await expect(labelled(page, PAUSE)).toBeVisible();
  await expect(video(page)).toHaveCSS("opacity", "1");
  const time = () =>
    video(page).evaluate((el) => (el as HTMLVideoElement).currentTime);
  const from = await time();
  await expect.poll(time).not.toBe(from);
  expect(await paused(page)).toBe(false);
}

/** Only the poster: nothing to play, nothing to press. */
async function expectPosterOnly(page: Page) {
  await expect(video(page)).toHaveCount(0);
  await expect(button(page)).toHaveCount(0);
  await expect(page.locator("[data-hero-media] picture img")).toBeVisible();
}

/** With the wheel, which leaves the focus where it is. */
async function wheelAway(page: Page) {
  await page.mouse.move(100, 200);
  await page.mouse.wheel(0, 3000);
  await expect(page.locator(ROOT)).not.toBeInViewport();
  await nextFrames(page, 5);
}
async function wheelBack(page: Page) {
  await page.mouse.wheel(0, -9000);
  await expect(button(page)).toBeInViewport({ ratio: 1 });
  await nextFrames(page, 10);
}

const heroOut = (page: Page) =>
  page.evaluate(() =>
    document
      .getElementById("visit")!
      .scrollIntoView({ block: "center", behavior: "instant" }),
  );

test.describe("F12.1: one file, for the shape of the screen", () => {
  for (const [name, viewport, file] of [
    ["portrait phone", MOBILE, "mobile"],
    ["landscape phone", { width: 667, height: 375 }, "desktop"],
    ["portrait tablet", { width: 820, height: 1180 }, "desktop"],
    ["desktop", DESKTOP, "desktop"],
  ] as const) {
    test(`${name}, ${viewport.width} × ${viewport.height}: hero-${file}, the poster's own crop`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      const files = watchVideo(page);
      await gotoHydrated(page);
      await expectPlaying(page);
      expect([...new Set(files)]).toEqual([`/video/hero-${file}.webm`]);
      expect(
        await video(page)
          .locator("source")
          .evaluateAll((sources) =>
            sources.map((el) => [
              el.getAttribute("src"),
              (el as HTMLSourceElement).type,
            ]),
          ),
      ).toEqual([
        [`/video/hero-${file}.webm`, "video/webm"],
        [`/video/hero-${file}.mp4`, "video/mp4"],
      ]);
      const state = await page.evaluate((root) => {
        const el = document.querySelector<HTMLVideoElement>(`${root} video`)!;
        const poster = document.querySelector("[data-hero-media] img")!;
        const box = (e: Element) => {
          const { x, y, width, height } = e.getBoundingClientRect();
          return [x, y, width, height].map(Math.round);
        };
        const crop = (e: Element) => {
          const { objectFit, objectPosition } = getComputedStyle(e);
          return [objectFit, objectPosition];
        };
        return {
          muted: el.muted,
          loop: el.loop,
          inline: el.playsInline,
          hidden: el.getAttribute("aria-hidden"),
          sameBox: String(box(el)) === String(box(poster)),
          sameCrop: String(crop(el)) === String(crop(poster)),
        };
      }, ROOT);
      expect(state).toEqual({
        muted: true,
        loop: true,
        inline: true,
        hidden: "true",
        sameBox: true,
        sameCrop: true,
      });
    });
  }

  test("turning the phone changes the file; the other one was never fetched before", async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE);
    const files = watchVideo(page);
    await gotoHydrated(page);
    await expectPlaying(page);
    expect([...new Set(files)]).toEqual(["/video/hero-mobile.webm"]);
    await page.setViewportSize({ width: 667, height: 375 });
    await expect(video(page).locator("source").first()).toHaveAttribute(
      "src",
      "/video/hero-desktop.webm",
    );
    await expectPlaying(page);
  });

  test("F12.2: turning the phone keeps the button and the focus on it; it goes when the other file cannot load", async ({
    page,
  }) => {
    const LANDSCAPE = { width: 667, height: 375 };
    await page.setViewportSize(MOBILE);
    await gotoHydrated(page);
    await expectPlaying(page);
    await button(page).focus();
    const pressed = (await button(page).elementHandle())!;
    const source = video(page).locator("source").first();
    for (const [size, file] of [
      [LANDSCAPE, "desktop"],
      [MOBILE, "mobile"],
    ] as const) {
      await page.setViewportSize(size);
      await expect(source).toHaveAttribute("src", `/video/hero-${file}.webm`);
      await expectPlaying(page);
      expect(
        await pressed.evaluate((el) => el === document.activeElement),
        file,
      ).toBe(true);
    }

    await page.route(/hero-desktop\.(webm|mp4)$/, (route) => route.abort());
    await page.setViewportSize(LANDSCAPE);
    await expectPosterOnly(page);
    await page.setViewportSize(MOBILE);
    await expectPlaying(page);
  });
});

/**
 * Where the drop lands in the mobile video, as parts of its frame: the peak of
 * the splash and the lower edge of the puddle, left and right end. It is there
 * from 3.7 s to the end. `CAP_TOP` is the highest point of the cap.
 */
const LANDING = { left: 0.63, right: 0.82, top: 0.435, bottom: 0.485 };
const PUDDLE = { x: 0.725, y: 0.473 };
const LANDED_SECONDS = 4;
const CAP_TOP = 0.062;

for (const viewport of [MOBILE, { width: 390, height: 664 }]) {
  test(`J21: on a phone, ${viewport.width} × ${viewport.height}, the drop lands and splashes above the card, under the whole cap`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await gotoHydrated(page);
    await expectPlaying(page);
    // Rate 0 holds the frame without a pause, so the button stays the same.
    const at = await video(page).evaluate(
      async (node, { landing, puddle, seconds, cap }) => {
        const el = node as HTMLVideoElement;
        el.playbackRate = 0;
        await new Promise((resolve) => {
          el.onseeked = resolve;
          el.currentTime = seconds;
        });
        const box = el.getBoundingClientRect();
        const scale = Math.max(
          box.width / el.videoWidth,
          box.height / el.videoHeight,
        );
        const [x, y] = getComputedStyle(el).objectPosition.split(" ");
        const start = (value: string, free: number) =>
          value.endsWith("%")
            ? (free * parseFloat(value)) / 100
            : parseFloat(value);
        const width = el.videoWidth * scale;
        const height = el.videoHeight * scale;
        const left = box.left + start(x, box.width - width);
        const top = box.top + start(y, box.height - height);
        const onTop = (px: number, py: number) =>
          document.elementFromPoint(left + px * width, top + py * height) ===
          el;
        return {
          capBelowEdge: top + cap * height - box.top,
          covered: [landing.left, landing.right].flatMap((px) =>
            [landing.top, landing.bottom]
              .filter((py) => !onTop(px, py))
              .map((py) => `${px}, ${py}`),
          ),
          puddle: {
            x: Math.round(left + puddle.x * width),
            y: Math.round(top + puddle.y * height),
          },
        };
      },
      {
        landing: LANDING,
        puddle: PUDDLE,
        seconds: LANDED_SECONDS,
        cap: CAP_TOP,
      },
    );
    expect(at.covered, "corners of the splash under the card").toEqual([]);
    expect(at.capBelowEdge, "the cap is whole").toBeGreaterThan(0);
    // What the visitor sees there is polish, not marble.
    await expect
      .poll(async () => {
        const shot = await page.screenshot({
          clip: { ...at.puddle, width: 2, height: 2 },
        });
        const [red, green] = await sharp(shot).removeAlpha().raw().toBuffer();
        return red - green;
      })
      .toBeGreaterThan(80);
  });
}

/**
 * The MP4 is there for browsers that cannot play the WebM (iPhones before iOS
 * 17.4). Its address answers with the WebM's bytes, so a browser without H.264
 * can run this too: what counts is that the second source is tried.
 */
for (const [why, block] of [
  [
    "is missing",
    (page: Page) =>
      page.route(/\.webm$/, (route) => route.fulfill({ status: 404 })),
  ],
  [
    "is a type the browser does not know",
    (page: Page) =>
      page.addInitScript(() => {
        const { setAttribute } = Element.prototype;
        Element.prototype.setAttribute = function (name, value) {
          const unknown = name === "type" && value === "video/webm";
          setAttribute.call(this, name, unknown ? "video/unknown" : value);
        };
      }),
  ],
] as const) {
  test(`F12.1: when the WebM ${why}, the MP4 plays`, async ({ page }) => {
    const body = readFileSync(join("public", "video", "hero-desktop.webm"));
    await page.setViewportSize(DESKTOP);
    await page.route(/\.mp4$/, (route) =>
      route.fulfill({ contentType: "video/mp4", body }),
    );
    await block(page);
    const files = watchVideo(page);
    await gotoHydrated(page);
    await expect
      .poll(() => files, "the MP4 is asked for")
      .toContain("/video/hero-desktop.mp4");
    await expectPlaying(page);
    expect(
      await video(page).evaluate((el) => (el as HTMLVideoElement).currentSrc),
    ).toMatch(/hero-desktop\.mp4$/);
  });
}

for (const viewport of VIEWPORTS) {
  test.describe(`the pause and play button at ${viewport.width}`, () => {
    test.use({ viewport });

    test("F12.2: by mouse and by keyboard it stops and starts the video, and its label says what it does next", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await expectPlaying(page);
      const box = (await button(page).boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(TARGET_PX);
      expect(box.height).toBeGreaterThanOrEqual(TARGET_PX);
      await expect(button(page)).toBeInViewport({ ratio: 1 });

      await button(page).click();
      await expect(labelled(page, PLAY)).toBeVisible();
      expect(await paused(page)).toBe(true);
      await button(page).click();
      await expectPlaying(page);

      await button(page).focus();
      for (const key of ["Enter", "Space"]) {
        await page.keyboard.press(key);
        await expect(labelled(page, PLAY)).toBeFocused();
        expect(await paused(page), key).toBe(true);
        await page.keyboard.press(key);
        await expect(labelled(page, PAUSE)).toBeFocused();
        await expect.poll(() => paused(page), { message: key }).toBe(false);
      }
    });

    test("J20: off-screen it pauses, back in view it goes on", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await expectPlaying(page);
      await heroOut(page);
      await expect.poll(() => paused(page)).toBe(true);
      // Not the visitor's pause, so the button does not turn into Play.
      await expect(labelled(page, PAUSE)).toHaveCount(1);
      await toTop(page);
      await expectPlaying(page);
    });

    test("J20: a video the visitor paused never starts by itself", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await expectPlaying(page);
      await button(page).click();
      await expect(labelled(page, PLAY)).toBeVisible();
      await heroOut(page);
      await nextFrames(page, 5);
      await toTop(page);
      await nextFrames(page, 10);
      expect(await paused(page)).toBe(true);
      await expect(labelled(page, PLAY)).toBeVisible();
      // Reduced motion on and off mounts a new video: still paused.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expectPosterOnly(page);
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await expect(labelled(page, PLAY)).toBeVisible();
      expect(await paused(page)).toBe(true);
      await button(page).click();
      await expectPlaying(page);
    });

    test("F12.2, J20: a press while the hero is off-screen counts once it is back, and the button never sticks", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await expectPlaying(page);
      await button(page).focus();

      await wheelAway(page);
      expect(await paused(page)).toBe(true);
      await page.keyboard.press("Space");
      await expect(labelled(page, PLAY)).toBeFocused();
      await wheelBack(page);
      expect(await paused(page), "stopped off-screen").toBe(true);
      await expect(labelled(page, PLAY)).toBeFocused();
      await page.keyboard.press("Space");
      await expectPlaying(page);

      await page.keyboard.press("Space");
      await expect(labelled(page, PLAY)).toBeFocused();
      await wheelAway(page);
      await page.keyboard.press("Space");
      await expect(labelled(page, PAUSE)).toBeFocused();
      await nextFrames(page, 10);
      await expect(page.locator(ROOT)).not.toBeInViewport();
      expect(await paused(page), "off-screen it only waits").toBe(true);
      await wheelBack(page);
      await expectPlaying(page);
      await page.keyboard.press("Space");
      await expect(labelled(page, PLAY)).toBeFocused();
      expect(await paused(page)).toBe(true);
    });

    test("F12.2: two quick presses end where they began", async ({ page }) => {
      await gotoHydrated(page);
      await expectPlaying(page);
      for (let i = 0; i < 3; i += 1) {
        await button(page).dblclick();
        await nextFrames(page, 10);
        await expectPlaying(page);
      }
      await button(page).click();
      await expect(labelled(page, PLAY)).toBeVisible();
      for (let i = 0; i < 3; i += 1) {
        await button(page).dblclick();
        await nextFrames(page, 10);
        await expect(labelled(page, PLAY)).toBeVisible();
        expect(await paused(page)).toBe(true);
      }
    });

    test("F12.3: with reduced motion only the poster, and no video is downloaded", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      const files = watchVideo(page);
      await gotoHydrated(page);
      await nextFrames(page, 10);
      await expectPosterOnly(page);
      expect(files).toEqual([]);
    });

    test("F12.3: with save-data only the poster, and no video is downloaded", async ({
      page,
    }) => {
      await page.addInitScript(() =>
        Object.defineProperty(navigator, "connection", {
          value: { saveData: true },
        }),
      );
      const files = watchVideo(page);
      await gotoHydrated(page);
      await nextFrames(page, 10);
      await expectPosterOnly(page);
      expect(files).toEqual([]);
    });

    test("F12.3: reduced motion switched on during the visit takes the video away, switched off brings it back", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await expectPlaying(page);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expectPosterOnly(page);
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await expectPlaying(page);
    });

    test("F12.2: when the browser refuses to start it, the poster stays and the button offers Play", async ({
      page,
    }) => {
      await page.addInitScript(() => {
        const { play } = HTMLMediaElement.prototype;
        let refused = false;
        HTMLMediaElement.prototype.play = function () {
          if (refused) return play.call(this);
          refused = true;
          return Promise.reject(new DOMException("", "NotAllowedError"));
        };
      });
      await gotoHydrated(page);
      await expect(labelled(page, PLAY)).toBeVisible();
      await expect(video(page)).toHaveCSS("opacity", "0");
      await button(page).click();
      await expectPlaying(page);
    });

    test("F12.2: a video that cannot load leaves the poster and no button", async ({
      page,
    }) => {
      let tried = 0;
      await page.route(/\.(webm|mp4)$/, (route) => {
        tried += 1;
        return route.abort();
      });
      await gotoHydrated(page);
      await expect.poll(() => tried).toBeGreaterThan(0);
      await nextFrames(page, 10);
      await expect(button(page)).toHaveCount(0);
      // Whatever is left of the video is transparent over the poster.
      for (const el of await video(page).all()) {
        await expect(el).toHaveCSS("opacity", "0");
      }
      await expect(page.locator("[data-hero-media] picture img")).toBeVisible();
    });

    test("N2: the poster stays the LCP element, and the video shifts nothing", async ({
      page,
    }) => {
      await page.addInitScript(() => {
        const seen = { lcp: [] as string[], shift: 0 };
        Object.assign(window, { __seen: seen });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const { element } = entry as PerformanceEntry & {
              element: Element | null;
            };
            seen.lcp.push(element?.tagName ?? "none");
          }
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            seen.shift += (entry as PerformanceEntry & { value: number }).value;
          }
        }).observe({ type: "layout-shift", buffered: true });
      });
      await gotoHydrated(page);
      await expectPlaying(page);
      await settled(page);
      const seen = await page.evaluate(
        () =>
          (window as unknown as { __seen: { lcp: string[]; shift: number } })
            .__seen,
      );
      expect(seen.lcp.at(-1)).toBe("IMG");
      expect(seen.lcp).not.toContain("VIDEO");
      expect(seen.shift).toBeLessThan(0.01);
    });
  });

  test.describe(`without JavaScript at ${viewport.width}`, () => {
    test.use({ viewport, javaScriptEnabled: false });

    test("F12.2: the poster, no video and no dead button", async ({ page }) => {
      const files = watchVideo(page);
      await page.goto("/");
      await expectPosterOnly(page);
      expect(files).toEqual([]);
    });
  });
}
