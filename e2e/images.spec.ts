import { expect, test } from "@playwright/test";

/**
 * Hero poster downloads (T3.1; PRD §10, 19 Dec H3, V1 and 22 Dec Z6;
 * Tech §7). The `<picture>` offers each poster as AVIF, WebP and JPG, and
 * both preloads point at the AVIF with `type="image/avif"` and
 * complementary `media`, so exactly one poster file downloads per viewport,
 * and in Chromium (AVIF support) it is the AVIF the `<picture>` shows.
 *
 * Every test runs in a fresh context (empty cache), so a preload the
 * `<picture>` does not reuse shows up as a second request. Chromium only:
 * Safari / iOS support for `imagesrcset` and `media` on a preload is a
 * T5.3 manual check (V1).
 */

const POSTER = /\/video\/hero-[\w-]*poster\.\w+$/;

const CASES = [
  // 375 portrait phone: the mobile poster (Tech §7, H2).
  { width: 375, height: 667, poster: "hero-mobile-poster.avif" },
  // 768 portrait tablet: width >= 48rem, so the desktop poster.
  { width: 768, height: 1024, poster: "hero-desktop-poster.avif" },
  { width: 1440, height: 900, poster: "hero-desktop-poster.avif" },
  // Landscape phone below 768: the desktop poster (H7).
  { width: 667, height: 375, poster: "hero-desktop-poster.avif" },
] as const;

for (const { width, height, poster } of CASES) {
  test.describe(`${width} x ${height}`, () => {
    test.use({ viewport: { width, height } });

    test(`exactly one hero poster downloads, ${poster} (Z6, V1)`, async ({
      page,
    }) => {
      const requested: string[] = [];
      const finished: string[] = [];
      page.on("request", (request) => {
        const path = new URL(request.url()).pathname;
        if (POSTER.test(path)) requested.push(path);
      });
      page.on("requestfinished", async (request) => {
        const path = new URL(request.url()).pathname;
        if (!POSTER.test(path)) return;
        const response = await request.response();
        finished.push(`${path} ${response?.status()}`);
      });

      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const img = page.locator("[data-hero-poster]");
      await expect(img).toHaveCount(1);
      // The picture is decoded and shows the preloaded file.
      await expect
        .poll(() =>
          img.evaluate(
            (el: HTMLImageElement) => el.complete && el.naturalWidth,
          ),
        )
        .toBeGreaterThan(0);
      const currentSrc = await img.evaluate(
        (el: HTMLImageElement) => new URL(el.currentSrc).pathname,
      );

      expect(requested).toStrictEqual([`/video/${poster}`]);
      expect(finished).toStrictEqual([`/video/${poster} 200`]);
      expect(currentSrc).toBe(`/video/${poster}`);
    });
  });
}

test.describe("control", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("a preload that names a different file than the <picture> picks shows as a second download", async ({
    page,
  }) => {
    // Rewrites the desktop preload to the WebP (no type), which the
    // <picture> does not pick in Chromium: the method must see two files.
    await page.route(
      (url) => url.pathname === "/" || url.pathname === "/index.html",
      async (route) => {
        const response = await route.fetch();
        const html = await response.text();
        const changed = html.replace(
          /type="image\/avif"([^>]*)imageSrcSet="\/video\/hero-desktop-poster\.avif"/,
          '$1imageSrcSet="/video/hero-desktop-poster.webp"',
        );
        expect(changed).not.toBe(html);
        await route.fulfill({ response, body: changed });
      },
    );
    const requested: string[] = [];
    page.on("request", (request) => {
      const path = new URL(request.url()).pathname;
      if (POSTER.test(path)) requested.push(path);
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(requested.sort()).toStrictEqual([
      "/video/hero-desktop-poster.avif",
      "/video/hero-desktop-poster.webp",
    ]);
  });
});
