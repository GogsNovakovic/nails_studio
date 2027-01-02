#!/usr/bin/env node
/**
 * pnpm images: optimise the site's photos (T3.1; Tech §7, DS §6, brief §6,
 * docs/image-credits.md).
 *
 * Reads the originals in `assets-src/images/` (gitignored, never
 * `assets-src/reference-only/`) and the hero posters in `public/video/`, and
 * writes into `public/`:
 * - gallery plates and the studio plate: AVIF and WebP at 480, 768, 1200 and
 *   1920 px wide (Tech §7), cropped as `image-credits.md` says; a width wider
 *   than the crop is skipped, never upscaled (g6 is 1849 px wide, so no 1920);
 * - art-directed sources (brief §6: G2, G3, G4, G6 and the studio plate) get
 *   a second crop with the `-mobile` suffix, at 480, 768 and 1200 px only (a
 *   mobile plate is at most 335 CSS px wide; PRD §10, 22 Dec, Z5);
 * - a plate may override the AVIF and WebP quality in the crop table (G3,
 *   PRD §10, 22 Dec, Z8);
 * - the hero posters: one AVIF and one WebP next to each JPG, same size
 *   (PRD §10, 19 Dec, H3, V1);
 * - the hand of Shade studio in six skin tones, one AVIF with alpha per tone and
 *   frame, from `assets-src/sketches/hand-photo/tones/` (PRD §10, 30 Dec, J24);
 * - the marble watermark: one greyscale mask, veins light and stone black,
 *   at most 30 KB (DS §6).
 *
 * sharp writes no metadata unless asked (no EXIF, GPS, XMP or ICC); the
 * output is checked for it. Same inputs, same bytes: fixed settings, no
 * dates, files written in table order. Plate and hand files in
 * `public/images/` that this run did not write (a width, crop or tone the
 * tables no longer produce) are deleted; all others are left alone.
 *
 * Usage: pnpm images [--src <dir with the originals>] [--only hand]
 * The tones are read from `../sketches/hand-photo/tones` next to that folder.
 */

import {
  mkdir,
  readdir,
  readFile,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

import { tones } from "../content/shades.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/* ------------------------------------------------------------------------ */
/* Settings                                                                  */
/* ------------------------------------------------------------------------ */

/** Output widths, Tech §7. */
const WIDTHS = [480, 768, 1200, 1920];

/** Art-directed `-mobile` sources stop at 1200 px (Tech §7; PRD §10, 22 Dec, Z5). */
const MOBILE_WIDTHS = [480, 768, 1200];

const AVIF = { quality: 50, effort: 6, chromaSubsampling: "4:2:0" };
const WEBP = { quality: 75, effort: 6 };

/** DS §6: the marble mask may weigh at most this much. */
const MARBLE_MAX_BYTES = 30 * 1024;

/* ------------------------------------------------------------------------ */
/* The crop table: the one place crops live (docs/image-credits.md)          */
/* ------------------------------------------------------------------------ */

/**
 * Each plate has one or two variants. A variant is either
 * - `ratio` + `focal` (+ `scale`): the largest crop of that ratio that fits
 *   the original, times `scale` (default 1), centred on the focal point
 *   (percent of the original's width and height) and pushed back inside the
 *   frame where it would cross an edge; or
 * - `rect`: an exact crop in original pixels.
 * `suffix` "" is the desktop (default) source, "mobile" the art-directed
 * source below 768 px (brief §4.6, §6). A plate's `quality` (`avif`, `webp`)
 * overrides AVIF q50 and WebP q75 for every one of its files.
 */
const PLATES = [
  {
    // 4128 x 6192. All five nails and the pearl ring; the dark sleeve at the
    // bottom mostly cut.
    id: "g1",
    variants: [{ suffix: "", ratio: [4, 5], focal: [50, 45] }],
  },
  {
    // 4000 x 4883. Desktop focal at 60% keeps the whole upper hand and less
    // empty linen (PRD §10, 22 Dec, Z7).
    id: "g2",
    variants: [
      { suffix: "", ratio: [3, 2], focal: [50, 60] },
      { suffix: "mobile", ratio: [4, 5], focal: [50, 50] },
    ],
  },
  {
    // 2268 x 2770. Desktop full width, all four nails in; mobile nearly the
    // full frame. The grainy satin background makes it 2 to 4 times heavier
    // than the other plates, so it is encoded lower, checked side by side
    // against q50 / q75 (PRD §10, 22 Dec, Z8).
    id: "g3",
    quality: { avif: 42, webp: 65 },
    variants: [
      { suffix: "", ratio: [3, 2], focal: [50, 50] },
      { suffix: "mobile", ratio: [4, 5], focal: [50, 50] },
    ],
  },
  {
    // 3024 x 4032. Desktop full width leaves out the white nail-lamp edge at
    // the top right; mobile at 85% of the frame.
    id: "g4",
    variants: [
      { suffix: "", ratio: [3, 2], focal: [50, 52] },
      { suffix: "mobile", ratio: [4, 5], focal: [48, 60], scale: 0.85 },
    ],
  },
  {
    // 3024 x 4032. 65% of the frame width (about 1966 x 2457), so the hand
    // and the sleeve cuff fill the plate instead of the empty wall.
    id: "g5",
    variants: [{ suffix: "", ratio: [4, 5], focal: [50, 42], scale: 0.65 }],
  },
  {
    // 1849 x 3284: narrower than 1920, so no 1920 px files.
    id: "g6",
    variants: [
      { suffix: "", ratio: [3, 2], focal: [50, 22] },
      { suffix: "mobile", ratio: [4, 5], focal: [50, 20] },
    ],
  },
  {
    // 4128 x 6192. The red and white fur at the bottom is cut.
    id: "g7",
    variants: [{ suffix: "", ratio: [4, 5], focal: [50, 35] }],
  },
  {
    // 4000 x 6000. Fixed top crop, the upper hand only (PRD §10, 22 Dec,
    // Z1): the wrist tattoo starts at y 2567 and the second hand below it,
    // so the crop must end above y 2540. Do not loosen it.
    id: "g8",
    variants: [
      {
        suffix: "",
        rect: { left: 1000, top: 0, width: 2000, height: 2500 },
        maxBottom: 2540,
      },
    ],
  },
  {
    // 6720 x 4480. Desktop 4:5 full height (x 38 to 92%: flowers, brush cup
    // and oil bottle); mobile 3:2 is the full frame.
    id: "studio",
    variants: [
      { suffix: "", ratio: [4, 5], focal: [65, 50] },
      { suffix: "mobile", ratio: [3, 2], focal: [50, 50] },
    ],
  },
];

/** Hero posters: re-encoded at their own size, next to the JPG (H3, V1). */
const POSTERS = ["hero-desktop-poster", "hero-mobile-poster"];

/**
 * Marble watermark (DS §6, Pexels 4709531, 4201 x 6302): the full width
 * below the heavy vein cluster at the top right (y 3151 to the bottom, 4:3),
 * 1024 px wide, greyscale, inverted so the veins are light, then levels that
 * crush the stone to black (after inverting, half the stone is at 26 or
 * below and 95% at 34 or below; the veins run from about 40 to 110, so 31
 * keeps the soft secondary veins and 95 sets the strong ones to white).
 */
const MARBLE = {
  src: "marble.jpg",
  out: "marble-mask.avif",
  rect: { left: 0, top: 3151, width: 4201, height: 3151 },
  width: 1024,
  height: 768,
  blackPoint: 31,
  whitePoint: 95,
  avif: { quality: 30, effort: 9, chromaSubsampling: "4:2:0" },
};

/**
 * The hand in Shade studio: `rect` in the pixels of the 1024 x 1536 cut-outs,
 * then `size`. The crops are the two frames of `components/shade/HandArt.tsx`,
 * which holds the same numbers for the nails.
 * - desktop: lying down, fingers left (`turn` in degrees clockwise). 820 px
 *   across the fingers fill the frame's 400 px height, so 800 px is 2x; the
 *   1415 px along it reach the right edge of the widest box, 690 px.
 * - mobile: upright, cropped at the back of the hand, 172 x 220 at 3x. `above`
 *   is the empty strip over the photo's top edge.
 */
const HANDS = [
  {
    frame: "desktop",
    rect: { left: 121, top: 12, width: 820, height: 1415 },
    turn: 270,
    size: [1380, 800],
  },
  {
    frame: "mobile",
    rect: { left: 146, top: 0, width: 765, height: 969 },
    above: 9,
    turn: 0,
    size: [516, 660],
  },
];

/* ------------------------------------------------------------------------ */
/* Crop maths                                                                */
/* ------------------------------------------------------------------------ */

/** The crop rectangle of a variant, in original pixels. */
function cropRect(variant, width, height) {
  if (variant.rect) return variant.rect;
  const [rw, rh] = variant.ratio;
  let w;
  let h;
  if (width / height > rw / rh) {
    h = height;
    w = Math.round((height * rw) / rh);
  } else {
    w = width;
    h = Math.round((width * rh) / rw);
  }
  const scale = variant.scale ?? 1;
  w = Math.round(w * scale);
  h = Math.round((w * rh) / rw);
  const [fx, fy] = variant.focal;
  const clamp = (v, max) => Math.min(Math.max(v, 0), max);
  const left = clamp(Math.round((width * fx) / 100 - w / 2), width - w);
  const top = clamp(Math.round((height * fy) / 100 - h / 2), height - h);
  return { left, top, width: w, height: h };
}

/* ------------------------------------------------------------------------ */
/* Encoding                                                                  */
/* ------------------------------------------------------------------------ */

const written = [];

async function write(relPath, buffer) {
  const file = join(ROOT, "public", relPath);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, buffer);
  const meta = await sharp(buffer).metadata();
  if (meta.exif || meta.icc || meta.xmp || meta.iptc) {
    throw new Error(`${relPath}: metadata left in the file`);
  }
  written.push({
    path: `public/${relPath}`,
    bytes: buffer.length,
    size: `${meta.width}x${meta.height}`,
  });
}

/** AVIF and WebP of one pipeline; `quality` overrides the default q. */
async function encodeBoth(pipeline, base, quality = {}) {
  const avif = { ...AVIF, quality: quality.avif ?? AVIF.quality };
  const webp = { ...WEBP, quality: quality.webp ?? WEBP.quality };
  await write(`${base}.avif`, await pipeline.clone().avif(avif).toBuffer());
  await write(`${base}.webp`, await pipeline.clone().webp(webp).toBuffer());
}

async function plates(srcDir) {
  for (const plate of PLATES) {
    const input = await readFile(join(srcDir, `${plate.id}.jpg`));
    const { width, height } = await sharp(input).metadata();
    for (const variant of plate.variants) {
      const rect = cropRect(variant, width, height);
      if (
        variant.maxBottom !== undefined &&
        rect.top + rect.height > variant.maxBottom
      ) {
        throw new Error(`${plate.id}: crop ends below y ${variant.maxBottom}`);
      }
      if (rect.left + rect.width > width || rect.top + rect.height > height) {
        throw new Error(`${plate.id}: crop outside the original`);
      }
      const name = [plate.id, variant.suffix].filter(Boolean).join("-");
      console.log(
        `${name}: crop x ${rect.left}, y ${rect.top}, ${rect.width} x ${rect.height} of ${width} x ${height}`,
      );
      const widths = variant.suffix === "mobile" ? MOBILE_WIDTHS : WIDTHS;
      for (const w of widths) {
        if (w > rect.width) continue; // never upscale
        const h = Math.round((w * rect.height) / rect.width);
        const pipeline = sharp(input)
          .extract(rect)
          .resize(w, h, { fit: "fill" });
        await encodeBoth(pipeline, `images/${name}-${w}`, plate.quality);
      }
    }
  }
}

async function hands(tonesDir) {
  for (const { id } of tones) {
    const input = await readFile(join(tonesDir, `tone-${id}.png`));
    for (const { frame, rect, above = 0, turn, size } of HANDS) {
      // Two passes: sharp would resize before it extends.
      const cut = await sharp(input)
        .extract(rect)
        .extend({ top: above, background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .rotate(turn)
        .png()
        .toBuffer();
      const [width, height] = size;
      const buffer = await sharp(cut)
        .resize(width, height, { fit: "fill" })
        .avif(AVIF)
        .toBuffer();
      await write(`images/hand-${id}-${frame}.avif`, buffer);
    }
  }
}

const PLATE_FILE = new RegExp(
  `^(?:${PLATES.map((p) => p.id).join("|")})(?:-[a-z]+)?-\\d+\\.(?:avif|webp)$`,
);
const HAND_FILE = /^hand-[a-z]+-(?:desktop|mobile)\.avif$/;

/**
 * Deletes the files in `public/images/` that `pattern` names and this run did
 * not write. Other files are left alone.
 */
async function removeStale(pattern) {
  const dir = join(ROOT, "public", "images");
  const kept = new Set(written.map((f) => f.path));
  const stale = (await readdir(dir))
    .filter((n) => pattern.test(n) && !kept.has(`public/images/${n}`))
    .sort();
  for (const n of stale) {
    await rm(join(dir, n));
    console.log(`removed stale public/images/${n}`);
  }
}

async function posters() {
  for (const name of POSTERS) {
    const input = await readFile(join(ROOT, "public", "video", `${name}.jpg`));
    await encodeBoth(sharp(input), `video/${name}`);
  }
}

async function marble(srcDir) {
  const { blackPoint: lo, whitePoint: hi } = MARBLE;
  const gain = 255 / (hi - lo);
  // Two passes: sharp applies `linear` before `negate` whatever the call
  // order, so the levels run on the inverted pixels in a second pipeline.
  const inverted = await sharp(join(srcDir, MARBLE.src))
    .extract(MARBLE.rect)
    .resize(MARBLE.width, MARBLE.height, { fit: "fill" })
    .greyscale()
    .negate()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const buffer = await sharp(inverted.data, { raw: inverted.info })
    .linear(gain, -lo * gain)
    .avif(MARBLE.avif)
    .toBuffer();
  if (buffer.length > MARBLE_MAX_BYTES) {
    throw new Error(
      `marble mask is ${buffer.length} B, over ${MARBLE_MAX_BYTES} B (DS §6)`,
    );
  }
  await write(`images/${MARBLE.out}`, buffer);
}

/* ------------------------------------------------------------------------ */

function srcDirFromArgs(argv) {
  const at = argv.indexOf("--src");
  if (at === -1) return join(ROOT, "assets-src", "images");
  if (!argv[at + 1]) throw new Error("--src needs a directory");
  return resolve(argv[at + 1]);
}

const srcDir = srcDirFromArgs(process.argv.slice(2));
if (/reference-only/.test(srcDir)) {
  throw new Error("assets-src/reference-only/ is never processed (Tech §7)");
}
await stat(srcDir);

const only = process.argv.includes("--only")
  ? process.argv[process.argv.indexOf("--only") + 1]
  : null;
if (only !== null && only !== "hand") throw new Error("--only takes: hand");

if (only === null) {
  await plates(srcDir);
  await removeStale(PLATE_FILE);
}
await hands(resolve(srcDir, "..", "sketches", "hand-photo", "tones"));
await removeStale(HAND_FILE);
if (only === null) {
  await posters();
  await marble(srcDir);
}

const pad = Math.max(...written.map((f) => f.path.length));
for (const f of written) {
  console.log(
    `${f.path.padEnd(pad)}  ${f.size.padStart(9)}  ${String(f.bytes).padStart(7)} B`,
  );
}
const total = written.reduce((sum, f) => sum + f.bytes, 0);
console.log(`${written.length} files, ${total} B`);
