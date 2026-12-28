#!/usr/bin/env node
/**
 * pnpm bottle: draw the ten static images of the 3D bottle,
 * public/images/bottle-<shade>-640.avif (T4.4; F10.5; Tech §6; DS §3.4).
 *
 * They show when the live canvas cannot or should not run: one per shade, in
 * gloss, from the same scene, lights, niche and ledge. The script opens the
 * built page, stretches the niche over the window, waits until the bottle
 * rests and takes a picture per swatch.
 *
 * Run `pnpm build` first, and again after it, so `out/` gets the new images.
 * Chromium draws in software here, so every machine gives the same picture.
 *
 * The run fails if a picture breaks the rules of DS §3.1 and §3.4: niche and
 * ledge in their token colours, and a rim light of at least 3:1 against the
 * niche along both vertical glass edges (the darkest pixel of a 3 px strip).
 */

import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "@playwright/test";
import sharp from "sharp";

import {
  DISTANCE,
  FOV,
  HEIGHT as BOTTLE,
  LIFT,
  outline,
  REST,
} from "../components/three/bottle-geometry.ts";
import { shades } from "../content/shades.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "out");

/** Twice the niche on desktop; drawn larger and scaled down for clean edges. */
const WIDTH = 640;
const HEIGHT = 800;
const SCALE = 1.75;

const AVIF = { quality: 60, effort: 6, chromaSubsampling: "4:4:4" };

const RIM_STRIP_PX = 3;
const RIM_CONTRAST = 3;
/** Levels per channel that AVIF may move the flat niche and ledge. */
const FLAT_TOLERANCE = 2;
/** The automatic turn lasts under 5 s; a new shade is on after 0.4 s. */
const REST_MS = 5500;
const PAINT_MS = 1500;

/** Any origin will do: every request is answered from `out/`. */
const ORIGIN = "http://bottle.localhost";

if (!existsSync(join(OUT, "index.html"))) {
  throw new Error("pnpm bottle: no out/. Run `pnpm build` first.");
}

/** Relative luminance and contrast, WCAG 2.2. */
function luminance(rgb) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Per pixel row, where the two straight glass edges are in the picture. */
function glassEdges() {
  const [leftX, leftZ, rightX, rightZ] = outline(REST.yaw);
  const focal = HEIGHT / 2 / Math.tan((FOV * Math.PI) / 360);
  const project = (x, z, y) => {
    const depth =
      DISTANCE - (y * Math.sin(REST.tilt) + z * Math.cos(REST.tilt));
    const up = LIFT + y * Math.cos(REST.tilt) - z * Math.sin(REST.tilt);
    return [
      WIDTH / 2 + (x * focal) / depth,
      Math.floor(HEIGHT / 2 - (up * focal) / depth),
    ];
  };
  const edges = { left: new Map(), right: new Map() };
  // The wall is straight from above the foot to below the shoulder.
  for (let y = 0.09; y < 1; y += 0.0005) {
    const [l, lRow] = project(leftX, leftZ, y - BOTTLE / 2);
    const [r, rRow] = project(rightX, rightZ, y - BOTTLE / 2);
    edges.left.set(lRow, l);
    edges.right.set(rRow, r);
  }
  return edges;
}
const edges = glassEdges();

/** Checks one finished file and returns its weakest rim contrast per side. */
async function check(file, colours) {
  const { data, info } = await sharp(file)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const pixel = (x, y) => [
    ...data.subarray(
      (y * info.width + x) * info.channels,
      (y * info.width + x) * info.channels + 3,
    ),
  ];
  for (const [name, x, y] of [
    ["niche", 20, 20],
    ["niche", WIDTH - 20, 400],
    ["ledge", 20, HEIGHT - 20],
    ["ledge", WIDTH - 20, HEIGHT - 120],
  ]) {
    const off = pixel(x, y).map((v, i) => Math.abs(v - colours[name][i]));
    if (Math.max(...off) > FLAT_TOLERANCE) {
      throw new Error(`${name} at ${x}, ${y} is ${pixel(x, y)}`);
    }
  }
  const strip = [...Array(RIM_STRIP_PX).keys()];
  const weakest = (side, first, step) =>
    Math.min(
      ...[...edges[side]].flatMap(([row, x]) =>
        strip.map((i) =>
          contrast(pixel(first(x) + i * step, row), colours.niche),
        ),
      ),
    );
  return {
    left: weakest("left", Math.ceil, 1),
    right: weakest("right", (x) => Math.floor(x) - 1, -1),
  };
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: SCALE,
  });
  page.setDefaultTimeout(120_000);
  // Without a graphics card the page shows these images, not the canvas.
  await page.addInitScript(() => {
    const proto = WebGL2RenderingContext.prototype;
    const { getParameter } = proto;
    proto.getParameter = function (name) {
      return name === 37446 ? "pnpm bottle" : getParameter.call(this, name);
    };
  });
  await page.route("**/*", async (route) => {
    const { pathname } = new URL(route.request().url());
    const path = join(OUT, pathname === "/" ? "index.html" : pathname);
    if (existsSync(path)) await route.fulfill({ path });
    else await route.abort();
  });
  await page.goto(ORIGIN);
  await page.addStyleTag({
    content: `body { visibility: hidden }
      [data-bottle-niche] {
        visibility: visible; position: fixed !important; inset: 0;
        width: ${WIDTH}px !important; height: ${HEIGHT}px;
        max-width: none !important; border-radius: 0 !important;
      }`,
  });
  await page.locator("#shade-studio").scrollIntoViewIfNeeded();
  // The hint is there only next to a live canvas.
  await page
    .locator("[data-drag-hint]:not(:empty)")
    .waitFor({ state: "attached" });
  await page.waitForTimeout(REST_MS);

  const colours = await page.evaluate(() => {
    const probe = document.body.appendChild(document.createElement("i"));
    const read = (name) => {
      probe.style.color = `var(--${name})`;
      return getComputedStyle(probe).color.match(/\d+/g).map(Number);
    };
    return { niche: read("niche"), ledge: read("ledge") };
  });

  for (const { id } of shades) {
    await page
      .locator(`[data-look-group="shade"] [data-look-option="${id}"]`)
      .evaluate((button) => button.click());
    await page.waitForTimeout(PAINT_MS);
    const image = await sharp(await page.screenshot())
      .resize(WIDTH, HEIGHT)
      .removeAlpha()
      .avif(AVIF)
      .toBuffer();
    const rim = await check(image, colours);
    if (Math.min(rim.left, rim.right) < RIM_CONTRAST) {
      throw new Error(`pnpm bottle: ${id}: rim ${JSON.stringify(rim)}`);
    }
    const name = `bottle-${id}-${WIDTH}.avif`;
    await writeFile(join(ROOT, "public", "images", name), image);
    console.log(
      `bottle: ${name}, ${image.length} bytes, rim ${rim.left.toFixed(2)} and ${rim.right.toFixed(2)}`,
    );
  }
} finally {
  await browser.close();
}
