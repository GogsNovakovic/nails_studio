#!/usr/bin/env node
/**
 * pnpm og: draw the share image, public/og.jpg (T5.2; N4; Tech §2, §9).
 *
 * 1200 × 630: the hero poster cropped so the whole bottle, cap and brush stand
 * on the left, and the hero headline on the right in the Display style
 * (DS §4.3). Nothing else is on it.
 *
 * Run `pnpm build` first, and again after it, so `out/` gets the new image. The
 * page drawn here loads the CSS of the first build, so
 * the ink colour, the tracking and the self-hosted Bodoni Moda files are the
 * site's own; the words come from content/copy.ts. The run fails if any glyph
 * comes from another font.
 */

import { existsSync, readdirSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "@playwright/test";
import sharp from "sharp";

import { copy } from "../content/copy.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CSS_DIR = join(ROOT, "out", "_next", "static", "chunks");
const POSTER = join(ROOT, "public", "video", "hero-desktop-poster.jpg");
const OUTPUT = join(ROOT, "public", "og.jpg");

const WIDTH = 1200;
const HEIGHT = 630;
const MAX_BYTES = 300_000;

/** Top edge of the crop in the 1920 × 1080 poster; its full width is used. */
const CROP_TOP = 40;
/** The headline: its size, left edge and the top of its first line box, in px. */
const TYPE = { size: 104, left: 540, top: 150 };

/** Any origin will do: every request is answered from `out/`. */
const ORIGIN = "http://og.localhost";

const styles = existsSync(CSS_DIR)
  ? readdirSync(CSS_DIR).filter((name) => name.endsWith(".css"))
  : [];
if (styles.length === 0) {
  throw new Error("pnpm og: no CSS in out/. Run `pnpm build` first.");
}

const { lines, italic } = copy.hero.headline;
const headline = lines
  .map((line) => `<span>${line.replace(italic, `<em>${italic}</em>`)}</span>`)
  .join("");
const html = `<!doctype html><html lang="en"><meta charset="utf-8">
${styles.map((name) => `<link rel="stylesheet" href="/_next/static/chunks/${name}">`).join("")}
<style>
  body { margin: 0; background: none }
  h1 {
    position: absolute; left: ${TYPE.left}px; top: ${TYPE.top}px; margin: 0;
    color: var(--color-ink-900);
    font: var(--text-display--font-weight) ${TYPE.size}px/var(--text-display--line-height) "Bodoni Moda";
    letter-spacing: var(--text-display--letter-spacing);
  }
  span { display: block; white-space: nowrap }
</style><h1>${headline}</h1></html>`;

/** Draws the headline on a transparent canvas of the final size. */
async function drawHeadline() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: WIDTH, height: HEIGHT },
    });
    await page.route("**/*", async (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === "/") {
        await route.fulfill({ contentType: "text/html", body: html });
      } else {
        await route.fulfill({ path: join(ROOT, "out", pathname) });
      }
    });
    await page.goto(ORIGIN);
    await page.evaluate(() => document.fonts.ready);

    const loaded = await page.evaluate(() =>
      [...document.fonts]
        .filter((face) => face.status === "loaded")
        .map((face) => `${face.family.replaceAll('"', "")} ${face.style}`),
    );
    for (const face of ["Bodoni Moda normal", "Bodoni Moda italic"]) {
      if (!loaded.includes(face)) {
        throw new Error(`pnpm og: ${face} did not load (${loaded.join(", ")})`);
      }
    }

    // What Chromium really drew with, glyph by glyph.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("DOM.enable");
    await cdp.send("CSS.enable");
    const { root } = await cdp.send("DOM.getDocument");
    for (const selector of ["span", "span:last-child", "em"]) {
      const { nodeId } = await cdp.send("DOM.querySelector", {
        nodeId: root.nodeId,
        selector,
      });
      const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", {
        nodeId,
      });
      const others = fonts.filter(
        (font) =>
          !font.isCustomFont || !font.familyName.includes("Bodoni Moda"),
      );
      if (fonts.length === 0 || others.length > 0) {
        throw new Error(`pnpm og: fallback font: ${JSON.stringify(fonts)}`);
      }
    }

    // A dropped token would fall back to an inherited value without an error.
    const type = await page.evaluate(() => {
      const { color, letterSpacing, lineHeight, fontSize } = getComputedStyle(
        document.querySelector("h1"),
      );
      const { right } = document
        .querySelector("em")
        .parentElement.getBoundingClientRect();
      return { color, letterSpacing, lineHeight, fontSize, right };
    });
    console.log("og: type", JSON.stringify(type));

    return await page.screenshot({ omitBackground: true });
  } finally {
    await browser.close();
  }
}

const cropHeight = Math.round((1920 * HEIGHT) / WIDTH);
const image = await sharp(await readFile(POSTER))
  .extract({ left: 0, top: CROP_TOP, width: 1920, height: cropHeight })
  .resize(WIDTH, HEIGHT)
  .composite([{ input: await drawHeadline() }])
  .jpeg({ quality: 88, chromaSubsampling: "4:4:4", mozjpeg: true })
  .toBuffer();

if (image.length > MAX_BYTES) {
  throw new Error(`pnpm og: ${image.length} bytes, over ${MAX_BYTES}`);
}
await writeFile(OUTPUT, image);
console.log(`og: public/og.jpg, ${WIDTH} × ${HEIGHT}, ${image.length} bytes`);
