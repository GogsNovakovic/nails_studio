/**
 * Image checks (T3.1 QA; PRD F5.4, N6; PRD §10, 21 Dec W2, W3, W6 and 22 Dec
 * Z1 to Z6; Tech §7; brief §5.7, §5.8, §6; DS §6; `docs/image-credits.md`).
 *
 * Reads the files `pnpm images` wrote into `public/images/` and
 * `public/video/` with `sharp` (real pixel sizes, format, metadata) and with
 * a small container parser (RIFF for WebP, ISOBMFF for AVIF), so a metadata
 * block sharp does not report still fails. Copy and credits are compared
 * with the spec documents themselves, parsed at test time, never typed here.
 *
 * Not covered here: whether a crop shows the right part of the photo (the
 * G8 top crop, the G4 lamp edge, the studio label) is a visual check; the
 * originals in `assets-src/` are gitignored, so "never upscaled" is only
 * checked against Tech §7's width list.
 */

import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";
import { describe, expect, test } from "vitest";

import { copy } from "@/content/copy";
import { gallery } from "@/content/gallery";
import { defaultTone, shades, tones } from "@/content/shades";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(REPO, "public");
const IMAGES = join(PUBLIC, "images");
const VIDEO = join(PUBLIC, "video");
const doc = (name: string) => readFileSync(join(REPO, name), "utf8");

const BRIEF = doc("docs/design-brief.md");
const CREDITS = doc("docs/image-credits.md");
const AGENTS = doc("AGENTS.md");
const TECH = doc("docs/Tech.md");

/** Output widths `pnpm images` may write (Tech §7). */
const WIDTHS = [480, 768, 1200, 1920];
/** Art-directed `-mobile` sources stop here (Tech §7; PRD §10, 22 Dec, Z5). */
const MOBILE_MAX_WIDTH = 1200;
/** DS §6, brief §6: the marble mask is an AVIF of at most 30 KB. */
const MARBLE_MAX_BYTES = 30 * 1024;
/** A resize to a rounded height may be 1 px off the exact ratio. */
const RATIO_TOLERANCE_PX = 1;
/** The marble mask must be grey: decoded R, G and B differ by at most this (AV1 4:2:0 rounding). */
const GREY_TOLERANCE = 2;

/* ------------------------------------------------------------------------ */
/* Spec parsing                                                              */
/* ------------------------------------------------------------------------ */

/** The text between two headings (start inclusive, end exclusive). */
function between(text: string, start: string, end: string): string {
  const a = text.indexOf(start);
  const b = text.indexOf(end, a + 1);
  if (a === -1 || b === -1) {
    throw new Error(`Spec section not found: ${start} … ${end}`);
  }
  return text.slice(a, b);
}

/** Cells of a markdown table row, trimmed; `null` for non-rows and separator rows. */
function cells(line: string): string[] | null {
  if (!line.startsWith("|")) return null;
  const c = line
    .split("|")
    .slice(1, -1)
    .map((x) => x.trim());
  return c.length > 0 && /^-+$/.test(c[0]) ? null : c;
}

const tableRows = (section: string) =>
  section
    .split("\n")
    .map(cells)
    .filter((c): c is string[] => c !== null);

const unquote = (s: string) => s.replace(/`/g, "");

/** Brief §5.7: [id, caption, alt] in table order. */
const BRIEF_GALLERY = tableRows(
  between(BRIEF, "### 5.7 `content/gallery.ts`", "### 5.8"),
).filter((c) => c[0] !== "Id");

/** Brief §5.8: key → text. */
const BRIEF_COPY = new Map(
  tableRows(between(BRIEF, "### 5.8 `content/copy.ts`", "### 5.9"))
    .filter((c) => c[0] !== "Key")
    .map((c) => [unquote(c[0]), c[1]]),
);

/** Brief §6 image plan rows, keyed by slot ("G1" … "The studio plate"). */
const IMAGE_PLAN = new Map(
  tableRows(between(BRIEF, "## 6. Image plan", "## 7. Motion plan"))
    .filter((c) => c[0] !== "Slot")
    .map((c) => [c[0], c]),
);

/** Brief §6 slot → the file stem `pnpm images` writes for it. */
const SLOT_STEMS: Record<string, string> = {
  G1: "g1",
  G2: "g2",
  G3: "g3",
  G4: "g4",
  G5: "g5",
  G6: "g6",
  G7: "g7",
  G8: "g8",
  "The studio plate": "studio",
  "Marble watermark": "marble-mask",
};

/* ------------------------------------------------------------------------ */
/* Files                                                                     */
/* ------------------------------------------------------------------------ */

const imageFiles = readdirSync(IMAGES)
  .filter((name) => !name.startsWith("."))
  .sort();
const posterFiles = readdirSync(VIDEO)
  .filter((name) => /^hero-[\w-]*poster\.(avif|webp)$/.test(name))
  .sort();

type Meta = {
  format: string;
  width: number;
  height: number;
  hasAlpha: boolean;
  bytes: number;
  sharpMeta: { exif: boolean; icc: boolean; xmp: boolean; iptc: boolean };
};

const metaCache = new Map<string, Promise<Meta>>();
/** Real size and format of a file under `public/`, by its site path ("/images/…"). */
function meta(sitePath: string): Promise<Meta> {
  let hit = metaCache.get(sitePath);
  if (!hit) {
    const file = join(PUBLIC, sitePath);
    hit = sharp(file)
      .metadata()
      .then((m) => ({
        format: m.format === "heif" ? `heif/${m.compression}` : m.format,
        width: m.width,
        height: m.height,
        hasAlpha: m.hasAlpha,
        bytes: statSync(file).size,
        sharpMeta: {
          exif: !!m.exif,
          icc: !!m.icc,
          xmp: !!m.xmp,
          iptc: !!m.iptc,
        },
      }));
    metaCache.set(sitePath, hit);
  }
  return hit;
}

const FORMAT_OF_EXT: Record<string, string> = {
  avif: "heif/av1",
  webp: "webp",
};

/** `"/images/g1-480.avif 480w, …"` → `[["/images/g1-480.avif", 480], …]`. */
function parseSrcSet(srcSet: string): [string, number][] {
  return srcSet.split(",").map((entry) => {
    const m = /^\s*(\S+)\s+(\d+)w\s*$/.exec(entry);
    if (m === null) throw new Error(`bad srcset entry "${entry}"`);
    return [m[1], Number(m[2])];
  });
}

type Source = NonNullable<(typeof gallery)[number]["image"]>;
const sourcesOf = (g: (typeof gallery)[number]) =>
  [["image", g.image], ...("mobile" in g ? [["mobile", g.mobile]] : [])] as [
    string,
    Source,
  ][];

/* ------------------------------------------------------------------------ */
/* Container metadata: WebP (RIFF) and AVIF (ISOBMFF)                        */
/* ------------------------------------------------------------------------ */

/**
 * What a file carries besides pixels, read from the container itself:
 * WebP chunk ids, the VP8X flag bits, AVIF item types (`Exif`, `mime` for
 * XMP) and `colr` box kinds (`prof` / `rICC` are ICC profiles, `nclx` is
 * four code points, not a profile).
 */
type Container = {
  chunks: string[];
  vp8xFlags: { icc: boolean; exif: boolean; xmp: boolean } | null;
  itemTypes: string[];
  colr: string[];
};

function readContainer(buf: Buffer): Container {
  const out: Container = {
    chunks: [],
    vp8xFlags: null,
    itemTypes: [],
    colr: [],
  };
  const fourCC = (at: number) => buf.toString("latin1", at, at + 4);
  if (fourCC(0) === "RIFF" && fourCC(8) === "WEBP") {
    let at = 12;
    while (at + 8 <= buf.length) {
      const id = fourCC(at);
      const size = buf.readUInt32LE(at + 4);
      out.chunks.push(id);
      if (id === "VP8X") {
        const flags = buf[at + 8];
        out.vp8xFlags = {
          icc: (flags & 0x20) !== 0,
          exif: (flags & 0x08) !== 0,
          xmp: (flags & 0x04) !== 0,
        };
      }
      at += 8 + size + (size % 2);
    }
    return out;
  }
  if (fourCC(4) !== "ftyp") throw new Error("neither WebP nor ISOBMFF");
  const FULL = new Set(["meta", "iinf"]);
  const PARENTS = new Set(["meta", "iprp", "ipco", "iinf"]);
  const walk = (start: number, end: number, parent: string) => {
    let at = start;
    while (at + 8 <= end) {
      let size = buf.readUInt32BE(at);
      const type = fourCC(at + 4);
      let header = 8;
      if (size === 1) {
        size = Number(buf.readBigUInt64BE(at + 8));
        header = 16;
      } else if (size === 0) {
        size = end - at;
      }
      out.chunks.push(type);
      const body = at + header;
      if (type === "colr") out.colr.push(fourCC(body));
      if (type === "infe") {
        const version = buf[body];
        if (version >= 2) {
          // version, flags (4), item_ID (2 or 4), protection index (2), type.
          const idBytes = version === 2 ? 2 : 4;
          out.itemTypes.push(fourCC(body + 4 + idBytes + 2));
        }
      }
      if (PARENTS.has(type)) {
        let kids = body + (FULL.has(type) ? 4 : 0);
        // iinf: entry_count is 2 bytes (version 0) or 4.
        if (type === "iinf") kids += buf[body] === 0 ? 2 : 4;
        walk(kids, at + size, type);
      }
      if (size < header) throw new Error(`bad box ${type} in ${parent}`);
      at += size;
    }
  };
  walk(0, buf.length, "file");
  return out;
}

/* ------------------------------------------------------------------------ */
/* Credits (docs/image-credits.md)                                           */
/* ------------------------------------------------------------------------ */

type Credit = {
  cells: string[];
  /** Every `public/…` path or glob named in the File cell. */
  patterns: string[];
};

const CREDIT_ROWS: Credit[] = tableRows(CREDITS)
  .filter((c) => c[0] !== "File")
  .map((c) => ({
    cells: c,
    patterns: [...c[0].matchAll(/`(public\/[^`]+)`/g)].map((m) => m[1]),
  }))
  .filter((row) => row.patterns.length > 0);

/** `{a,b}` brace expansion (no nesting), keeping `*` as is. */
function expandBraces(pattern: string): string[] {
  const m = /\{([^{}]*)\}/.exec(pattern);
  if (m === null) return [pattern];
  return m[1]
    .split(",")
    .flatMap((alt) =>
      expandBraces(
        pattern.slice(0, m.index) + alt + pattern.slice(m.index + m[0].length),
      ),
    );
}

/** A credit glob (`*`, `{a,b}`) as a whole-path regex. */
function globRegex(pattern: string): RegExp {
  const alternatives = expandBraces(pattern).map((p) =>
    p
      .split("*")
      .map((part) => part.replace(/[.+?^$()|[\]\\]/g, "\\$&"))
      .join("[^/]*"),
  );
  return new RegExp(`^(?:${alternatives.join("|")})$`);
}

/** A row credits a real source: source, author, licence and date all filled. */
const isCredited = (row: Credit) =>
  row.cells.length >= 5 && row.cells.slice(1, 5).every((c) => c.length > 0);

const creditFor = (repoPath: string) =>
  CREDIT_ROWS.filter(
    (row) =>
      isCredited(row) && row.patterns.some((p) => globRegex(p).test(repoPath)),
  );

/* ------------------------------------------------------------------------ */
/* Tests                                                                     */
/* ------------------------------------------------------------------------ */

describe("content/gallery.ts files (F5.4; Tech §7; brief §6)", () => {
  test("eight plates, G1 to G8 in order (brief §4.6)", () => {
    expect(gallery.map((g) => g.id)).toStrictEqual([
      "g1",
      "g2",
      "g3",
      "g4",
      "g5",
      "g6",
      "g7",
      "g8",
    ]);
  });

  test("every srcset entry is an existing file under public/, AVIF and WebP at the same widths, Tech §7 widths, smallest first", () => {
    const problems: string[] = [];
    for (const g of gallery) {
      for (const [kind, source] of sourcesOf(g)) {
        const avif = parseSrcSet(source.srcSet.avif);
        const webp = parseSrcSet(source.srcSet.webp);
        const widths = avif.map(([, w]) => w);
        if (JSON.stringify(widths) !== JSON.stringify(webp.map(([, w]) => w))) {
          problems.push(`${g.id} ${kind}: AVIF and WebP widths differ`);
        }
        if (
          JSON.stringify(widths) !==
          JSON.stringify([...widths].sort((a, b) => a - b))
        ) {
          problems.push(`${g.id} ${kind}: widths not ascending`);
        }
        for (const w of widths) {
          if (!WIDTHS.includes(w)) {
            problems.push(`${g.id} ${kind}: ${w} is not a Tech §7 width`);
          }
        }
        for (const [format, entries] of [
          ["avif", avif],
          ["webp", webp],
        ] as const) {
          for (const [url] of entries) {
            if (!url.startsWith("/images/") || !url.endsWith(`.${format}`)) {
              problems.push(
                `${g.id} ${kind}: ${url} is not /images/*.${format}`,
              );
            }
            try {
              statSync(join(PUBLIC, url));
            } catch {
              problems.push(`${g.id} ${kind}: ${url} does not exist`);
            }
          }
        }
      }
    }
    expect(problems).toStrictEqual([]);
  });

  test("every file's real pixel width equals its w descriptor, its height keeps the ratio, and its format its extension", async () => {
    const problems: string[] = [];
    for (const g of gallery) {
      for (const [kind, source] of sourcesOf(g)) {
        const [rw, rh] = source.ratio.split(":").map(Number);
        for (const format of ["avif", "webp"] as const) {
          for (const [url, w] of parseSrcSet(source.srcSet[format])) {
            const m = await meta(url);
            if (m.width !== w) {
              problems.push(`${url}: ${m.width} px wide, descriptor ${w}w`);
            }
            const want = (m.width * rh) / rw;
            if (Math.abs(m.height - want) > RATIO_TOLERANCE_PX) {
              problems.push(
                `${url} (${kind}): ${m.width} x ${m.height}, not ${source.ratio}`,
              );
            }
            if (m.format !== FORMAT_OF_EXT[format]) {
              problems.push(`${url}: format ${m.format}`);
            }
            if (m.hasAlpha) problems.push(`${url}: has alpha`);
          }
        }
      }
    }
    expect(problems).toStrictEqual([]);
  });

  test("declared width and height equal the largest file's real size", async () => {
    const problems: string[] = [];
    for (const g of gallery) {
      for (const [kind, source] of sourcesOf(g)) {
        for (const format of ["avif", "webp"] as const) {
          const entries = parseSrcSet(source.srcSet[format]);
          const [url, w] = entries[entries.length - 1];
          const m = await meta(url);
          if (source.width !== w) {
            problems.push(
              `${g.id} ${kind}: width ${source.width}, largest ${w}w`,
            );
          }
          if (m.width !== source.width || m.height !== source.height) {
            problems.push(
              `${g.id} ${kind}: declared ${source.width} x ${source.height}, ${url} is ${m.width} x ${m.height}`,
            );
          }
        }
      }
    }
    expect(problems).toStrictEqual([]);
  });

  test("each plate's default ratio is brief §6's, and art-directed 4:5 mobile sources exist exactly where §6 says (G2, G3, G4, G6)", () => {
    const got = gallery.map((g) => [
      g.id,
      g.image.ratio,
      "mobile" in g ? g.mobile.ratio : null,
    ]);
    const want = gallery.map((g) => {
      const row = IMAGE_PLAN.get(g.id.toUpperCase())!;
      const mobileCrop = /\((\d+:\d+) crop\)/.exec(row[3]);
      return [g.id, row[1], mobileCrop ? mobileCrop[1] : null];
    });
    expect(got).toStrictEqual(want);
  });

  test("every file in public/images/ is a gallery file, a studio plate file, a bottle image, a hand photo or the marble mask (no orphans)", () => {
    const referenced = new Set(
      gallery.flatMap((g) =>
        sourcesOf(g).flatMap(([, s]) =>
          (["avif", "webp"] as const).flatMap((f) =>
            parseSrcSet(s.srcSet[f]).map(([url]) =>
              url.replace(/^\/images\//, ""),
            ),
          ),
        ),
      ),
    );
    const studio = /^studio(-mobile)?-\d+\.(avif|webp)$/;
    // One per shade (`pnpm bottle`, F10.5).
    const bottles = shades.map(({ id }) => `bottle-${id}-640.avif`);
    expect(imageFiles).toEqual(expect.arrayContaining(bottles));
    // Two per skin tone, one for each frame (F10.11).
    const hands = tones.flatMap(({ id }) =>
      ["desktop", "mobile"].map((frame) => `hand-${id}-${frame}.avif`),
    );
    expect(imageFiles).toEqual(expect.arrayContaining(hands));
    const orphans = imageFiles.filter(
      (name) =>
        !referenced.has(name) &&
        !studio.test(name) &&
        !bottles.includes(name) &&
        !hands.includes(name) &&
        name !== "marble-mask.avif",
    );
    expect(orphans).toStrictEqual([]);
  });

  test("the studio plate: 4:5 default and 3:2 mobile (brief §4.8, §6), AVIF and WebP at the same Tech §7 widths, real sizes as named", async () => {
    const problems: string[] = [];
    for (const [stem, [rw, rh]] of [
      ["studio", [4, 5]],
      ["studio-mobile", [3, 2]],
    ] as const) {
      const re = new RegExp(`^${stem}-(\\d+)\\.(avif|webp)$`);
      const files = imageFiles.filter((n) => re.test(n));
      const widthsBy = (ext: string) =>
        files
          .filter((n) => n.endsWith(`.${ext}`))
          .map((n) => Number(re.exec(n)![1]))
          .sort((a, b) => a - b);
      if (files.length === 0) problems.push(`${stem}: no files`);
      if (
        JSON.stringify(widthsBy("avif")) !== JSON.stringify(widthsBy("webp"))
      ) {
        problems.push(`${stem}: AVIF and WebP widths differ`);
      }
      for (const name of files) {
        const [, w, ext] = re.exec(name)!;
        if (!WIDTHS.includes(Number(w))) {
          problems.push(`${name}: not a Tech §7 width`);
        }
        const m = await meta(`/images/${name}`);
        if (m.width !== Number(w)) problems.push(`${name}: ${m.width} px wide`);
        if (Math.abs(m.height - (m.width * rh) / rw) > RATIO_TOLERANCE_PX) {
          problems.push(`${name}: ${m.width} x ${m.height}, not ${rw}:${rh}`);
        }
        if (m.format !== FORMAT_OF_EXT[ext]) {
          problems.push(`${name}: format ${m.format}`);
        }
      }
    }
    expect(problems).toStrictEqual([]);
  });

  test("the hero posters' AVIF and WebP have the JPG's size (Tech §7, Z6)", async () => {
    expect(posterFiles).toStrictEqual([
      "hero-desktop-poster.avif",
      "hero-desktop-poster.webp",
      "hero-mobile-poster.avif",
      "hero-mobile-poster.webp",
    ]);
    const sizes = await Promise.all(
      posterFiles.map(async (name) => {
        const m = await meta(`/video/${name}`);
        const jpg = await meta(`/video/${name.replace(/\.\w+$/, ".jpg")}`);
        return [name, m.format, m.width, m.height, jpg.width, jpg.height];
      }),
    );
    expect(sizes).toStrictEqual([
      ["hero-desktop-poster.avif", "heif/av1", 1920, 1080, 1920, 1080],
      ["hero-desktop-poster.webp", "webp", 1920, 1080, 1920, 1080],
      ["hero-mobile-poster.avif", "heif/av1", 720, 1280, 720, 1280],
      ["hero-mobile-poster.webp", "webp", 720, 1280, 720, 1280],
    ]);
  });
});

describe("Z5: art-directed -mobile sources stop at 1200 px (Tech §7; PRD §10, 22 Dec)", () => {
  test("Z5: no -mobile file in public/images/ (gallery or studio) is wider than 1200 px", async () => {
    const wide: string[] = [];
    for (const name of imageFiles.filter((n) => /-mobile-/.test(n))) {
      const m = await meta(`/images/${name}`);
      if (m.width > MOBILE_MAX_WIDTH) wide.push(`${name} (${m.width} px)`);
    }
    expect(wide).toStrictEqual([]);
  });

  test("Z5: content/gallery.ts lists no -mobile width above 1200", () => {
    const wide = gallery.flatMap((g) =>
      "mobile" in g
        ? (["avif", "webp"] as const).flatMap((f) =>
            parseSrcSet(g.mobile.srcSet[f])
              .filter(([, w]) => w > MOBILE_MAX_WIDTH)
              .map(([url, w]) => `${g.id}: ${url} ${w}w`),
          )
        : [],
    );
    const declared = gallery
      .filter((g) => "mobile" in g && g.mobile.width > MOBILE_MAX_WIDTH)
      .map((g) => g.id);
    expect({ wide, declared }).toStrictEqual({ wide: [], declared: [] });
  });

  test("Z5: docs/image-credits.md names no -mobile file above 1200 px", () => {
    const named = CREDIT_ROWS.flatMap((row) =>
      row.patterns
        .flatMap(expandBraces)
        .filter((p) => /-mobile-(\d+)\./.test(p))
        .filter(
          (p) => Number(/-mobile-(\d+)\./.exec(p)![1]) > MOBILE_MAX_WIDTH,
        ),
    );
    expect(named).toStrictEqual([]);
  });
});

describe("gallery copy is brief §5.7, verbatim, both ways (W2, Z1)", () => {
  test("the brief table parses into G1 to G8", () => {
    expect(BRIEF_GALLERY.map((c) => c[0])).toStrictEqual([
      "G1",
      "G2",
      "G3",
      "G4",
      "G5",
      "G6",
      "G7",
      "G8",
    ]);
    for (const c of BRIEF_GALLERY) expect(c).toHaveLength(3);
  });

  test("[id, caption, alt] of content/gallery.ts equal the brief rows, in G1 to G8 order", () => {
    expect(
      gallery.map((g) => [g.id.toUpperCase(), g.caption, g.alt]),
    ).toStrictEqual(BRIEF_GALLERY);
  });

  test("every gallery string is in brief §5.7, and every §5.7 caption and alt is in gallery.ts", () => {
    const section = between(BRIEF, "### 5.7", "### 5.8");
    const strings: string[] = gallery.flatMap((g) => [g.caption, g.alt]);
    expect(strings.filter((s) => !section.includes(s))).toStrictEqual([]);
    const briefStrings = BRIEF_GALLERY.flatMap((c) => [c[1], c[2]]);
    expect(briefStrings.filter((s) => !strings.includes(s))).toStrictEqual([]);
  });

  test("brief §6 subjects name the same caption as §5.7 (G8 nails only, no bottle, W6)", () => {
    const mismatched = BRIEF_GALLERY.filter(([id, caption]) => {
      const subject = IMAGE_PLAN.get(id)![4];
      return !subject.startsWith(caption);
    }).map(([id]) => id);
    expect(mismatched).toStrictEqual([]);
    expect(IMAGE_PLAN.get("G8")![4]).toMatch(/nails only, no bottle/);
    const g8 = gallery.find((g) => g.id === "g8")!;
    expect(`${g8.caption} ${g8.alt}`).not.toMatch(/bottle/i);
  });

  test("hygiene: no em dash, no banned phrase, no empty alt or caption", () => {
    const banned = [
      ...between(AGENTS, "Banned:", "\n").matchAll(/"([^"]+)"/g),
    ].map((m) => m[1].toLowerCase());
    expect(banned.length).toBeGreaterThan(10);
    const problems: string[] = [];
    for (const g of gallery) {
      for (const [field, text] of [
        ["caption", g.caption],
        ["alt", g.alt],
      ] as const) {
        if (text.trim() === "") problems.push(`${g.id}.${field} empty`);
        if (text.includes("—")) problems.push(`${g.id}.${field} em dash`);
        for (const b of banned) {
          if (text.toLowerCase().includes(b)) {
            problems.push(`${g.id}.${field}: "${b}"`);
          }
        }
      }
    }
    expect(problems).toStrictEqual([]);
  });
});

describe("studio plate copy is brief §5.8, verbatim (Z1)", () => {
  test("studio.imageCaption", () => {
    expect(BRIEF_COPY.get("studio.imageCaption")).toBeDefined();
    expect(copy.studio.imageCaption).toBe(
      BRIEF_COPY.get("studio.imageCaption"),
    );
    expect(copy.studio.imageCaption).toBe(
      "Brushes, files and cuticle oil at the nail desk",
    );
  });

  test("studio.imageAlt", () => {
    expect(BRIEF_COPY.get("studio.imageAlt")).toBeDefined();
    expect(copy.studio.imageAlt).toBe(BRIEF_COPY.get("studio.imageAlt"));
  });
});

describe("no metadata in shipped images (Tech §7: EXIF, ICC, XMP, IPTC stripped)", () => {
  const files = [
    ...imageFiles.map((n) => `/images/${n}`),
    ...posterFiles.map((n) => `/video/${n}`),
  ];

  test("control: the container reader finds EXIF, XMP and ICC when they are there", async () => {
    const xmp =
      '<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"></x:xmpmeta><?xpacket end="w"?>';
    const base = sharp({
      create: {
        width: 64,
        height: 64,
        channels: 3,
        background: { r: 200, g: 120, b: 140 },
      },
    })
      .withIccProfile("srgb")
      .withExif({ IFD0: { Copyright: "QA control" } })
      .withXmp(xmp);
    const webp = readContainer(await base.clone().webp().toBuffer());
    expect(webp.chunks).toEqual(
      expect.arrayContaining(["VP8X", "ICCP", "EXIF", "XMP "]),
    );
    expect(webp.vp8xFlags).toStrictEqual({ icc: true, exif: true, xmp: true });
    const avif = readContainer(await base.clone().avif().toBuffer());
    expect(avif.itemTypes).toContain("av01");
    expect(avif.itemTypes).toContain("Exif");
    expect(avif.itemTypes).toContain("mime");
    expect(avif.colr.some((k) => k === "prof" || k === "rICC")).toBe(true);
    // And a plain encode, like `pnpm images`, has none of them.
    const plain = sharp({
      create: { width: 64, height: 64, channels: 3, background: "#c87890" },
    });
    const plainAvif = readContainer(await plain.clone().avif().toBuffer());
    expect(plainAvif.itemTypes).toStrictEqual(["av01"]);
    expect(plainAvif.colr.every((k) => k === "nclx")).toBe(true);
  });

  test("sharp reports no EXIF, ICC, XMP or IPTC", async () => {
    const found: string[] = [];
    for (const f of files) {
      const { sharpMeta } = await meta(f);
      for (const [k, v] of Object.entries(sharpMeta)) {
        if (v) found.push(`${f}: ${k}`);
      }
    }
    expect(files.length).toBeGreaterThan(100);
    expect(found).toStrictEqual([]);
  });

  test("the containers carry no metadata: WebP only VP8/VP8L/VP8X/ALPH chunks with no ICC/EXIF/XMP flags; AVIF no Exif or mime (XMP) items and no ICC colr (prof, rICC)", () => {
    const found: string[] = [];
    const WEBP_OK = new Set(["VP8 ", "VP8L", "VP8X", "ALPH"]);
    for (const f of files) {
      const c = readContainer(readFileSync(join(PUBLIC, f)));
      if (f.endsWith(".webp")) {
        for (const id of c.chunks) {
          if (!WEBP_OK.has(id)) found.push(`${f}: chunk ${id}`);
        }
        if (c.vp8xFlags && Object.values(c.vp8xFlags).some(Boolean)) {
          found.push(`${f}: VP8X flags ${JSON.stringify(c.vp8xFlags)}`);
        }
      } else {
        if (c.itemTypes.length === 0) found.push(`${f}: no items parsed`);
        for (const t of c.itemTypes) {
          if (t !== "av01") found.push(`${f}: item ${t}`);
        }
        for (const kind of c.colr) {
          // nclx is colour code points (primaries, transfer, matrix), not a profile.
          if (kind !== "nclx") found.push(`${f}: colr ${kind}`);
        }
      }
    }
    expect(found).toStrictEqual([]);
  });
});

describe("marble mask (DS §6; brief §6; PRD §10, W3, Z4)", () => {
  test("public/images/marble-mask.avif is an AVIF of at most 30 KB (30,720 B)", async () => {
    const m = await meta("/images/marble-mask.avif");
    expect(m.format).toBe("heif/av1");
    expect(m.bytes).toBeLessThanOrEqual(MARBLE_MAX_BYTES);
  });

  test("greyscale with no alpha (a luminance mask, Z4)", async () => {
    const m = await meta("/images/marble-mask.avif");
    expect(m.hasAlpha).toBe(false);
    const { data, info } = await sharp(join(IMAGES, "marble-mask.avif"))
      .raw()
      .toBuffer({ resolveWithObject: true });
    let worst = 0;
    for (let i = 0; i < data.length; i += info.channels) {
      worst = Math.max(
        worst,
        Math.abs(data[i] - data[i + 1]),
        Math.abs(data[i + 1] - data[i + 2]),
      );
    }
    expect(worst).toBeLessThanOrEqual(GREY_TOLERANCE);
  });

  test("veins light, stone black: most pixels are dark and some are near white", async () => {
    const { data, info } = await sharp(join(IMAGES, "marble-mask.avif"))
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const n = info.width * info.height;
    let dark = 0;
    let light = 0;
    for (let i = 0; i < data.length; i += info.channels) {
      if (data[i] < 32) dark += 1;
      if (data[i] > 200) light += 1;
    }
    expect(dark / n).toBeGreaterThan(0.5);
    expect(light).toBeGreaterThan(0);
  });

  test("Z4: every source that uses the mask sets mask-mode: luminance (vacuous until a component uses it)", () => {
    const users: string[] = [];
    const missing: string[] = [];
    const visit = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) visit(path);
        else if (/\.(css|tsx?|mjs)$/.test(name)) {
          const text = readFileSync(path, "utf8");
          if (text.includes("marble-mask")) {
            users.push(path);
            if (!/mask-mode:\s*luminance|mask-luminance/.test(text)) {
              missing.push(path);
            }
          }
        }
      }
    };
    for (const dir of ["app", "components"]) visit(join(REPO, dir));
    expect(missing).toStrictEqual([]);
    // Tech §7 and DS §6 state the rule; the mask file exists.
    expect(TECH).toMatch(/mask-mode: luminance/);
  });
});

describe("credits: docs/image-credits.md (F5.4, N6; PRD §10, Z1, W3)", () => {
  test("every file in public/images/ is covered by a credited row", () => {
    expect(imageFiles.length).toBeGreaterThan(0);
    expect(
      imageFiles.filter((n) => creditFor(`public/images/${n}`).length === 0),
    ).toStrictEqual([]);
  });

  test("N6: every image and video file in public/video/ (posters included) is covered by a credited row", () => {
    const files = readdirSync(VIDEO).filter((n) => !n.startsWith("."));
    expect(
      files.filter((n) => creditFor(`public/video/${n}`).length === 0),
    ).toStrictEqual([]);
  });

  test("no credit points at a missing path: each named file exists, each glob matches a file", () => {
    const missing: string[] = [];
    const listing = (dir: string) => {
      try {
        return readdirSync(join(REPO, dir));
      } catch {
        return [];
      }
    };
    for (const row of CREDIT_ROWS) {
      for (const pattern of row.patterns.flatMap(expandBraces)) {
        const dir = dirname(pattern);
        if (pattern.includes("*")) {
          const re = globRegex(pattern);
          if (!listing(dir).some((n) => re.test(`${dir}/${n}`))) {
            missing.push(pattern);
          }
        } else {
          try {
            statSync(join(REPO, pattern));
          } catch {
            missing.push(pattern);
          }
        }
      }
    }
    expect(missing).toStrictEqual([]);
  });

  test("each brief §6 stock slot's credit row names that Pexels photo page, its author's profile and the Pexels Licence (Z1)", () => {
    const problems: string[] = [];
    for (const [slot, stem] of Object.entries(SLOT_STEMS)) {
      const plan = IMAGE_PLAN.get(slot);
      if (!plan) {
        problems.push(`${slot}: not in brief §6`);
        continue;
      }
      const id = /Pexels (\d+)/.exec(plan[6])?.[1];
      if (!id) {
        problems.push(`${slot}: brief §6 names no Pexels photo`);
        continue;
      }
      const file =
        stem === "marble-mask"
          ? "public/images/marble-mask.avif"
          : `public/images/${stem}-480.avif`;
      const rows = creditFor(file);
      if (rows.length !== 1) {
        problems.push(`${slot}: ${rows.length} credit rows for ${file}`);
        continue;
      }
      const [, source, author, licence] = rows[0].cells;
      if (
        !new RegExp(`https://www\\.pexels\\.com/photo/[\\w-]*-${id}/`).test(
          source,
        )
      ) {
        problems.push(`${slot}: source is not Pexels photo page ${id}`);
      }
      if (/images\.pexels\.com/.test(source)) {
        problems.push(`${slot}: CDN URL instead of the photo page`);
      }
      if (!/https:\/\/www\.pexels\.com\/@[\w-]+\//.test(author)) {
        problems.push(`${slot}: no author profile URL`);
      }
      if (!/^Pexels Licence\b/.test(licence)) {
        problems.push(`${slot}: licence "${licence.slice(0, 30)}"`);
      }
    }
    expect(problems).toStrictEqual([]);
  });

  test("Z1: the photo ids are the ones PRD §10 records (G1 34971922, G3 15491629, G4 12653044, G5 14753641, G8 7482217, studio 7755452)", () => {
    const want: Record<string, string> = {
      G1: "34971922",
      G3: "15491629",
      G4: "12653044",
      G5: "14753641",
      G8: "7482217",
      "The studio plate": "7755452",
      // W2 and W3 stand (PRD §10, 21 Dec).
      G2: "32334805",
      G6: "17471377",
      G7: "34835300",
      "Marble watermark": "4709531",
    };
    const prd = doc("docs/PRD.md");
    for (const id of [
      "34971922",
      "15491629",
      "12653044",
      "14753641",
      "7482217",
      "7755452",
    ]) {
      expect(prd).toContain(id);
    }
    const got = Object.fromEntries(
      Object.keys(want).map((slot) => [
        slot,
        /Pexels (\d+)/.exec(IMAGE_PLAN.get(slot)?.[6] ?? "")?.[1],
      ]),
    );
    expect(got).toStrictEqual(want);
  });

  test("no AI or reference-only image ships but Goran's own hand photo (Z1 replaces W1, W4, W5; J24; N6)", () => {
    const rows = CREDIT_ROWS.filter((row) =>
      row.patterns.some((p) => p.startsWith("public/images/")),
    );
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      const isHand = row.patterns.every((p) =>
        p.startsWith("public/images/hand-"),
      );
      expect(/AI generated/i.test(row.cells[1]), row.cells[0]).toBe(isHand);
      expect(row.cells[1]).not.toMatch(/reference-only/);
    }
  });
});

describe("the hand in six skin tones (F10.11; Tech §7; DS §3.3; PRD §10, 30 Dec, J24)", () => {
  /** HandArt's frames: 690 × 400 at most, twice; 172 × 220, three times. */
  const SIZE = { desktop: [1380, 800], mobile: [516, 660] } as const;
  const frames = ["desktop", "mobile"] as const;
  const alphaOf = async (name: string) => {
    const { data, info } = await sharp(join(IMAGES, name))
      .extractChannel("alpha")
      .raw()
      .toBuffer({ resolveWithObject: true });
    return { data, width: info.width, height: info.height };
  };

  test.each(frames)(
    "every %s file is an AVIF with alpha at the frame's size, no metadata, at most 50 KB",
    async (frame) => {
      for (const { id } of tones) {
        const name = `hand-${id}-${frame}.avif`;
        const file = readFileSync(join(IMAGES, name));
        const m = await sharp(file).metadata();
        expect([m.width, m.height], name).toStrictEqual([...SIZE[frame]]);
        expect(m.hasAlpha, name).toBe(true);
        expect([m.exif, m.icc, m.xmp, m.iptc], name).toStrictEqual(
          Array(4).fill(undefined),
        );
        expect(file.length, name).toBeLessThanOrEqual(50_000);
      }
    },
  );

  test.each(frames)(
    "all %s files are cut out alike, so a cross-fade never moves, and no finger touches the edge",
    async (frame) => {
      const want = await alphaOf(`hand-${defaultTone}-${frame}.avif`);
      const { width, height } = want;
      // The wrist leaves through one edge: the right one, or the bottom.
      const edges = {
        top: Array.from({ length: width }, (_, x) => x),
        left: Array.from({ length: height }, (_, y) => y * width),
        ...(frame === "desktop"
          ? {
              bottom: Array.from(
                { length: width },
                (_, x) => (height - 1) * width + x,
              ),
            }
          : {
              right: Array.from(
                { length: height },
                (_, y) => y * width + width - 1,
              ),
            }),
      };
      for (const [edge, at] of Object.entries(edges)) {
        expect(Math.max(...at.map((i) => want.data[i])), edge).toBeLessThan(8);
      }
      for (const { id } of tones) {
        const { data } = await alphaOf(`hand-${id}-${frame}.avif`);
        let apart = 0;
        for (let i = 0; i < data.length; i += 1) {
          if (data[i] > 128 !== want.data[i] > 128) apart += 1;
        }
        expect(apart / data.length, id).toBeLessThan(0.001);
      }
    },
  );

  test("the tones run from light to dark, as in the picker", async () => {
    const light: number[] = [];
    for (const { id } of tones) {
      // The back of the hand: skin only.
      const { channels } = await sharp(join(IMAGES, `hand-${id}-desktop.avif`))
        .extract({ left: 760, top: 400, width: 200, height: 120 })
        .removeAlpha()
        .stats();
      light.push(channels[0].mean + channels[1].mean + channels[2].mean);
    }
    expect(light).toStrictEqual([...light].sort((a, b) => b - a));
  });
});
