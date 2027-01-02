/**
 * Built-HTML checks for the layout (T1.5 QA; PRD §10, 17 Dec, D24).
 *
 * Reads `out/index.html` after `pnpm build` and checks what only the static
 * export shows: every `tel:` href (F2.1), the fictional-brand note in the
 * footer (PRD §6 item 12, AGENTS hard rule 6), `noindex` (D8),
 * `viewport-fit=cover` (D16), the skip link and `main` (D7), the landmarks and
 * their names, the bar last in the tab order (D14), the logos (D11), the
 * portfolio link rule (D10), the hero (T2.1: one h1 with its one `<em>`, the
 * poster `<picture>`, the two complementary poster preloads, its two links,
 * no video or button yet, DOM order h1, lead, CTA row), Offers (T2.4: the
 * live region, the S5 stack, the no-JS list, P2, the T4.1 hooks, no Offers
 * copy in any JS file, the band selection rule), the Gallery and the closed
 * Lightbox (T2.5: plates, sources, Tech §7 `sizes`, slides, labels), the Shade
 * studio (T2.6: the default look, pickers, live region, no-JS classes, no shade
 * data in any JS file), the last four sections (T2.7 to T2.10: order, the
 * studio plate, FAQ and its JSON-LD, the reviews, the empty status, the hours
 * and the map), the fonts (the
 * italic Bodoni shares the roman's family and is not preloaded, V2), that
 * every class in the HTML has CSS behind it (Tailwind source scan) and the
 * copy hygiene of the rendered text. Every page of the export has the note,
 * `noindex` and a `tel:` link (R7); the 404 (F9.1) and the metadata, JSON-LD,
 * robots, sitemap and share image (N4) are checked here too.
 * Copy, labels and the phone number come from `content/` and `lib/`, never typed.
 *
 * Missing or stale `out/`: the suite is skipped, and its title says why. CI
 * runs `test` before `build`, so `out/` does not exist there yet and a failing
 * suite would turn every CI run red. A build older than the newest source file
 * would test the wrong HTML, so it is skipped too. Set `BUILT_HTML=required`
 * (for example in a CI step after `pnpm build`) to turn both cases into a
 * failure instead.
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { isValidElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { beforeAll, describe, expect, test } from "vitest";

import { Gallery } from "@/components/sections/Gallery";
import { Lightbox } from "@/components/ui/Lightbox";
import { copy, sections, type SectionId } from "@/content/copy";
import {
  gallery,
  studioPlate,
  type GalleryImage,
  type ImageRatio,
} from "@/content/gallery";
import { offerCopy, offers } from "@/content/offers";
import { priceCategories, type CategoryId } from "@/content/prices";
import {
  defaultLook,
  defaultTone,
  finishes,
  shades,
  shapes,
  tones,
} from "@/content/shades";
import { studio } from "@/content/studio";
import { testimonials } from "@/content/testimonials";
import { getDiscount } from "@/lib/bundle";
import { fill, withDerivedIds } from "@/lib/fill";
import { portfolioHref, sectionHref, telHref } from "@/lib/links";
import { lookLabels } from "@/lib/look";
import { formatPrice, formatPriceParts } from "@/lib/price";
import { faqEntries, faqPageSchema, nailSalonSchema } from "@/lib/schema";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(REPO, "out");
const INDEX = join(OUT, "index.html");
const NOT_FOUND = join(OUT, "404.html");
const REQUIRED = process.env.BUILT_HTML === "required";

type LightboxProps = ComponentProps<typeof Lightbox>;

/* ------------------------------------------------------------------------ */
/* Is there a fresh build?                                                   */
/* ------------------------------------------------------------------------ */

/** Newest mtime of the files the build reads (sources, content, assets, config). */
function newestSource(): number {
  const roots = ["app", "components", "content", "lib", "public"];
  const files = [
    "next.config.ts",
    "package.json",
    "pnpm-lock.yaml",
    "tsconfig.json",
  ];
  let newest = 0;
  const visit = (path: string) => {
    const stat = statSync(path);
    if (stat.isDirectory()) {
      for (const name of readdirSync(path)) visit(join(path, name));
    } else {
      newest = Math.max(newest, stat.mtimeMs);
    }
  };
  for (const root of roots) {
    const path = join(REPO, root);
    if (existsSync(path)) visit(path);
  }
  for (const file of files) {
    const path = join(REPO, file);
    if (existsSync(path)) newest = Math.max(newest, statSync(path).mtimeMs);
  }
  return newest;
}

function buildState(): "fresh" | "missing" | "stale" {
  if (!existsSync(INDEX)) return "missing";
  return statSync(INDEX).mtimeMs < newestSource() ? "stale" : "fresh";
}

const STATE = buildState();
const SKIP = STATE !== "fresh" && !REQUIRED;
const TITLE =
  STATE === "fresh"
    ? "built HTML (out/index.html)"
    : `built HTML (out/index.html is ${STATE}: run pnpm build first${
        REQUIRED ? ", BUILT_HTML=required" : ", skipped"
      })`;

/* ------------------------------------------------------------------------ */
/* A small HTML parser: elements, attributes, text, raw-text elements        */
/* ------------------------------------------------------------------------ */

type Node = El | Text;
type El = {
  kind: "el";
  tag: string;
  attrs: Record<string, string>;
  kids: Node[];
  parent: El | null;
};
type Text = { kind: "text"; text: string; raw: boolean; parent: El };

const VOID = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "source",
  "track",
  "wbr",
]);
const RAW_TEXT = new Set(["script", "style", "textarea", "title"]);

function decode(text: string): string {
  return text.replace(
    /&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,
    (_, ref: string) => {
      const lower = ref.toLowerCase();
      if (lower.startsWith("#x")) {
        return String.fromCodePoint(parseInt(lower.slice(2), 16));
      }
      if (lower.startsWith("#")) {
        return String.fromCodePoint(parseInt(lower.slice(1), 10));
      }
      return { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " }[
        lower
      ]!;
    },
  );
}

/** Parses a whole document; throws on a close tag that does not match. */
function parseDocument(html: string): El {
  const root: El = {
    kind: "el",
    tag: "#document",
    attrs: {},
    kids: [],
    parent: null,
  };
  const stack: El[] = [root];
  const token =
    /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/([a-zA-Z][\w:-]*)\s*>|<([a-zA-Z][\w:-]*)((?:\s+[^\s"'>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*(\/?)>/gi;
  let at = 0;
  const pushText = (text: string, raw = false) => {
    if (text === "") return;
    const parent = stack[stack.length - 1];
    parent.kids.push({
      kind: "text",
      text: raw ? text : decode(text),
      raw,
      parent,
    });
  };

  for (let m = token.exec(html); m !== null; m = token.exec(html)) {
    pushText(html.slice(at, m.index));
    at = token.lastIndex;
    const [whole, closeTag, openTag, attrText, selfClose] = m;
    if (whole.startsWith("<!")) continue;

    if (closeTag !== undefined) {
      const tag = closeTag.toLowerCase();
      const closed = stack.pop()!;
      if (closed.tag !== tag) {
        throw new Error(`</${tag}> closes <${closed.tag}> at ${m.index}`);
      }
      continue;
    }

    const tag = openTag.toLowerCase();
    const parent = stack[stack.length - 1];
    const attrs: Record<string, string> = {};
    for (const a of attrText.matchAll(
      /([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g,
    )) {
      attrs[a[1].toLowerCase()] = decode(a[2] ?? a[3] ?? a[4] ?? "");
    }
    const el: El = { kind: "el", tag, attrs, kids: [], parent };
    parent.kids.push(el);

    if (VOID.has(tag) || selfClose === "/") continue;
    if (RAW_TEXT.has(tag)) {
      const end = html.toLowerCase().indexOf(`</${tag}`, at);
      if (end === -1) throw new Error(`unclosed <${tag}>`);
      stack.push(el);
      pushText(html.slice(at, end), tag !== "title" && tag !== "textarea");
      stack.pop();
      const close = html.indexOf(">", end);
      at = close + 1;
      token.lastIndex = at;
      continue;
    }
    stack.push(el);
  }
  pushText(html.slice(at));
  if (stack.length !== 1) {
    throw new Error(`unclosed <${stack[stack.length - 1].tag}>`);
  }
  return root;
}

function elements(root: El): El[] {
  const out: El[] = [];
  const walk = (el: El) => {
    for (const kid of el.kids) {
      if (kid.kind === "el") {
        out.push(kid);
        walk(kid);
      }
    }
  };
  walk(root);
  return out;
}

const byTag = (root: El, tag: string) =>
  elements(root).filter((el) => el.tag === tag);

/** Text a reader gets: no script or style contents, whitespace collapsed. */
function textOf(el: El): string {
  const parts: string[] = [];
  const walk = (node: Node) => {
    if (node.kind === "text") {
      if (!node.raw) parts.push(node.text);
      return;
    }
    if (node.tag === "script" || node.tag === "style") return;
    for (const kid of node.kids) walk(kid);
  };
  walk(el);
  return parts.join("").replace(/\s+/g, " ").trim();
}

function ancestors(el: El): El[] {
  const out: El[] = [];
  for (let p = el.parent; p !== null; p = p.parent) out.push(p);
  return out;
}

/** Every JSON-LD script of a document: its raw text and the parsed data. */
function jsonLd(root: El) {
  return elements(root)
    .filter(
      (el) => el.tag === "script" && el.attrs.type === "application/ld+json",
    )
    .map((el) => {
      const [json] = el.kids;
      const raw = json?.kind === "text" ? json.text : "";
      return { raw, data: JSON.parse(raw) as Record<string, unknown> };
    });
}

/** The contents of every <meta> with this name or property. */
const metas = (root: El, key: string) =>
  byTag(root, "meta")
    .filter((el) => el.attrs.name === key || el.attrs.property === key)
    .map((el) => el.attrs.content);

/** The hrefs of every <link> with this rel. */
const linkHrefs = (root: El, rel: string) =>
  byTag(root, "link")
    .filter((el) => el.attrs.rel === rel)
    .map((el) => el.attrs.href);

const inside = (el: El, container: El) => ancestors(el).includes(container);

/** Sequentially focusable in the static markup (CSS visibility aside). */
function isFocusable(el: El): boolean {
  if (ancestors(el).some((a) => "hidden" in a.attrs || "inert" in a.attrs)) {
    return false;
  }
  if ("hidden" in el.attrs || "disabled" in el.attrs) return false;
  const tabindex = el.attrs.tabindex;
  if (tabindex !== undefined) return Number(tabindex) >= 0;
  switch (el.tag) {
    case "a":
    case "area":
      return "href" in el.attrs;
    case "button":
    case "select":
    case "textarea":
    case "iframe":
      return true;
    case "input":
      return el.attrs.type !== "hidden";
    case "summary":
      return el.parent?.tag === "details";
    default:
      return el.attrs.contenteditable !== undefined;
  }
}

/* ------------------------------------------------------------------------ */
/* Tests                                                                     */
/* ------------------------------------------------------------------------ */

describe.skipIf(SKIP)(TITLE, () => {
  let doc: El;
  let body: El;
  let all: El[];
  let footer: El;
  let header: El;
  let bar: El;

  const navNamed = (label: string) =>
    byTag(body, "nav").filter((nav) => nav.attrs["aria-label"] === label);

  beforeAll(() => {
    expect(STATE, `out/index.html is ${STATE}: run pnpm build first`).toBe(
      "fresh",
    );
    doc = parseDocument(readFileSync(INDEX, "utf8"));
    all = elements(doc);
    body = byTag(doc, "body")[0];
    header = byTag(body, "header")[0];
    footer = byTag(body, "footer")[0];
    bar = navNamed(copy.bottomBar.label)[0];
  });

  describe("F2.1: every Call is a tel: link to the content number", () => {
    test("every a[href^='tel:'] equals 'tel:' + studio.phoneE164, at least one", () => {
      const tel = all.filter(
        (el) => el.tag === "a" && (el.attrs.href ?? "").startsWith("tel:"),
      );
      expect(tel.length).toBeGreaterThanOrEqual(1);
      for (const a of tel) {
        expect(a.attrs.href).toBe(`tel:${studio.phoneE164}`);
        expect(a.attrs.href).toBe(telHref());
      }
    });

    test("no other element or attribute carries a tel: target", () => {
      const others = all.filter((el) =>
        Object.entries(el.attrs).some(
          ([name, value]) =>
            /^\s*tel:/i.test(value) && !(el.tag === "a" && name === "href"),
        ),
      );
      expect(others.map((el) => el.tag)).toStrictEqual([]);
    });

    test("header, footer and bottom bar each hold one tel: link", () => {
      for (const region of [header, footer, bar]) {
        const tel = elements(region).filter(
          (el) => el.tag === "a" && el.attrs.href === telHref(),
        );
        expect(tel).toHaveLength(1);
      }
    });

    test("header and bar Call read as the content label plus the hidden suffix", () => {
      const name = copy.header.call.text + copy.header.call.hiddenSuffix;
      const barName =
        copy.bottomBar.call.text + copy.bottomBar.call.hiddenSuffix;
      const callIn = (region: El) =>
        elements(region).find(
          (el) => el.tag === "a" && el.attrs.href === telHref(),
        )!;
      expect(textOf(callIn(header))).toBe(name);
      expect(textOf(callIn(bar))).toBe(barName);
    });

    test("the footer phone link shows studio.phoneDisplay", () => {
      const a = elements(footer).find(
        (el) => el.tag === "a" && el.attrs.href === telHref(),
      )!;
      expect(textOf(a)).toBe(studio.phoneDisplay);
    });
  });

  describe("PRD §6 item 12 and AGENTS hard rule 6: the footer", () => {
    test("exactly one footer, and its note is copy.footer.note, once", () => {
      expect(byTag(body, "footer")).toHaveLength(1);
      const note = copy.footer.note;
      const text = textOf(footer);
      expect(text.split(note).length - 1).toBe(1);
      const paragraphs = elements(footer).filter(
        (el) => el.tag === "p" && textOf(el) === note,
      );
      expect(paragraphs).toHaveLength(1);
    });

    test("the note appears nowhere else in the rendered text", () => {
      expect(textOf(body).split(copy.footer.note).length - 1).toBe(1);
    });

    test("the address lines and the copyright line come from content", () => {
      const text = textOf(footer);
      for (const line of studio.addressLines) expect(text).toContain(line);
      const [before, after] = copy.footer.copyright.split("{year}");
      const line = elements(footer).filter(
        (el) =>
          el.tag === "p" &&
          textOf(el).startsWith(before) &&
          textOf(el).endsWith(after),
      );
      expect(line).toHaveLength(1);
      const year = textOf(line[0]).slice(
        before.length,
        textOf(line[0]).length - after.length,
      );
      expect(year).toMatch(/^\d{4}$/);
    });

    test("Design system, Case study and Back to top links ship (D12)", () => {
      const nav = navNamed(copy.footer.linksLabel)[0];
      const links = elements(nav)
        .filter((el) => el.tag === "a")
        .map((a) => [textOf(a), a.attrs.href]);
      expect(links).toContainEqual([copy.footer.designSystem, "/styleguide/"]);
      expect(links).toContainEqual([copy.footer.caseStudy, "/case-study/"]);
      expect(links).toContainEqual([copy.footer.backToTop, "#top"]);
    });

    test("the portfolio link follows portfolioHref() (D10)", () => {
      const href = portfolioHref();
      const portfolio = all.filter(
        (el) => el.tag === "a" && textOf(el) === copy.footer.portfolio,
      );
      if (href === null) {
        expect(portfolio.map((el) => el.attrs.href)).toStrictEqual([]);
        expect(textOf(body)).not.toContain(copy.footer.portfolio);
        expect(all.some((el) => el.attrs.href === studio.portfolioUrl)).toBe(
          false,
        );
      } else {
        expect(portfolio).toHaveLength(1);
        expect(portfolio[0].attrs.href).toBe(href);
      }
    });

    test("the badge is the logo at 156 × 156 with alt studio.name, lazy (D11)", () => {
      const imgs = elements(footer).filter((el) => el.tag === "img");
      expect(imgs).toHaveLength(1);
      expect(imgs[0].attrs).toMatchObject({
        src: "/brand/logo.svg",
        alt: studio.name,
        width: "156",
        height: "156",
        loading: "lazy",
      });
    });
  });

  describe("document head (D8, D16, lang)", () => {
    test('<html lang="en">', () => {
      expect(byTag(doc, "html")[0].attrs.lang).toBe("en");
    });

    test("robots meta is noindex (AGENTS hard rule 6, D8)", () => {
      const robots = all.filter(
        (el) => el.tag === "meta" && el.attrs.name === "robots",
      );
      expect(robots).toHaveLength(1);
      expect(robots[0].attrs.content.split(/\s*,\s*/)).toContain("noindex");
    });

    test("viewport meta has viewport-fit=cover (D16)", () => {
      const viewport = all.filter(
        (el) => el.tag === "meta" && el.attrs.name === "viewport",
      );
      expect(viewport).toHaveLength(1);
      expect(viewport[0].attrs.content.split(/\s*,\s*/)).toContain(
        "viewport-fit=cover",
      );
    });
  });

  describe("skip link, main and landmarks (D7, D14)", () => {
    test("the first focusable element is the skip link to #main", () => {
      const first = elements(body).find(isFocusable)!;
      expect(first.tag).toBe("a");
      expect(first.attrs.href).toBe("#main");
      expect(textOf(first)).toBe(copy.global.skipLink);
    });

    test("exactly one main, id main, no tabindex, one element with that id", () => {
      const mains = byTag(body, "main");
      expect(mains).toHaveLength(1);
      expect(mains[0].attrs.id).toBe("main");
      expect("tabindex" in mains[0].attrs).toBe(false);
      expect(all.filter((el) => el.attrs.id === "main")).toHaveLength(1);
      expect(all.some((el) => el.attrs.role === "main")).toBe(false);
    });

    test("#top links target body, so the next Tab after them is the skip link", () => {
      // Without an element, "#top" still scrolls up but leaves the sequential
      // focus start where it was; body#top moves it before the skip link.
      expect(all.some((el) => el.attrs.href === "#top")).toBe(true);
      const targets = all.filter((el) => el.attrs.id === "top");
      expect(targets.map((el) => el.tag)).toStrictEqual(["body"]);
    });

    test("one header and one footer, both outside main (banner, contentinfo)", () => {
      const main = byTag(body, "main")[0];
      expect(byTag(body, "header")).toHaveLength(1);
      expect(inside(header, main)).toBe(false);
      expect(inside(footer, main)).toBe(false);
    });

    test("three navs, each named from content, names unique", () => {
      const labels = byTag(body, "nav").map((nav) => nav.attrs["aria-label"]);
      expect(labels).toStrictEqual([
        copy.header.navLabel,
        copy.footer.linksLabel,
        copy.bottomBar.label,
      ]);
      expect(inside(navNamed(copy.header.navLabel)[0], header)).toBe(true);
      expect(inside(navNamed(copy.footer.linksLabel)[0], footer)).toBe(true);
    });

    test("header anchors are the five content nav items, in order (D6)", () => {
      const nav = navNamed(copy.header.navLabel)[0];
      const links = elements(nav)
        .filter((el) => el.tag === "a")
        .map((a) => [textOf(a), a.attrs.href]);
      expect(links).toStrictEqual(
        copy.header.nav.map((item) => [
          item.label,
          sectionHref(item.section, { onHome: true }),
        ]),
      );
    });

    test("the bottom bar comes last and holds the last focusable elements (D14)", () => {
      const focusable = elements(body).filter(isFocusable);
      const inBar = focusable.filter((el) => inside(el, bar));
      expect(inBar).toHaveLength(3);
      expect(focusable.slice(-3).map((el) => el.attrs.href)).toStrictEqual(
        inBar.map((el) => el.attrs.href),
      );
      expect(focusable.slice(-3).every((el, i) => el === inBar[i])).toBe(true);
      // Nothing but scripts follows the bar in the DOM.
      const flat = elements(body);
      const after = flat
        .slice(flat.indexOf(bar) + 1)
        .filter((el) => !inside(el, bar) && el.tag !== "script");
      expect(after.map((el) => el.tag)).toStrictEqual([]);
    });

    test("bar cells: Call, Prices to #prices, Hours to #visit (brief §4.13)", () => {
      const links = elements(bar)
        .filter((el) => el.tag === "a")
        .map((a) => [textOf(a), a.attrs.href]);
      const { call, prices, hours } = copy.bottomBar;
      expect(links).toStrictEqual([
        [call.text + call.hiddenSuffix, telHref()],
        [prices.label, sectionHref(prices.section, { onHome: true })],
        [hours.label, sectionHref(hours.section, { onHome: true })],
      ]);
    });
  });

  describe("images (D11, definition of done)", () => {
    test("the header wordmark: alt header.logoLabel, eager, links to #top", () => {
      const imgs = elements(header).filter((el) => el.tag === "img");
      expect(imgs).toHaveLength(1);
      expect(imgs[0].attrs).toMatchObject({
        src: "/brand/logo-wordmark.svg",
        alt: copy.header.logoLabel,
        loading: "eager",
        width: "219",
        height: "46",
      });
      expect(imgs[0].parent!.tag).toBe("a");
      expect(imgs[0].parent!.attrs.href).toBe("#top");
    });

    test("the wordmark is not preloaded (D11: eager, without preload)", () => {
      const preloads = all.filter(
        (el) =>
          el.tag === "link" &&
          el.attrs.rel === "preload" &&
          (el.attrs.href ?? "").includes("logo-wordmark"),
      );
      expect(preloads.map((el) => el.attrs.href)).toStrictEqual([]);
    });

    test("every img has width, height and a non-empty alt; only the hand, in an aria-hidden box, has an empty one", () => {
      for (const img of byTag(body, "img")) {
        expect(img.attrs.width).toMatch(/^\d+$/);
        expect(img.attrs.height).toMatch(/^\d+$/);
        const isHand = (img.attrs.src ?? "").startsWith("/images/hand-");
        if (isHand) {
          expect(img.attrs.alt).toBe("");
          expect(
            ancestors(img).some((a) => a.attrs["aria-hidden"] === "true"),
          ).toBe(true);
        } else expect((img.attrs.alt ?? "").trim()).not.toBe("");
      }
    });
  });

  describe("T2.1 hero (F2.2, F12.4; brief §4.2; Tech §7; PRD §10, 19 Dec, H1 to H8)", () => {
    // Poster sources and their media queries are spec values (Tech §7, H2),
    // not copy; the text and labels come from content/ and lib/.
    // Since T3.1 each poster ships as AVIF, WebP and the original JPG, same
    // size (PRD §10, 22 Dec, Z6; Tech §7).
    const poster = (name: string) => ({
      avif: `/video/${name}.avif`,
      webp: `/video/${name}.webp`,
      jpg: `/video/${name}.jpg`,
    });
    const MOBILE_POSTER = poster("hero-mobile-poster");
    const DESKTOP_POSTER = poster("hero-desktop-poster");
    const MOBILE_MEDIA = "(orientation: portrait) and (width < 48rem)";

    let main: El;
    let hero: El;
    let h1: El;

    const kidEls = (el: El) =>
      el.kids.filter((kid): kid is El => kid.kind === "el");

    /** `<link rel=preload as=image>` that point at a hero poster in any form. */
    const posterPreloads = () =>
      all.filter(
        (el) =>
          el.tag === "link" &&
          el.attrs.rel === "preload" &&
          /hero-[\w-]*poster/.test(
            `${el.attrs.href ?? ""} ${el.attrs.imagesrcset ?? ""}`,
          ),
      );

    /**
     * Evaluates the small media-query grammar the hero uses (comma = or,
     * "and", orientation, width ranges in rem or px) at one viewport size.
     * Anything else throws, so an unexpected query fails loudly.
     */
    function matches(query: string, width: number, height: number): boolean {
      const toPx = (value: string) => {
        const m = /^([\d.]+)(rem|px)$/.exec(value.trim());
        if (m === null) throw new Error(`unknown length "${value}"`);
        return Number(m[1]) * (m[2] === "rem" ? 16 : 1);
      };
      const feature = (text: string): boolean => {
        const f = /^\(\s*(.+?)\s*\)$/.exec(text.trim());
        if (f === null) throw new Error(`unknown media feature "${text}"`);
        const body = f[1];
        const orientation = /^orientation:\s*(portrait|landscape)$/.exec(body);
        if (orientation !== null) {
          const portrait = height >= width;
          return orientation[1] === "portrait" ? portrait : !portrait;
        }
        const range = /^width\s*(<|<=|>|>=)\s*(\S+)$/.exec(body);
        if (range !== null) {
          const px = toPx(range[2]);
          return {
            "<": width < px,
            "<=": width <= px,
            ">": width > px,
            ">=": width >= px,
          }[range[1] as "<" | "<=" | ">" | ">="];
        }
        const minmax = /^(min|max)-width:\s*(\S+)$/.exec(body);
        if (minmax !== null) {
          const px = toPx(minmax[2]);
          return minmax[1] === "min" ? width >= px : width <= px;
        }
        throw new Error(`unknown media feature "${text}"`);
      };
      return query
        .split(",")
        .some((part) => part.split(/\s+and\s+/).every(feature));
    }

    beforeAll(() => {
      main = byTag(body, "main")[0];
      hero = kidEls(main)[0];
      h1 = byTag(body, "h1")[0];
    });

    test("the hero is main's first child, a section labelled by #hero-title", () => {
      expect(hero.tag).toBe("section");
      expect(hero.attrs["aria-labelledby"]).toBe("hero-title");
      const titled = all.filter((el) => el.attrs.id === "hero-title");
      expect(titled).toHaveLength(1);
      expect(titled[0]).toBe(h1);
      expect(inside(h1, hero)).toBe(true);
    });

    test("one h1 on the page; its text is the two content lines", () => {
      expect(byTag(doc, "h1")).toHaveLength(1);
      const { lines } = copy.hero.headline;
      expect(textOf(h1)).toBe(lines.join(" "));
      // Stored as two lines (brief §4.2): one element per line, in order.
      expect(kidEls(h1).map(textOf)).toStrictEqual([...lines]);
    });

    test("exactly one <em> in the h1, equal to headline.italic, in its line", () => {
      const { lines, italic } = copy.hero.headline;
      const ems = byTag(h1, "em");
      expect(ems).toHaveLength(1);
      expect(textOf(ems[0])).toBe(italic);
      const line = kidEls(h1).find((el) => inside(ems[0], el))!;
      expect(textOf(line)).toBe(lines.find((l) => l.includes(italic)));
      expect(byTag(hero, "em")).toHaveLength(1);
    });

    test("one <picture>: mobile AVIF, WebP, JPG <source>s, desktop AVIF, WebP <source>s, then the JPG <img> (Tech §7, H2, Z6)", () => {
      const pictures = byTag(hero, "picture");
      expect(pictures).toHaveLength(1);
      const kids = kidEls(pictures[0]);
      expect(kids.map((el) => el.tag)).toStrictEqual([
        "source",
        "source",
        "source",
        "source",
        "source",
        "img",
      ]);
      const sources = kids.slice(0, 5);
      const img = kids[5];
      // [srcset, type, media] in document order; the browser takes the first
      // match, so mobile (art direction) comes first, each format best first.
      // `null` means the attribute must be absent: the mobile JPG has no
      // type (every browser decodes it), the desktop sources have no media
      // (they apply whenever the mobile query does not).
      const expected: [string, string | null, string | null][] = [
        [MOBILE_POSTER.avif, "image/avif", MOBILE_MEDIA],
        [MOBILE_POSTER.webp, "image/webp", MOBILE_MEDIA],
        [MOBILE_POSTER.jpg, null, MOBILE_MEDIA],
        [DESKTOP_POSTER.avif, "image/avif", null],
        [DESKTOP_POSTER.webp, "image/webp", null],
      ];
      expect(
        sources.map((s) => [
          s.attrs.srcset,
          s.attrs.type ?? null,
          s.attrs.media ?? null,
        ]),
      ).toStrictEqual(expected);
      // One URL per srcset (no w/x descriptors): the poster is one file per format.
      for (const s of sources) {
        expect(s.attrs.srcset).not.toMatch(/[\s,]/);
        expect("sizes" in s.attrs).toBe(false);
      }
      // Intrinsic size on every source, so the art-directed box has no CLS.
      for (const s of sources.slice(0, 3)) {
        expect([s.attrs.width, s.attrs.height]).toStrictEqual(["720", "1280"]);
      }
      for (const s of sources.slice(3)) {
        expect([s.attrs.width, s.attrs.height]).toStrictEqual(["1920", "1080"]);
      }
      expect(img.attrs).toMatchObject({
        src: DESKTOP_POSTER.jpg,
        alt: copy.hero.posterAlt,
        width: "1920",
        height: "1080",
        loading: "eager",
        fetchpriority: "high",
      });
      expect("srcset" in img.attrs).toBe(false);
      expect(byTag(hero, "img")).toStrictEqual([img]);
      for (const files of [MOBILE_POSTER, DESKTOP_POSTER]) {
        for (const src of Object.values(files)) {
          expect(existsSync(join(REPO, "public", src)), src).toBe(true);
          expect(existsSync(join(REPO, "out", src)), src).toBe(true);
        }
      }
    });

    test("exactly two poster preloads in head, AVIF with type, imagesrcset, high priority, media of the <source> (R4, H2, V1, Z6)", () => {
      const head = byTag(doc, "head")[0];
      const preloads = posterPreloads();
      expect(preloads).toHaveLength(2);
      for (const link of preloads) {
        expect(inside(link, head)).toBe(true);
        expect(link.attrs.as).toBe("image");
        expect(link.attrs.fetchpriority).toBe("high");
        // Z6: only the AVIF is preloaded, and `type` makes a browser without
        // AVIF skip it (its <picture> then fetches one WebP).
        expect(link.attrs.type).toBe("image/avif");
        expect(link.attrs.imagesrcset).toMatch(/\.avif$/);
        // An href-only high-priority preload becomes an HTTP Link header,
        // which a static export never serves (PRD §10, 19 Dec); and with
        // imagesrcset a browser that cannot read it skips the preload
        // instead of fetching a second poster (V1).
        expect("href" in link.attrs).toBe(false);
        expect((link.attrs.media ?? "").trim()).not.toBe("");
      }
      // The preload must name exactly the file the <picture> picks in an
      // AVIF browser, or the poster downloads twice: the first AVIF <source>
      // with the mobile media, and the first AVIF <source> without media.
      const sources = byTag(hero, "source");
      const mobileSource = sources.find(
        (s) => s.attrs.type === "image/avif" && s.attrs.media === MOBILE_MEDIA,
      )!;
      const desktopSource = sources.find(
        (s) => s.attrs.type === "image/avif" && !("media" in s.attrs),
      )!;
      expect(mobileSource.attrs.srcset).toBe(MOBILE_POSTER.avif);
      expect(desktopSource.attrs.srcset).toBe(DESKTOP_POSTER.avif);
      const mobile = preloads.filter(
        (l) => l.attrs.imagesrcset === mobileSource.attrs.srcset,
      );
      const desktop = preloads.filter(
        (l) => l.attrs.imagesrcset === desktopSource.attrs.srcset,
      );
      expect(mobile).toHaveLength(1);
      expect(desktop).toHaveLength(1);
      expect(mobile[0].attrs.media).toBe(mobileSource.attrs.media);
      expect(desktop[0].attrs.media).not.toBe(MOBILE_MEDIA);
      // No preload for the WebP or JPG posters in any form.
      for (const link of preloads) {
        expect(link.attrs.imagesrcset).not.toMatch(/\.(webp|jpe?g)\b/);
      }
    });

    test("the two preload media are complementary: exactly one matches at any size", () => {
      const preloads = posterPreloads();
      const source = byTag(hero, "source")[0];
      const mobile = preloads.find(
        (l) => l.attrs.imagesrcset === source.attrs.srcset,
      )!;
      const desktop = preloads.find((l) => l !== mobile)!;
      const widths = [
        280, 320, 375, 667, 700, 767, 767.5, 767.98, 767.99, 768, 768.01, 800,
        1023, 1024, 1366, 1440, 1920,
      ];
      const heights = [320, 375, 460, 667, 767.5, 768, 900, 1024, 1366];
      const misses: string[] = [];
      for (const w of widths) {
        for (const h of [...heights, w]) {
          const m = matches(mobile.attrs.media, w, h);
          const d = matches(desktop.attrs.media, w, h);
          if (m === d) misses.push(`${w}x${h}: mobile ${m}, desktop ${d}`);
          // The <img> shows the mobile poster exactly when the <source> matches.
          if (m !== matches(source.attrs.media, w, h)) {
            misses.push(`${w}x${h}: preload and <source> disagree`);
          }
        }
      }
      expect(misses).toStrictEqual([]);
    });

    test("no other image preload: nothing for the poster without media", () => {
      const imagePreloads = all.filter(
        (el) =>
          el.tag === "link" &&
          el.attrs.rel === "preload" &&
          el.attrs.as === "image",
      );
      expect(imagePreloads).toStrictEqual(posterPreloads());
      const posterHrefs = all.filter(
        (el) =>
          el.tag === "link" && /hero-[\w-]*poster/.test(el.attrs.href ?? ""),
      );
      expect(posterHrefs.map((el) => el.attrs.href)).toStrictEqual([]);
    });

    test("two links: Call to telHref() and See prices to #prices, labels from content", () => {
      const links = elements(hero)
        .filter((el) => el.tag === "a")
        .map((a) => [textOf(a), a.attrs.href]);
      expect(links).toStrictEqual([
        [copy.hero.call, telHref()],
        [copy.hero.seePrices, sectionHref("prices", { onHome: true })],
      ]);
      expect(elements(hero).filter(isFocusable)).toHaveLength(2);
      // The Call's phone icon is decorative, so its name stays the label.
      for (const svg of byTag(hero, "svg")) {
        expect(svg.attrs["aria-hidden"]).toBe("true");
      }
    });

    test("no <video>, <button>, iframe or id=top in the hero (the video mounts on the client)", () => {
      const banned = elements(hero).filter(
        (el) =>
          ["video", "button", "iframe", "audio"].includes(el.tag) ||
          el.attrs.id === "top",
      );
      expect(banned.map((el) => el.tag)).toStrictEqual([]);
      expect(hero.attrs.id).toBeUndefined();
    });

    test("DOM order is h1, lead, CTA row (H6)", () => {
      const lead = elements(hero).filter(
        (el) => el.tag === "p" && textOf(el) === copy.hero.lead,
      );
      expect(lead).toHaveLength(1);
      const call = elements(hero).find(
        (el) => el.tag === "a" && el.attrs.href === telHref(),
      )!;
      const row = call.parent!;
      expect(
        kidEls(row).every((el) => el.tag === "a" || el.tag === "svg"),
      ).toBe(true);
      // h1, lead and the CTA row are siblings, in this order.
      const card = h1.parent!;
      expect(kidEls(card)).toStrictEqual([h1, lead[0], row]);
    });

    test("See prices carries data-hero-see-prices and ends in the aria-hidden Arrow (T2.2; H1, B, G5)", () => {
      const tagged = all.filter((el) => "data-hero-see-prices" in el.attrs);
      expect(tagged).toHaveLength(1);
      const link = tagged[0];
      expect(link.tag).toBe("a");
      expect(inside(link, hero)).toBe(true);
      expect(link.attrs.href).toBe(sectionHref("prices", { onHome: true }));
      // The name is still the content label: the arrow adds no text.
      expect(textOf(link)).toBe(copy.hero.seePrices);
      const kids = kidEls(link);
      const last = kids[kids.length - 1];
      expect(last.tag).toBe("svg");
      expect(last.attrs["data-icon"]).toBe("arrow");
      expect(last.attrs["aria-hidden"]).toBe("true");
      // One arrow, after the text, and nothing after it.
      expect(byTag(link, "svg")).toStrictEqual([last]);
      expect(link.kids[link.kids.length - 1]).toBe(last);
      // The 8 px gap (G5) is the link's gap-2; the arrow shows on the desktop
      // layout only, the menu card keeps the bare link (brief §4.2).
      expect((link.attrs.class ?? "").split(/\s+/)).toContain("gap-2");
      expect((last.attrs.class ?? "").split(/\s+/)).toStrictEqual([
        "hidden",
        "lg:landscape:block",
      ]);
    });

    test("the Call keeps its single phone icon: the only arrow in the hero is See prices'", () => {
      const arrows = elements(hero).filter(
        (el) => el.tag === "svg" && el.attrs["data-icon"] === "arrow",
      );
      expect(arrows).toHaveLength(1);
      expect(arrows[0].parent!.attrs["data-hero-see-prices"]).toBe("");
      const call = elements(hero).find(
        (el) => el.tag === "a" && el.attrs.href === telHref(),
      )!;
      expect(
        byTag(call, "svg").map((svg) => svg.attrs["data-icon"]),
      ).toStrictEqual(["phone"]);
    });
  });

  describe("T2.2 Services (F3.3 markup half, G2; brief §2 item 5, §4.3, §5.8; PRD §10, 20 Dec, G1 to G6)", () => {
    // Icon per category is brief §4.3 ("Nails → PolishBottle, …"); the
    // data-icon names are the registry names from T3.3.
    const ICON: Record<CategoryId, string> = {
      nails: "polish-bottle",
      feet: "foot",
      lashes: "lash",
      waxing: "wax",
    };
    const PRICES = sectionHref("prices", { onHome: true });

    let main: El;
    let services: El;
    let list: El;
    let rows: El[];

    const kidEls = (el: El) =>
      el.kids.filter((kid): kid is El => kid.kind === "el");
    const classes = (el: El) => (el.attrs.class ?? "").split(/\s+/);
    const byId = (id: string) => {
      const found = all.filter((el) => el.attrs.id === id);
      expect(found, `exactly one element with id "${id}"`).toHaveLength(1);
      return found[0];
    };
    const hiddenFromAt = (el: El, root: El) =>
      [el, ...ancestors(el)]
        .slice(0, [el, ...ancestors(el)].indexOf(root) + 1)
        .some((a) => a.attrs["aria-hidden"] === "true");

    /** Text a screen reader gets from `el`: aria-hidden subtrees dropped. */
    function spokenText(el: El): string {
      const parts: string[] = [];
      const walk = (node: Node) => {
        if (node.kind === "text") {
          if (!node.raw) parts.push(node.text);
          return;
        }
        if (node.attrs["aria-hidden"] === "true") return;
        if (node.tag === "script" || node.tag === "style") return;
        for (const kid of node.kids) walk(kid);
      };
      walk(el);
      return parts.join("").replace(/\s+/g, " ").trim();
    }

    const filledMeta = (id: CategoryId) =>
      fill(withDerivedIds(copy.services.meta, id));

    beforeAll(() => {
      main = byTag(body, "main")[0];
      services = byId("services");
      const lists = byTag(services, "ul");
      expect(lists).toHaveLength(1);
      list = lists[0];
      rows = kidEls(list).flatMap((li) => kidEls(li));
    });

    test("main holds the hero, then section#services labelled by its h2", () => {
      const kids = kidEls(main);
      expect(kids[0].attrs["aria-labelledby"]).toBe("hero-title");
      expect(kids[1]).toBe(services);
      expect(services.tag).toBe("section");
      const title = byId(services.attrs["aria-labelledby"]);
      expect(title.tag).toBe("h2");
      expect(inside(title, services)).toBe(true);
      expect(textOf(title)).toBe(copy.services.heading.text);
    });

    test("headings: one h1, then the Services h2 with its one <em>; no h3 to h6 in Services (G6)", () => {
      expect(byTag(doc, "h1")).toHaveLength(1);
      // Services is the first section after the hero, so its h2 is the
      // page's first h2, right after the h1. The page-wide heading order
      // (with Prices' h2 and its no-JS h3s) is pinned in the T2.3 block.
      const headings = elements(main).filter((el) => /^h[1-6]$/.test(el.tag));
      expect(headings.slice(0, 2).map((h) => [h.tag, h.attrs.id])).toEqual([
        ["h1", "hero-title"],
        ["h2", "services-title"],
      ]);
      // Services itself holds exactly one heading: its h2.
      const own = elements(services).filter((el) => /^h[1-6]$/.test(el.tag));
      expect(own.map((el) => el.tag)).toStrictEqual(["h2"]);
      expect(own[0].attrs.id).toBe("services-title");
      const ems = byTag(own[0], "em");
      expect(ems).toHaveLength(1);
      expect(textOf(ems[0])).toBe(copy.services.heading.italic);
    });

    test("the eyebrow: section number 01 (aria-hidden), then the label services.eyebrow", () => {
      const number = sections.find((s) => s.id === "services")!.number;
      expect(number).toBe("01");
      const h2 = byId("services-title");
      // The eyebrow line comes before the h2 inside the heading block.
      const flat = elements(services);
      const before = flat.slice(0, flat.indexOf(h2));
      const numberEls = before.filter(
        (el) => el.kids.length === 1 && textOf(el) === number,
      );
      expect(numberEls).toHaveLength(1);
      expect(numberEls[0].attrs["aria-hidden"]).toBe("true");
      const eyebrow = numberEls[0].parent!;
      expect(spokenText(eyebrow)).toBe(copy.services.eyebrow);
      const label = kidEls(eyebrow).filter(
        (el) => textOf(el) === copy.services.eyebrow,
      );
      expect(label).toHaveLength(1);
      expect(label[0].attrs["aria-hidden"]).toBeUndefined();
      expect(kidEls(eyebrow).indexOf(numberEls[0])).toBeLessThan(
        kidEls(eyebrow).indexOf(label[0]),
      );
      // Intro (Lead) follows the h2.
      const intro = flat
        .slice(flat.indexOf(h2))
        .filter((el) => el.tag === "p" && textOf(el) === copy.services.intro);
      expect(intro).toHaveLength(1);
    });

    test("F3.3 markup: one <ul>, four li > a in priceCategories order, href #prices, data-prices-tab (G1, G2)", () => {
      expect(kidEls(list).map((el) => el.tag)).toStrictEqual(
        priceCategories.map(() => "li"),
      );
      for (const li of kidEls(list)) {
        expect(kidEls(li).map((el) => el.tag)).toStrictEqual(["a"]);
      }
      expect(rows.map((a) => a.attrs["data-prices-tab"])).toStrictEqual(
        priceCategories.map((c) => c.id),
      );
      expect(priceCategories.map((c) => c.id)).toStrictEqual([
        "nails",
        "feet",
        "lashes",
        "waxing",
      ]);
      for (const a of rows) expect(a.attrs.href).toBe(PRICES);
      // Only these four rows are focusable in Services.
      expect(elements(services).filter(isFocusable)).toStrictEqual(rows);
    });

    test("only the four Services rows carry data-prices-tab: header and bar Prices do not (G1)", () => {
      const tagged = all.filter((el) => "data-prices-tab" in el.attrs);
      expect(tagged).toStrictEqual(rows);
      const pricesLinks = all.filter(
        (el) => el.tag === "a" && el.attrs.href === PRICES,
      );
      const headerPrices = pricesLinks.filter((a) => inside(a, header));
      const barPrices = pricesLinks.filter((a) => inside(a, bar));
      expect(headerPrices).toHaveLength(1);
      expect(barPrices).toHaveLength(1);
      for (const a of [...headerPrices, ...barPrices]) {
        expect("data-prices-tab" in a.attrs).toBe(false);
      }
    });

    test.each(priceCategories.map((c, i) => [c.id, i] as const))(
      "row %s: aria-labelledby is the name plus the sr-only suffix (brief §4.3)",
      (id, i) => {
        const a = rows[i];
        const ids = a.attrs["aria-labelledby"].split(/\s+/);
        expect(ids).toHaveLength(2);
        const [name, suffix] = ids.map(byId);
        for (const el of [name, suffix]) expect(inside(el, a)).toBe(true);
        expect(textOf(name)).toBe(copy.services[id].name);
        expect(textOf(suffix)).toBe(copy.services.rowSuffix);
        expect(classes(suffix)).toContain("sr-only");
        expect(classes(name)).not.toContain("sr-only");
        expect(hiddenFromAt(name, a)).toBe(false);
        expect(hiddenFromAt(suffix, a)).toBe(false);
        // Accessible name "Nails prices": the visible name starts it.
        expect(`${textOf(name)} ${textOf(suffix)}`).toBe(
          `${copy.services[id].name} ${copy.services.rowSuffix}`,
        );
        // The name is a span in H3 style, not a heading (G6).
        expect(name.tag).toBe("span");
        expect(
          [name, ...ancestors(name)].some((el) => /^h[1-6]$/.test(el.tag)),
        ).toBe(false);
      },
    );

    test.each(priceCategories.map((c, i) => [c.id, i] as const))(
      "row %s: aria-describedby is the line, then the meta read with commas (brief §2 item 5)",
      (id, i) => {
        const a = rows[i];
        const ids = a.attrs["aria-describedby"].split(/\s+/);
        expect(ids).toHaveLength(2);
        const [line, meta] = ids.map(byId);
        for (const el of [line, meta]) {
          expect(inside(el, a)).toBe(true);
          expect(hiddenFromAt(el, a)).toBe(false);
        }
        expect(textOf(line)).toBe(copy.services[id].line);

        const filled = filledMeta(id);
        // Shown as filled, read with ", " where the dots are.
        expect(textOf(meta)).toBe(filled.replace(/ · /g, " ·, "));
        expect(spokenText(meta)).toBe(filled.replace(/ · /g, ", "));
        expect(spokenText(meta)).not.toContain("·");

        // Every "·" sits in an aria-hidden span directly followed by an
        // sr-only comma span.
        const textNodes: Text[] = [];
        const walk = (node: Node) => {
          if (node.kind === "text") textNodes.push(node);
          else node.kids.forEach(walk);
        };
        walk(meta);
        const dots = textNodes.filter((t) => t.text.includes("·"));
        expect(dots).toHaveLength(filled.split(" · ").length - 1);
        expect(dots.length).toBeGreaterThan(0);
        for (const dot of dots) {
          const span = dot.parent;
          expect(span.tag).toBe("span");
          expect(span.attrs["aria-hidden"]).toBe("true");
          expect(textOf(span)).toBe("·");
          const sibs = span.parent!.kids;
          const next = sibs[sibs.indexOf(span) + 1];
          expect(next.kind).toBe("el");
          const comma = next as El;
          expect(comma.tag).toBe("span");
          expect(classes(comma)).toContain("sr-only");
          expect(textOf(comma)).toBe(",");
        }
      },
    );

    test("the meta shows the derived 'From' of each category (F8.2, brief §4.3)", () => {
      // The page text equals what lib/fill derives from content/prices.ts
      // today; the brief §5.8 "Today" values are pinned in content.test.ts.
      for (const [i, c] of priceCategories.entries()) {
        const meta = byId(rows[i].attrs["aria-describedby"].split(/\s+/)[1]);
        expect(spokenText(meta)).toBe(filledMeta(c.id).replace(/ · /g, ", "));
        expect(spokenText(meta)).toMatch(/^From €\d+, \d+ min to \d+ min$/);
      }
    });

    test("row numbers: fill(services.number, {nn}) 01 to 04, aria-hidden (G3)", () => {
      for (const [i, a] of rows.entries()) {
        const nn = String(i + 1).padStart(2, "0");
        const want = fill(copy.services.number, { nn });
        const numbers = elements(a).filter(
          (el) => el.kids.length === 1 && textOf(el) === want,
        );
        expect(numbers, `row ${i + 1}`).toHaveLength(1);
        expect(numbers[0].attrs["aria-hidden"]).toBe("true");
        // Shown from 768 px only.
        expect(classes(numbers[0])).toEqual(
          expect.arrayContaining(["hidden", "md:block"]),
        );
        // Not part of the spoken text of the row.
        expect(spokenText(a)).not.toContain(want);
      }
      expect(textOf(services)).toContain(
        fill(copy.services.number, { nn: "04" }),
      );
    });

    test("every svg in Services is aria-hidden; icon per row, the arrow last (brief §4.3)", () => {
      const svgs = byTag(services, "svg");
      expect(svgs.length).toBe(rows.length * 2);
      for (const svg of svgs) expect(svg.attrs["aria-hidden"]).toBe("true");
      for (const [i, a] of rows.entries()) {
        const id = priceCategories[i].id;
        const icons = byTag(a, "svg").map((svg) => svg.attrs["data-icon"]);
        expect(icons).toStrictEqual([ICON[id], "arrow"]);
        // The arrow is the link's last child element.
        const kids = kidEls(a);
        expect(kids[kids.length - 1].tag).toBe("svg");
        expect(kids[kids.length - 1].attrs["data-icon"]).toBe("arrow");
      }
    });

    test("the spoken row text has no icon text, no number: name, suffix, line, meta", () => {
      for (const [i, a] of rows.entries()) {
        const id = priceCategories[i].id;
        expect(spokenText(a)).toBe(
          [
            copy.services[id].name,
            copy.services.rowSuffix,
            copy.services[id].line,
            filledMeta(id).replace(/ · /g, ", "),
          ].join(""),
        );
      }
    });

    test("no <button>, <h3> or 'group' class in Services (G6; T4.1 uses data hooks)", () => {
      const banned = elements(services).filter(
        (el) => el.tag === "button" || el.tag === "h3",
      );
      expect(banned.map((el) => el.tag)).toStrictEqual([]);
      const grouped = elements(services).filter((el) =>
        classes(el).some((c) => c === "group" || c.startsWith("group/")),
      );
      expect(grouped.map((el) => el.attrs.class)).toStrictEqual([]);
    });
  });

  describe("T2.3 Prices (F3.1 to F3.4; DS §7.6, §7.7; brief §4.4; PRD §10, 20 Dec, G1, DS v1.7; 21 Dec, K1 to K11, L1, L2)", () => {
    const IDS = priceCategories.map((c) => c.id);

    let main: El;
    let prices: El;
    let tabsRoot: El;
    let tablist: El;
    let tabs: El[];
    let panels: El[];
    let css: string;

    const kidEls = (el: El) =>
      el.kids.filter((kid): kid is El => kid.kind === "el");
    const classes = (el: El) => (el.attrs.class ?? "").split(/\s+/);
    const byId = (id: string) => {
      const found = all.filter((el) => el.attrs.id === id);
      expect(found, `exactly one element with id "${id}"`).toHaveLength(1);
      return found[0];
    };
    const panelOf = (id: CategoryId) => panels[IDS.indexOf(id)];
    const rowsOf = (panel: El) => {
      const lists = byTag(panel, "ul");
      expect(lists).toHaveLength(1);
      return kidEls(lists[0]);
    };

    /** Declarations of every rule whose selector list is exactly `selector`. */
    const rulesFor = (selector: string) =>
      [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
        .filter((m) => m[1].trim() === selector)
        .map((m) => m[2]);

    beforeAll(() => {
      main = byTag(body, "main")[0];
      prices = byId("prices");
      const roots = all.filter((el) => "data-tabs" in el.attrs);
      expect(roots).toHaveLength(1);
      tabsRoot = roots[0];
      const lists = elements(prices).filter(
        (el) => el.attrs.role === "tablist",
      );
      expect(lists).toHaveLength(1);
      tablist = lists[0];
      tabs = elements(prices).filter((el) => el.attrs.role === "tab");
      panels = elements(prices).filter((el) => el.attrs.role === "tabpanel");
      css = all
        .filter((el) => el.tag === "link" && el.attrs.rel === "stylesheet")
        .map((el) => readFileSync(join(REPO, "out", el.attrs.href), "utf8"))
        .join("\n")
        .replace(/\/\*[\s\S]*?\*\//g, "");
    });

    test("main holds the hero, Services, then section#prices labelled by its h2 with one <em>", () => {
      const kids = kidEls(main);
      expect(kids[1].attrs.id).toBe("services");
      expect(kids[2]).toBe(prices);
      expect(prices.tag).toBe("section");
      expect(prices.attrs["aria-labelledby"]).toBe("prices-title");
      const title = byId("prices-title");
      expect(title.tag).toBe("h2");
      expect(inside(title, prices)).toBe(true);
      expect(textOf(title)).toBe(copy.prices.heading.text);
      const ems = byTag(title, "em");
      expect(ems).toHaveLength(1);
      expect(textOf(ems[0])).toBe(copy.prices.heading.italic);
      // The section lands at --header-h + 16 px: html scroll-padding-top
      // (--header-h + 8 px) plus the section's 8 px scroll margin (R3).
      expect(classes(prices)).toContain("scroll-mt-2");
    });

    test("the eyebrow: section number 02 (aria-hidden), then prices.eyebrow; the intro follows the h2", () => {
      const number = sections.find((s) => s.id === "prices")!.number;
      expect(number).toBe("02");
      const h2 = byId("prices-title");
      const flat = elements(prices);
      const before = flat.slice(0, flat.indexOf(h2));
      const numberEls = before.filter(
        (el) => el.kids.length === 1 && textOf(el) === number,
      );
      expect(numberEls).toHaveLength(1);
      expect(numberEls[0].attrs["aria-hidden"]).toBe("true");
      const eyebrow = numberEls[0].parent!;
      const label = kidEls(eyebrow).filter(
        (el) => textOf(el) === copy.prices.eyebrow,
      );
      expect(label).toHaveLength(1);
      expect(label[0].attrs["aria-hidden"]).toBeUndefined();
      const intro = flat
        .slice(flat.indexOf(h2))
        .filter((el) => el.tag === "p" && textOf(el) === copy.prices.intro);
      expect(intro).toHaveLength(1);
    });

    test("page headings: h1, the Services h2, the Prices h2 with its four no-JS h3s, then one h2 per later section and the Visit h3s (K1, L2; T2.4 to T2.10)", () => {
      expect(byTag(body, "h2").map((h) => h.attrs.id)).toStrictEqual([
        "services-title",
        "prices-title",
        "offers-title",
        "gallery-title",
        "shade-studio-title",
        "studio-title",
        "faq-title",
        "reviews-title",
        "visit-title",
      ]);
      const headings = elements(main).filter((el) => /^h[1-6]$/.test(el.tag));
      // Document order: the Prices h3s sit inside section#prices, so they
      // come before the Offers h2. Offers adds no heading of its own below
      // its h2 (the no-JS list has none, DS §7.11 S7); the sections after it
      // have only their h2, except Visit with its three labels.
      expect(headings.map((h) => h.tag)).toStrictEqual([
        "h1",
        "h2",
        "h2",
        ...IDS.map(() => "h3"),
        ...Array<string>(7).fill("h2"),
        "h3",
        "h3",
        "h3",
      ]);
      expect(headings.map((h) => h.attrs.id ?? "")).toStrictEqual([
        expect.any(String),
        "services-title",
        "prices-title",
        ...IDS.map(() => ""),
        "offers-title",
        "gallery-title",
        "shade-studio-title",
        "studio-title",
        "faq-title",
        "reviews-title",
        "visit-title",
        "",
        "",
        "",
      ]);
      // The h3s are the category labels, one per panel, each its panel's
      // first child, so they follow the Prices h2 in document order.
      const h3s = byTag(prices, "h3");
      expect(h3s.map(textOf)).toStrictEqual(
        priceCategories.map((c) => c.label),
      );
      for (const [i, h3] of h3s.entries()) {
        expect(kidEls(panels[i])[0]).toBe(h3);
      }
    });

    test("one tablist named prices.tabsLabel, four tab buttons in priceCategories order (F3.1)", () => {
      expect(tablist.attrs["aria-label"]).toBe(copy.prices.tabsLabel);
      expect(inside(tablist, tabsRoot)).toBe(true);
      expect(kidEls(tablist)).toStrictEqual(tabs);
      expect(tabs.map(textOf)).toStrictEqual(
        priceCategories.map((c) => c.label),
      );
      expect(IDS).toStrictEqual(["nails", "feet", "lashes", "waxing"]);
      for (const [i, tab] of tabs.entries()) {
        expect(tab.tag).toBe("button");
        expect(tab.attrs.type).toBe("button");
        expect(tab.attrs.id).toBe(`prices-tab-${IDS[i]}`);
      }
    });

    test("aria-controls and aria-labelledby resolve both ways, one panel per tab", () => {
      expect(panels).toHaveLength(IDS.length);
      for (const [i, tab] of tabs.entries()) {
        const panel = byId(tab.attrs["aria-controls"]);
        expect(panel).toBe(panels[i]);
        expect(panel.attrs.id).toBe(`prices-panel-${IDS[i]}`);
        expect(panel.attrs.role).toBe("tabpanel");
        expect(byId(panel.attrs["aria-labelledby"])).toBe(tab);
      }
    });

    test("static state: Nails selected with tabindex 0, the others false and -1 (roving tabindex)", () => {
      expect(tabs.map((t) => t.attrs["aria-selected"])).toStrictEqual([
        "true",
        "false",
        "false",
        "false",
      ]);
      expect(tabs.map((t) => t.attrs.tabindex)).toStrictEqual([
        "0",
        "-1",
        "-1",
        "-1",
      ]);
      expect(
        tabs.filter((t) => t.attrs["aria-selected"] === "true"),
      ).toHaveLength(1);
    });

    test("panels: tabindex 0, data-tab-panel, inside data-tabs; Nails shown, three hidden by class, never by attribute (K1)", () => {
      for (const [i, panel] of panels.entries()) {
        expect(panel.attrs.tabindex).toBe("0");
        expect("data-tab-panel" in panel.attrs).toBe(true);
        expect(inside(panel, tabsRoot)).toBe(true);
        // A `hidden` attribute would beat the no-JS CSS; a class does not.
        expect("hidden" in panel.attrs).toBe(false);
        expect(classes(panel).includes("hidden"), IDS[i]).toBe(i !== 0);
        if (i !== 0) expect(classes(panel)).toContain("noscript:block");
      }
      expect(all.filter((el) => "data-tab-panel" in el.attrs)).toStrictEqual(
        panels,
      );
    });

    test("38 rows whose name, time and price equal content, price via lib/price (F3.1)", () => {
      let total = 0;
      for (const c of priceCategories) {
        const lis = rowsOf(panelOf(c.id));
        const ul = lis[0].parent!;
        expect(ul.attrs.role).toBe("list");
        expect(lis.map((li) => li.tag)).toStrictEqual(c.items.map(() => "li"));
        for (const [i, li] of lis.entries()) {
          const item = c.items[i];
          // Name cell (text, then the leader inside it), minutes, price
          // (PRD §10, 21 Dec, M1: the leader starts after the last word).
          const [name, time, price] = kidEls(li);
          expect(kidEls(li)).toHaveLength(3);
          expect(textOf(name)).toBe(item.name);
          expect(classes(name)).toContain("leader-host");
          expect(kidEls(name)).toHaveLength(1);
          const leader = kidEls(name)[0];
          // The leader is the name cell's last child: no text after it.
          expect(name.kids[name.kids.length - 1]).toBe(leader);
          expect(leader.tag).toBe("span");
          expect(leader.attrs["aria-hidden"]).toBe("true");
          expect(classes(leader)).toContain("leader");
          expect(leader.kids).toStrictEqual([]);
          // Minutes verbatim, "+5 min" keeps its "+" (K7).
          expect(textOf(time)).toBe(item.time);
          expect(textOf(price)).toBe(formatPrice(item.price));
          const parts = formatPriceParts(item.price);
          expect(textOf(kidEls(price)[0])).toBe(parts.amount);
          expect(textOf(li)).toBe(
            `${item.name} ${item.time} ${formatPrice(item.price)}`,
          );
          // Rows are not interactive.
          expect(elements(li).filter(isFocusable)).toStrictEqual([]);
        }
        total += lis.length;
      }
      expect(total).toBe(38);
    });

    test('F3.4: Nail Art reads "€1–5 per finger", the unit in its own Small span', () => {
      const li = rowsOf(panelOf("nails")).find(
        (row) => textOf(kidEls(row)[0]) === "Nail Art",
      )!;
      const price = kidEls(li)[2];
      expect(textOf(price)).toBe("€1–5 per finger");
      const [amount, unit] = kidEls(price);
      expect(textOf(amount)).toBe("€1–5");
      expect(textOf(unit)).toBe("per finger");
      expect(classes(unit)).toContain("text-small");
      expect(textOf(kidEls(li)[1])).toBe("+5 min");
    });

    test("the leader and leader-host utilities have CSS: an inline-block on the baseline, clipped by its host (M1, DS §7.7)", () => {
      const leader = rulesFor(".leader").join(";");
      const host = rulesFor(".leader-host").join(";");
      expect(leader).toMatch(/display:\s*inline-block/);
      expect(leader).toMatch(/background-image:[^;]*linear-gradient/);
      expect(leader).toMatch(/background-repeat:\s*repeat-x/);
      // Whole pixels, and no content-box clip: WebKit blurs one (DS §7.7).
      expect(leader).toMatch(/height:\s*2px/);
      expect(leader).not.toMatch(/content-box/);
      expect(host).toMatch(/overflow-x:\s*clip/);
      // The dots are the leader role, read through the scoped property.
      expect(leader).toContain("var(--leader)");
    });

    test("the note is in the Nails panel only, once, before the list, rule aria-hidden (K5)", () => {
      const nails = priceCategories.find((c) => c.id === "nails")!;
      const note = nails.note;
      expect(textOf(body).split(note).length - 1).toBe(1);
      const ps = elements(prices).filter(
        (el) => el.tag === "p" && textOf(el) === note,
      );
      expect(ps).toHaveLength(1);
      expect(inside(ps[0], panelOf("nails"))).toBe(true);
      const flat = elements(panelOf("nails"));
      expect(flat.indexOf(ps[0])).toBeLessThan(
        flat.indexOf(byTag(panelOf("nails"), "ul")[0]),
      );
      const rule = kidEls(ps[0]).filter((el) => textOf(el) === "");
      expect(rule).toHaveLength(1);
      expect(rule[0].attrs["aria-hidden"]).toBe("true");
      for (const id of IDS.filter((x) => x !== "nails")) {
        expect(byTag(panelOf(id), "p")).toStrictEqual([]);
      }
    });

    test("data-prices-tab: only on the Services rows, never on a tab or inside Prices (G1)", () => {
      const tagged = all.filter((el) => "data-prices-tab" in el.attrs);
      expect(tagged).toHaveLength(4);
      const services = byId("services");
      for (const el of tagged) expect(inside(el, services)).toBe(true);
      expect(
        elements(prices).filter((el) => "data-prices-tab" in el.attrs),
      ).toStrictEqual([]);
      // Services rows keep their own bg-surface fill, not the new roles.
      for (const a of tagged) {
        expect(classes(a)).toContain("hover:bg-surface");
        expect(classes(a)).not.toContain("hover:bg-secondary-hover");
      }
    });

    test("focusable in Prices: the selected tab, then the four panels (nothing in the rows)", () => {
      expect(elements(prices).filter(isFocusable)).toStrictEqual([
        tabs[0],
        ...panels,
      ]);
    });

    test("no-JS classes: the tab row noscript:hidden, the h3s hidden noscript:block in Tab style, panel gaps (K1, L2)", () => {
      const scroller = tablist.parent!;
      expect(classes(scroller)).toContain("noscript:hidden");
      for (const h3 of byTag(prices, "h3")) {
        expect(classes(h3)).toEqual(
          expect.arrayContaining([
            "hidden",
            "noscript:block",
            "font-display",
            "text-tab",
            "mb-6",
          ]),
        );
      }
      expect(classes(panels[0])).toContain("noscript:mt-0");
      for (const panel of panels.slice(1)) {
        expect(classes(panel)).toContain("noscript:mt-12");
      }
    });

    test("the noscript: classes compile into @media (scripting: none), after .hidden in the cascade", () => {
      const media = /@media\s*\(\s*scripting\s*:\s*none\s*\)\s*\{/g;
      const blocks: { start: number; text: string }[] = [];
      for (let m = media.exec(css); m !== null; m = media.exec(css)) {
        let depth = 1;
        let at = media.lastIndex;
        while (depth > 0 && at < css.length) {
          if (css[at] === "{") depth++;
          else if (css[at] === "}") depth--;
          at++;
        }
        blocks.push({
          start: m.index,
          text: css.slice(media.lastIndex, at - 1),
        });
      }
      expect(blocks.length).toBeGreaterThan(0);
      const want: [string, RegExp][] = [
        ["noscript:hidden", /display:\s*none/],
        ["noscript:block", /display:\s*block/],
        ["noscript:mt-0", /margin-top:\s*0/],
        ["noscript:mt-12", /margin-top:/],
      ];
      for (const [cls, decl] of want) {
        const selector = `.${cls.replace(":", "\\:")}{`;
        const found = blocks.filter((b) => {
          const at = b.text.indexOf(selector);
          if (at === -1) return false;
          const body = b.text.slice(at + selector.length).split("}")[0];
          return decl.test(body);
        });
        expect(found.length, cls).toBeGreaterThan(0);
      }
      // Same specificity as .hidden, so it must come later to win.
      const hidden = css.indexOf(".hidden{display:none}");
      expect(hidden).toBeGreaterThan(-1);
      const showing = blocks.find((b) =>
        b.text.includes(".noscript\\:block{"),
      )!;
      expect(showing.start).toBeGreaterThan(hidden);
      // Nothing outside the media block shows the h3 or hides the tab row.
      const outside = css.replace(
        /@media\s*\(\s*scripting\s*:\s*none\s*\)\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g,
        "",
      );
      expect(outside).not.toContain(".noscript\\:");
    });

    test("DS v1.7: the secondary button classes map to their roles, blush on :root, plum on [data-surface=plum]", () => {
      const button = readFileSync(
        join(REPO, "components/ui/Button.tsx"),
        "utf8",
      );
      expect(button).toContain(
        '"border border-border-strong text-fg hover:bg-secondary-hover active:bg-secondary-pressed"',
      );
      expect(css).toMatch(
        /\.hover\\:bg-secondary-hover:hover\{background-color:var\(--secondary-hover\)\}/,
      );
      expect(css).toMatch(
        /\.active\\:bg-secondary-pressed:active\{background-color:var\(--secondary-pressed\)\}/,
      );
      const decl = (rules: string[], prop: string) =>
        rules
          .flatMap((r) => [
            ...r.matchAll(
              new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`, "g"),
            ),
          ])
          .map((m) => m[1].trim());
      const root = rulesFor(":root");
      const plum = rulesFor("[data-surface=plum]").concat(
        rulesFor('[data-surface="plum"]'),
      );
      expect(decl(root, "--secondary-hover")).toStrictEqual([
        "var(--color-blush-100)",
      ]);
      expect(decl(root, "--secondary-pressed")).toStrictEqual([
        "var(--color-blush-300)",
      ]);
      expect(decl(plum, "--secondary-hover")).toStrictEqual([
        "var(--color-plum-800)",
      ]);
      expect(decl(plum, "--secondary-pressed")).toStrictEqual([
        "var(--color-plum-700)",
      ]);
      for (const token of ["blush-100", "blush-300", "plum-800", "plum-700"]) {
        // Theme tokens live in Tailwind's `:root,:host` layer.
        expect(
          decl(rulesFor(":root,:host"), `--color-${token}`),
          token,
        ).toHaveLength(1);
      }
    });

    test("no price, name or note reaches a client JS chunk (Tabs gets server-rendered panels)", () => {
      const dir = join(REPO, "out", "_next", "static", "chunks");
      const js = readdirSync(dir)
        .filter((f) => f.endsWith(".js"))
        .map((f) => [f, readFileSync(join(dir, f), "utf8")] as const);
      expect(js.length).toBeGreaterThan(0);
      const nails = priceCategories.find((c) => c.id === "nails")!;
      const needles = [
        nails.note,
        copy.prices.tabsLabel,
        copy.prices.intro,
        "per finger",
        ...priceCategories.flatMap((c) =>
          c.items.map((i) => i.name).filter((n) => n.length > 12),
        ),
      ];
      const found = js.flatMap(([f, text]) =>
        needles.filter((n) => text.includes(n)).map((n) => `${f}: ${n}`),
      );
      expect(found).toStrictEqual([]);
    });
  });

  describe("T2.4 Offers (F4.1 to F4.5; DS §2 P2, §1.3, §7.11; brief §4.5, §5.3; PRD §10, 21 Dec, S1 to S14)", () => {
    /** Bit order of the selection mask: nails 1, feet 2, lashes 4 (S1). */
    const ORDER = ["nails", "feet", "lashes"] as const;

    let main: El;
    let offersEl: El;
    let root: El;
    let toggles: El[];
    let live: El;
    let layers: El[];
    let list: El;
    let call: El;
    let css: string;

    const kidEls = (el: El) =>
      el.kids.filter((kid): kid is El => kid.kind === "el");
    const classes = (el: El) => (el.attrs.class ?? "").split(/\s+/);
    const byId = (id: string) => {
      const found = all.filter((el) => el.attrs.id === id);
      expect(found, `exactly one element with id "${id}"`).toHaveLength(1);
      return found[0];
    };
    const within = (attr: string) =>
      elements(offersEl).filter((el) => attr in el.attrs);

    /** What `fill` builds for selection `mask`: [numeral or null, text] (S1). */
    const expected = (mask: number): [string | null, string] => {
      const result = getDiscount(
        ORDER.filter((_, bit) => (mask & (1 << bit)) !== 0),
      );
      return result.kind === "discount"
        ? [fill(offerCopy.numeral, { value: result.value }), fill(result.line)]
        : [null, fill(result.hint)];
    };
    /** The sentence a reader hears: numeral, a space, the line; or the hint. */
    const sentence = (mask: number) => {
      const [numeral, text] = expected(mask);
      return numeral === null ? text : `${numeral} ${text}`;
    };
    /** "0%" as a value of its own, not the end of "10%". */
    const ZERO = /(?<![\d.])0 ?%/;

    beforeAll(() => {
      main = byTag(body, "main")[0];
      offersEl = byId("offers");
      const roots = all.filter((el) => "data-bundle" in el.attrs);
      expect(roots).toHaveLength(1);
      root = roots[0];
      toggles = all.filter((el) => "data-bundle-toggle" in el.attrs);
      const lives = elements(offersEl).filter(
        (el) => el.attrs["aria-live"] !== undefined,
      );
      expect(lives).toHaveLength(1);
      live = lives[0];
      layers = kidEls(live.parent!).filter((el) => el !== live);
      const lists = elements(offersEl).filter((el) => el.tag === "ul");
      expect(lists).toHaveLength(1);
      list = lists[0];
      const calls = within("data-offers-call");
      expect(calls).toHaveLength(1);
      call = calls[0];
      css = all
        .filter((el) => el.tag === "link" && el.attrs.rel === "stylesheet")
        .map((el) => readFileSync(join(REPO, "out", el.attrs.href), "utf8"))
        .join("\n")
        .replace(/\/\*[\s\S]*?\*\//g, "");
    });

    test("main holds the hero, Services, Prices, then section#offers labelled by its h2 with one <em>", () => {
      const kids = kidEls(main);
      expect(kids[1].attrs.id).toBe("services");
      expect(kids[2].attrs.id).toBe("prices");
      expect(kids[3]).toBe(offersEl);
      expect(offersEl.tag).toBe("section");
      expect(offersEl.attrs["aria-labelledby"]).toBe("offers-title");
      const title = byId("offers-title");
      expect(title.tag).toBe("h2");
      expect(inside(title, offersEl)).toBe(true);
      expect(textOf(title)).toBe(copy.offers.heading.text);
      const ems = byTag(title, "em");
      expect(ems).toHaveLength(1);
      expect(textOf(ems[0])).toBe(copy.offers.heading.italic);
      // Full-bleed blush-200 band (S3), anchor at --header-h + 16 px (R3).
      expect(classes(offersEl)).toEqual(
        expect.arrayContaining(["bg-band", "scroll-mt-2"]),
      );
      // The band is the section itself, so no wrapper paints over it.
      expect(inside(root, offersEl)).toBe(true);
    });

    test("the eyebrow: section number 03 (aria-hidden), then offers.eyebrow; the intro follows the h2", () => {
      const number = sections.find((s) => s.id === "offers")!.number;
      expect(number).toBe("03");
      const h2 = byId("offers-title");
      const flat = elements(offersEl);
      const before = flat.slice(0, flat.indexOf(h2));
      const numberEls = before.filter(
        (el) => el.kids.length === 1 && textOf(el) === number,
      );
      expect(numberEls).toHaveLength(1);
      expect(numberEls[0].attrs["aria-hidden"]).toBe("true");
      const label = kidEls(numberEls[0].parent!).filter(
        (el) => textOf(el) === copy.offers.eyebrow,
      );
      expect(label).toHaveLength(1);
      expect(label[0].attrs["aria-hidden"]).toBeUndefined();
      const intro = flat
        .slice(flat.indexOf(h2))
        .filter((el) => el.tag === "p" && textOf(el) === copy.offers.intro);
      expect(intro).toHaveLength(1);
    });

    test("P2, S3, S12: no primary or magenta-filled control in #offers; the focusables are the three toggles, then the secondary tel: Call", () => {
      expect(elements(offersEl).filter(isFocusable)).toStrictEqual([
        ...toggles,
        call,
      ]);
      // No primary button anywhere in the band, at any width (DS §2, P2).
      expect(
        within("data-button").map((el) => el.attrs["data-button"]),
      ).toStrictEqual(["secondary"]);
      const magentaFill =
        /^(?:[\w-]+:)*bg-(?:accent|magenta|primary)(?:-[\w-]+)?$/;
      const filled = elements(offersEl).filter(
        (el) =>
          (el.tag === "a" || el.tag === "button" || isFocusable(el)) &&
          classes(el).some((c) => magentaFill.test(c)),
      );
      expect(filled.map((el) => el.tag)).toStrictEqual([]);
      // The toggles have no fills at all (S3).
      for (const t of toggles) {
        expect(classes(t).filter((c) => /(?:^|:)bg-/.test(c))).toStrictEqual(
          [],
        );
      }
      // S12: standard size, no icon, name "Call to book" with no suffix.
      expect(call.tag).toBe("a");
      expect(call.attrs.href).toBe(telHref());
      expect(call.attrs["data-button"]).toBe("secondary");
      expect(textOf(call)).toBe(copy.offers.call);
      expect(call.attrs["aria-label"]).toBeUndefined();
      expect(call.attrs["aria-labelledby"]).toBeUndefined();
      expect(call.attrs["aria-describedby"]).toBeUndefined();
      expect(byTag(call, "svg")).toStrictEqual([]);
      expect(classes(call)).toEqual(
        expect.arrayContaining(["min-h-12", "px-6"]),
      );
    });

    test("S2, S4: three type=button toggles, aria-pressed false, in a role=group labelled by offers.groupLabel, box and tick aria-hidden", () => {
      expect(toggles).toHaveLength(3);
      const groups = elements(offersEl).filter(
        (el) => el.attrs.role === "group",
      );
      expect(groups).toHaveLength(1);
      const group = groups[0];
      expect(kidEls(group)).toStrictEqual(toggles);
      expect(textOf(byId(group.attrs["aria-labelledby"]))).toBe(
        copy.offers.groupLabel,
      );
      expect(group.attrs["aria-label"]).toBeUndefined();
      expect(toggles.map(textOf)).toStrictEqual(
        ORDER.map((id) => copy.offers.toggles[id]),
      );
      for (const t of toggles) {
        expect(t.tag).toBe("button");
        expect(t.attrs.type).toBe("button");
        // Nothing selected at rest, in the static HTML too (S4).
        expect(t.attrs["aria-pressed"]).toBe("false");
        expect(inside(t, root)).toBe(true);
        const svgs = byTag(t, "svg");
        expect(svgs).toHaveLength(1);
        expect(svgs[0].attrs["aria-hidden"]).toBe("true");
        // S11: the square box, then the inline tick, in one 24 px SVG.
        expect(svgs[0].attrs.viewbox).toBe("0 0 24 24");
        const rect = byTag(svgs[0], "rect");
        expect(rect).toHaveLength(1);
        expect(rect[0].attrs).toMatchObject({
          x: "0.625",
          y: "0.625",
          width: "22.75",
          height: "22.75",
        });
        expect(rect[0].attrs.rx).toBeUndefined();
      }
    });

    test("F4.5, S6: one aria-live=polite aria-atomic region holding a single <p> with the filled offers.hint.none; nothing interactive inside", () => {
      // The page has two live regions outside a dialog: this one, then the
      // Shade studio's (T2.6, J4), checked in the T2.6 block. The closed
      // Lightbox has its own (T2.5, PRD §10, 23 Dec, E5), in the T2.5 block.
      const shadeLives = elements(byId("shade-studio")).filter(
        (el) => el.attrs["aria-live"] !== undefined,
      );
      expect(shadeLives).toHaveLength(1);
      expect(
        all.filter(
          (el) =>
            el.attrs["aria-live"] !== undefined &&
            !ancestors(el).some((a) => a.tag === "dialog"),
        ),
      ).toStrictEqual([live, shadeLives[0]]);
      expect(live.attrs["aria-live"]).toBe("polite");
      expect(live.attrs["aria-atomic"]).toBe("true");
      expect(inside(live, root)).toBe(true);
      const ps = kidEls(live);
      expect(ps.map((p) => p.tag)).toStrictEqual(["p"]);
      // In the static HTML with the starting hint, so nothing is announced
      // on load (S6).
      expect(textOf(live)).toBe(fill(offerCopy.hint.none));
      expect(sentence(0)).toBe(fill(offerCopy.hint.none));
      // Toggles, group label, note and Call sit outside the region (S6).
      expect(elements(live).filter(isFocusable)).toStrictEqual([]);
      for (const t of toggles) expect(inside(t, live)).toBe(false);
      expect(inside(call, live)).toBe(false);
      for (const note of within("data-offers-note")) {
        expect(inside(note, live)).toBe(false);
      }
      expect(textOf(live)).not.toContain(copy.offers.groupLabel);
    });

    test("S5: the eight aria-hidden stack layers share the live region's cell and equal getDiscount + fill for masks 0 to 7", () => {
      expect(layers).toHaveLength(8);
      const cell = live.parent!;
      expect(classes(cell)).toContain("grid");
      expect(classes(live)).toEqual(
        expect.arrayContaining(["col-start-1", "row-start-1", "self-start"]),
      );
      for (const [mask, layer] of layers.entries()) {
        expect(layer.attrs["aria-hidden"], `layer ${mask}`).toBe("true");
        expect(classes(layer)).toEqual(
          expect.arrayContaining([
            "invisible",
            "col-start-1",
            "row-start-1",
            "self-start",
          ]),
        );
        expect(layer.attrs["aria-live"]).toBeUndefined();
        expect(kidEls(layer).map((p) => p.tag)).toStrictEqual(["p"]);
        expect(textOf(layer), `layer ${mask}`).toBe(sentence(mask));
        const [numeral] = expected(mask);
        const numerals = elements(layer).filter((el) =>
          classes(el).includes("numeral-fit"),
        );
        // F4.3: a hint state carries no numeral, never "0%".
        expect(numerals.map(textOf), `layer ${mask}`).toStrictEqual(
          numeral === null ? [] : [numeral],
        );
        if (numeral !== null) {
          expect(classes(numerals[0])).toEqual(
            expect.arrayContaining(["text-accent", "lining-nums"]),
          );
        }
      }
      // Layer 0 is the resting state, the same text as the live region.
      expect(textOf(layers[0])).toBe(textOf(live));
      // F4.1, F4.2 in the filled strings.
      expect(expected(3)[0]).toBe("10%");
      expect(expected(5)[0]).toBe("10%");
      expect(expected(7)[0]).toBe("15%");
      for (const mask of [0, 1, 2, 4, 6]) expect(expected(mask)[0]).toBeNull();
    });

    test("S7: the no-JS list holds the three offer results in offer order, H3 ink numerals, no heading, no hint", () => {
      expect(list.attrs.role).toBe("list");
      expect(classes(list)).toEqual(
        expect.arrayContaining(["hidden", "noscript:block"]),
      );
      expect("hidden" in list.attrs).toBe(false);
      expect(inside(list, root)).toBe(true);
      const items = kidEls(list);
      expect(items.map((li) => li.tag)).toStrictEqual(offers.map(() => "li"));
      for (const [i, offer] of offers.entries()) {
        const result = getDiscount(offer.categories);
        expect(result.kind).toBe("discount");
        if (result.kind !== "discount") continue;
        expect(result.offerId).toBe(offer.id);
        const numeral = fill(offerCopy.numeral, { value: offer.value });
        const line = fill(result.line);
        const spans = kidEls(items[i]);
        expect(spans.map((s) => s.tag)).toStrictEqual(["span", "span"]);
        expect(spans.map(textOf)).toStrictEqual([numeral, line]);
        expect(textOf(items[i])).toBe(`${numeral} ${line}`);
        // H3 style in ink, not the magenta Numeral (DS §7.11 S7).
        expect(classes(spans[0])).toEqual(
          expect.arrayContaining(["block", "font-display", "text-h3"]),
        );
        expect(
          classes(spans[0]).filter((c) =>
            /text-accent|numeral-fit|text-numeral/.test(c),
          ),
        ).toStrictEqual([]);
        expect(classes(spans[1])).toEqual(
          expect.arrayContaining(["block", "text-body"]),
        );
      }
      expect(byTag(offersEl, "h3")).toStrictEqual([]);
      // The group and the result cell are hidden without JS.
      const group = elements(offersEl).find((el) => el.attrs.role === "group")!;
      expect(
        ancestors(group).some((a) => classes(a).includes("noscript:hidden")),
      ).toBe(true);
      expect(classes(live.parent!)).toContain("noscript:hidden");
      // The note and the Call stay.
      for (const kept of [...within("data-offers-note"), call]) {
        expect(
          ancestors(kept).some((a) => classes(a).includes("noscript:hidden")),
        ).toBe(false);
      }
    });

    test('F4.3: no "0%" anywhere in #offers, in text or attributes', () => {
      expect(textOf(offersEl)).not.toMatch(ZERO);
      for (const el of elements(offersEl)) {
        for (const [name, value] of Object.entries(el.attrs)) {
          if (name === "class" || name === "d" || name === "style") continue;
          expect(value, `${el.tag}[${name}]`).not.toMatch(ZERO);
        }
      }
      // The regex bites: it finds a lone 0% but not the end of 10%.
      expect("off 0% today").toMatch(ZERO);
      expect("10% off").not.toMatch(ZERO);
    });

    test("S14: the T4.1 hooks are in place, tick and underline in the DOM at opacity 0", () => {
      expect(within("data-bundle")).toStrictEqual([root]);
      expect(toggles.every((t) => inside(t, offersEl))).toBe(true);
      const ticks = elements(offersEl).filter(
        (el) => el.attrs["data-part"] === "tick",
      );
      expect(ticks).toHaveLength(3);
      for (const [i, tick] of ticks.entries()) {
        expect(tick.tag).toBe("path");
        expect(tick.attrs.pathlength).toBe("1");
        expect(tick.attrs.d).toBe("M7 12.5L10.5 16L17 8");
        expect(tick.attrs["stroke-linecap"]).toBe("round");
        expect(tick.attrs["stroke-linejoin"]).toBe("round");
        expect(classes(tick)).toEqual(
          expect.arrayContaining(["text-accent", "opacity-0"]),
        );
        expect(inside(tick, toggles[i])).toBe(true);
      }
      const underlines = within("data-bundle-underline");
      expect(underlines).toHaveLength(3);
      for (const [i, u] of underlines.entries()) {
        expect(u.attrs["aria-hidden"]).toBe("true");
        expect(inside(u, toggles[i])).toBe(true);
        expect(classes(u)).toEqual(
          expect.arrayContaining(["h-0.5", "bg-accent", "opacity-0"]),
        );
        expect(u.kids).toStrictEqual([]);
      }
      expect(within("data-bundle-result")).toStrictEqual([live]);
      expect(live.attrs["data-state"]).toBe("hint");
      const notes = within("data-offers-note");
      expect(notes).toHaveLength(1);
      expect(textOf(notes[0])).toBe(copy.offers.note);
      const gifts = byTag(notes[0], "svg");
      expect(gifts).toHaveLength(1);
      expect(gifts[0].attrs["data-icon"]).toBe("gift");
      expect(gifts[0].attrs["aria-hidden"]).toBe("true");
      expect(within("data-offers-call")).toStrictEqual([call]);
    });

    test("S1: no Offers copy reaches any JS file in the export (searched by content); the island's own chunk is among those searched", () => {
      const files: string[] = [];
      const walk = (dir: string) => {
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
          const full = join(dir, entry.name);
          if (entry.isDirectory()) walk(full);
          else if (/\.m?js$/.test(entry.name)) files.push(full);
        }
      };
      walk(join(REPO, "out", "_next"));
      const js = files.map((f) => [f, readFileSync(f, "utf8")] as const);
      expect(js.length).toBeGreaterThan(0);
      // Positive control: the BundleCalculator chunk is in the set.
      expect(
        js.filter(([, text]) => text.includes("data-bundle-toggle")).length,
      ).toBeGreaterThan(0);
      const templates = [
        offerCopy.numeral,
        ...Object.values(offerCopy.hint),
        ...Object.values(offerCopy.result),
      ];
      const needles = [
        copy.offers.intro,
        copy.offers.groupLabel,
        copy.offers.note,
        ...Array.from({ length: 8 }, (_, mask) => expected(mask)[1]),
        ...templates,
      ];
      expect(new Set(needles).size).toBeGreaterThan(10);
      const found = js.flatMap(([f, text]) =>
        needles
          .filter((n) => text.includes(n))
          .map((n) => `${f.slice(REPO.length + 1)}: ${n}`),
      );
      expect(found).toStrictEqual([]);
    });

    test("S13: .bg-band ::selection is blush-300 in the built CSS; S8: numeral-fit caps at 50cqi inside an @container", () => {
      const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
      const selection = rules.filter((m) =>
        m[1]
          .split(",")
          .map((s) => s.trim())
          .includes(".bg-band ::selection"),
      );
      expect(selection).toHaveLength(1);
      // Both the band itself and its descendants (DS §1.3).
      expect(
        selection[0][1]
          .split(",")
          .map((s) => s.trim())
          .sort(),
      ).toStrictEqual([".bg-band ::selection", ".bg-band::selection"]);
      expect(selection[0][2].replace(/\s+/g, "").replace(/;$/, "")).toBe(
        "background-color:var(--color-blush-300)",
      );
      const fit = rules.filter((m) => m[1].trim() === ".numeral-fit");
      expect(fit).toHaveLength(1);
      expect(fit[0][2]).toMatch(/font-size:\s*min\([^;]*,\s*50cqi\)/);
      expect(fit[0][2]).toMatch(/line-height:\s*\.9\b|line-height:\s*0\.9\b/);
      const container = rules.filter((m) => m[1].trim() === ".\\@container");
      expect(container).toHaveLength(1);
      expect(container[0][2]).toMatch(/container-type:\s*inline-size/);
      // Every numeral-fit span sits inside the @container column.
      for (const span of elements(offersEl).filter((el) =>
        classes(el).includes("numeral-fit"),
      )) {
        expect(
          ancestors(span).some((a) => classes(a).includes("@container")),
        ).toBe(true);
      }
    });
  });

  describe("T2.5 Gallery and Lightbox (F5.1 to F5.4; DS §7.18; brief §4.6, §5.7; Tech §7; PRD §10, 22 Dec, Z9; 23 Dec, E1 to E11)", () => {
    let main: El;
    let galleryEl: El;
    let plates: El[];
    let dialog: El;
    /** Props the Server Component gives the island, slides included. */
    let props: LightboxProps;
    /** Each slide's markup, rendered from those props and parsed. */
    let slides: El[];
    /** The RSC payload in the built HTML: what the browser mounts slides from. */
    let payload: string;
    /** Tech §7 `sizes`, parsed from the document. */
    let spec: {
      plate: string;
      large: string;
      pair: string;
      narrow: string;
      wide: Record<ImageRatio, string>;
    };

    const LARGE = ["g1", "g4"];
    const photos: readonly GalleryImage[] = gallery;
    const kidEls = (el: El) =>
      el.kids.filter((kid): kid is El => kid.kind === "el");
    const classes = (el: El) => (el.attrs.class ?? "").split(/\s+/);
    const within = (root: El, attr: string) =>
      elements(root).filter((el) => attr in el.attrs);
    const largest = (set: string) =>
      set
        .split(", ")
        .map((entry) => entry.split(" "))
        .sort((a, b) => parseInt(b[1]) - parseInt(a[1]))[0][0];

    beforeAll(() => {
      main = byTag(body, "main")[0];
      const sectionsFound = all.filter((el) => el.attrs.id === "gallery");
      expect(sectionsFound).toHaveLength(1);
      galleryEl = sectionsFound[0];
      plates = within(galleryEl, "data-lightbox-open");
      const dialogs = all.filter((el) => el.tag === "dialog");
      expect(dialogs).toHaveLength(1);
      dialog = dialogs[0];

      const found: LightboxProps[] = [];
      const walk = (node: ReactNode) => {
        if (Array.isArray(node)) node.forEach(walk);
        else if (isValidElement<{ children?: ReactNode }>(node)) {
          if (node.type === Lightbox) {
            found.push(node.props as unknown as LightboxProps);
          }
          walk(node.props.children);
        }
      };
      walk(Gallery());
      expect(found).toHaveLength(1);
      props = found[0];
      slides = props.items.map(({ slide }) =>
        parseDocument(renderToStaticMarkup(slide)),
      );

      payload = all
        .filter((el) => el.tag === "script")
        .flatMap((el) => el.kids)
        .map((kid) => (kid.kind === "text" ? kid.text : ""))
        .flatMap((text) => {
          const push = /^self\.__next_f\.push\((\[[\s\S]*\])\)$/.exec(text);
          return push ? [(JSON.parse(push[1]) as unknown[])[1]] : [];
        })
        .filter((chunk) => typeof chunk === "string")
        .join("");
      expect(payload.length).toBeGreaterThan(0);

      const tech = readFileSync(join(REPO, "docs", "Tech.md"), "utf8");
      const cell = (label: string) => {
        const rows = tech
          .split("\n")
          .filter((line) => line.startsWith(`| ${label}`));
        expect(rows, `Tech §7 row "${label}"`).toHaveLength(1);
        const code = [
          ...rows[0]
            .split(" | ")
            .at(-1)!
            .matchAll(/`([^`]+)`/g),
        ];
        expect(code).toHaveLength(1);
        return code[0][1];
      };
      spec = {
        plate: cell("Gallery plate, desktop source"),
        large: cell("Gallery `-mobile` source, large plate"),
        pair: cell("Gallery `-mobile` source, paired plates"),
        narrow: cell("Lightbox, below 768 px"),
        wide: {
          "4:5": cell("Lightbox, desktop 4:5 source"),
          "3:2": cell("Lightbox, desktop 3:2 source"),
        },
      };
    });

    /** One `<picture>` against its content entry and its Tech §7 `sizes`. */
    function expectPicture(
      root: El,
      photo: GalleryImage,
      narrow: string,
      wide: string,
    ) {
      const pictures = byTag(root, "picture");
      expect(pictures, photo.id).toHaveLength(1);
      const { image, mobile } = photo;
      const list = mobile ? wide : `${narrow}, ${wide}`;
      const kids = kidEls(pictures[0]);
      const sources = kids.slice(0, -1).map(({ tag, attrs }) => [tag, attrs]);
      const mobileNarrow = narrow.replace(/^\(width < 48rem\) (?=calc)/, "");
      expect(sources, photo.id).toStrictEqual([
        ...(mobile
          ? (["avif", "webp"] as const).map((format) => [
              "source",
              {
                media: "(width < 48rem)",
                type: `image/${format}`,
                srcset: mobile.srcSet[format],
                sizes: mobileNarrow,
                width: String(mobile.width),
                height: String(mobile.height),
              },
            ])
          : []),
        [
          "source",
          { type: "image/avif", srcset: image.srcSet.avif, sizes: list },
        ],
      ]);
      const img = kids.at(-1)!;
      expect(img.tag).toBe("img");
      expect(img.attrs).toMatchObject({
        alt: photo.alt,
        width: String(image.width),
        height: String(image.height),
        loading: "lazy",
        decoding: "async",
        srcset: image.srcSet.webp,
        sizes: list,
        src: largest(image.srcSet.webp),
      });
      expect(photo.alt).not.toBe("");
      expect(Object.keys(img.attrs)).not.toContain("fetchpriority");
      // Every file named exists in the export.
      for (const el of kids) {
        for (const entry of el.attrs.srcset.split(", ")) {
          const url = entry.split(" ")[0];
          expect(existsSync(join(REPO, "out", url)), url).toBe(true);
        }
      }
    }

    test("section#gallery follows Offers in main, labelled by its h2 with one <em>; number 04, eyebrow and intro from content", () => {
      const kids = kidEls(main);
      expect(kids[3].attrs.id).toBe("offers");
      expect(kids[4]).toBe(galleryEl);
      expect(galleryEl.tag).toBe("section");
      expect(classes(galleryEl)).toContain("scroll-mt-2");
      const h2s = byTag(galleryEl, "h2");
      expect(h2s).toHaveLength(1);
      expect(galleryEl.attrs["aria-labelledby"]).toBe(h2s[0].attrs.id);
      expect(textOf(h2s[0])).toBe(copy.gallery.heading.text);
      expect(byTag(h2s[0], "em").map(textOf)).toStrictEqual([
        copy.gallery.heading.italic,
      ]);
      const number = sections.find((s) => s.id === "gallery")!.number;
      expect(number).toBe("04");
      const lines = byTag(galleryEl, "p").map(textOf);
      expect(lines[0]).toBe(`${number}${copy.gallery.eyebrow}`);
      expect(lines[1]).toBe(copy.gallery.intro);
    });

    test("E2: eight plates in G1 to G8 order, each a link to its largest desktop WebP with aria-haspopup=dialog, named by the alt alone", () => {
      expect(plates).toHaveLength(8);
      expect(plates.map((a) => a.attrs["data-lightbox-open"])).toStrictEqual(
        photos.map((_, i) => String(i)),
      );
      for (const [i, a] of plates.entries()) {
        const photo = photos[i];
        expect(a.tag).toBe("a");
        expect(a.attrs.href).toBe(largest(photo.image.srcSet.webp));
        expect(a.attrs.href).toMatch(
          photo.id === "g6" ? /g6-1200\.webp$/ : /-1920\.webp$/,
        );
        expect(existsSync(join(REPO, "out", a.attrs.href))).toBe(true);
        expect(a.attrs["aria-haspopup"]).toBe("dialog");
        for (const name of ["aria-label", "aria-labelledby", "target"]) {
          expect(Object.keys(a.attrs)).not.toContain(name);
        }
        expect(textOf(a)).toBe("");
        // The Caption is a sibling, outside the link.
        const figure = a.parent!;
        expect(figure.tag).toBe("figure");
        expect(kidEls(figure).map((el) => el.tag)).toStrictEqual([
          "a",
          "figcaption",
        ]);
        expect(textOf(kidEls(figure)[1])).toBe(photo.caption);
        // No hover state (E8).
        for (const el of [figure, a, ...elements(a)]) {
          expect(classes(el).filter((c) => /hover/.test(c))).toStrictEqual([]);
        }
      }
    });

    test("F5.4: every plate's <picture>: AVIF then WebP, art-directed -mobile files, Tech §7 sizes, lazy, real files", () => {
      for (const [i, a] of plates.entries()) {
        const narrow = LARGE.includes(photos[i].id) ? spec.large : spec.pair;
        expectPicture(a, photos[i], `(width < 48rem) ${narrow}`, spec.plate);
      }
    });

    test("F5.4, E7: every lightbox slide: the same art direction, the lightbox sizes of Tech §7, and it is in the built payload", () => {
      expect(slides).toHaveLength(8);
      for (const [i, slide] of slides.entries()) {
        const { image, mobile, alt } = photos[i];
        expectPicture(slide, photos[i], spec.narrow, spec.wide[image.ratio]);
        expect(byTag(slide, "img")[0].attrs.draggable).toBe("false");
        for (const text of [alt, image.srcSet.avif, mobile?.srcSet.avif]) {
          if (text !== undefined) expect(payload).toContain(text);
        }
      }
      for (const text of [spec.narrow, spec.wide["4:5"], spec.wide["3:2"]]) {
        expect(payload).toContain(text);
      }
    });

    test("captions, filled counters, ratios and caps reach the island and the payload", () => {
      expect(
        props.items.map(({ caption, counter, ratio, maxWidth }) => ({
          caption,
          counter,
          ratio,
          maxWidth,
        })),
      ).toStrictEqual(
        photos.map((photo, i) => ({
          caption: photo.caption,
          counter: `${i + 1} of 8`,
          ratio: photo.image.ratio === "4:5" ? "4 / 5" : "3 / 2",
          maxWidth: photo.id === "g6" ? 1200 : 1920,
        })),
      );
      for (const { counter } of props.items) {
        expect(payload).toContain(`"${counter}"`);
      }
    });

    test("E1, E6: one closed <dialog> named by lightbox.label on the plum surface, with no image until it opens", () => {
      expect(inside(dialog, galleryEl)).toBe(true);
      expect(Object.keys(dialog.attrs)).not.toContain("open");
      expect(dialog.attrs["aria-label"]).toBe(copy.lightbox.label);
      expect(dialog.attrs["data-surface"]).toBe("plum");
      // Without scripting a browser ignores loading="lazy", so an <img> here
      // would download for every no-JS visitor.
      expect(byTag(dialog, "img")).toStrictEqual([]);
      expect(byTag(dialog, "source")).toStrictEqual([]);
    });

    test("E3, E4, E6: Close, Previous, Next in that order, named from content, 24 px plum icons, never disabled", () => {
      const buttons = elements(dialog).filter(isFocusable);
      expect(
        buttons.map((b) => [b.tag, b.attrs.type, b.attrs["aria-label"]]),
      ).toStrictEqual([
        ["button", "button", copy.lightbox.close],
        ["button", "button", copy.lightbox.previous],
        ["button", "button", copy.lightbox.next],
      ]);
      const icons = buttons.map((b) => byTag(b, "svg")[0].attrs);
      expect(
        icons.map((svg) => [svg["data-icon"], svg["data-variant"]]),
      ).toStrictEqual([
        ["close", undefined],
        ["chevron", "left"],
        ["chevron", undefined],
      ]);
      for (const b of buttons) {
        expect(Object.keys(b.attrs)).not.toContain("disabled");
        expect(Object.keys(b.attrs)).not.toContain("aria-disabled");
      }
    });

    test("E5: one polite atomic live region in the dialog, counter then caption, no control inside", () => {
      const live = within(dialog, "aria-live");
      expect(live).toHaveLength(1);
      expect(live[0].attrs["aria-live"]).toBe("polite");
      expect(live[0].attrs["aria-atomic"]).toBe("true");
      expect(kidEls(live[0]).map((el) => el.tag)).toStrictEqual(["p", "p"]);
      expect(elements(live[0]).filter(isFocusable)).toStrictEqual([]);
    });

    test("F5.2: the page scroll lock is in the built CSS and hangs on the open dialog", () => {
      const css = all
        .filter((el) => el.tag === "link" && el.attrs.rel === "stylesheet")
        .map((el) => readFileSync(join(REPO, "out", el.attrs.href), "utf8"))
        .join("\n");
      expect(css).toMatch(
        /html:has\(\[data-lightbox\]\[open\]\)\s*\{\s*overflow:\s*hidden/,
      );
      // A closed dialog must stay display: none, so grid needs [open].
      expect(css).toMatch(/\[data-lightbox\]\[open\]\s*\{\s*display:\s*grid/);
    });

    test("no gallery or lightbox copy reaches a JS file; the island's chunk is among those searched", () => {
      const dir = join(REPO, "out", "_next", "static", "chunks");
      const js = readdirSync(dir)
        .filter((f) => f.endsWith(".js"))
        .map((f) => [f, readFileSync(join(dir, f), "utf8")] as const);
      expect(
        js.filter(([, text]) => text.includes("data-lightbox-slide")).length,
      ).toBeGreaterThan(0);
      const needles = [
        ...Object.values(copy.lightbox),
        copy.gallery.intro,
        ...photos.flatMap((photo) => [photo.caption, photo.alt]),
      ];
      const found = js.flatMap(([f, text]) =>
        needles.filter((n) => text.includes(n)).map((n) => `${f}: ${n}`),
      );
      expect(found).toStrictEqual([]);
    });

    test("F5.4, N6: every image file on show has a row in docs/image-credits.md", () => {
      const credits = readFileSync(
        join(REPO, "docs", "image-credits.md"),
        "utf8",
      );
      for (const { id } of photos) {
        const rows = credits
          .split("\n")
          .filter((line) => line.startsWith(`| \`public/images/${id}-*.`));
        expect(rows, id).toHaveLength(1);
        expect(rows[0]).toMatch(/https:\/\/www\.pexels\.com\/photo\//);
        expect(rows[0]).toContain("Pexels Licence");
      }
    });
  });

  describe("T2.6 Shade studio (F10.1 to F10.4, F10.7 to F10.9 markup; DS §3.3, §7.8 to §7.10; brief §4.7; PRD §10, 24 Dec, J3 to J10)", () => {
    let section: El;
    const text = copy.shadeStudio;
    const labels = lookLabels(defaultLook);

    const kidEls = (el: El) =>
      el.kids.filter((kid): kid is El => kid.kind === "el");
    const classes = (el: El) => (el.attrs.class ?? "").split(/\s+/);
    const within = (attr: string, value?: string) =>
      elements(section).filter(
        (el) =>
          attr in el.attrs && (value === undefined || el.attrs[attr] === value),
      );
    const one = (attr: string, value?: string) => {
      const found = within(attr, value);
      expect(found, `exactly one ${attr}=${value ?? "*"}`).toHaveLength(1);
      return found[0];
    };
    /** Text a screen reader gets: aria-hidden subtrees left out. */
    const spoken = (el: El): string => {
      const read = (node: Node): string =>
        node.kind === "text"
          ? node.text
          : node.attrs["aria-hidden"] === "true"
            ? ""
            : node.kids.map(read).join("");
      return read(el).replace(/\s+/g, " ").trim();
    };

    /** Attributes by lower-case name: SVG's are camelCase in the HTML. */
    const lower = (el: El) =>
      Object.fromEntries(
        Object.entries(el.attrs).map(([k, v]) => [k.toLowerCase(), v]),
      );

    beforeAll(() => {
      const found = all.filter((el) => el.attrs.id === "shade-studio");
      expect(found).toHaveLength(1);
      section = found[0];
    });

    test("section 05 follows the Gallery in main, on the blush band (J12), labelled by its h2 with one <em>", () => {
      const order = kidEls(byTag(body, "main")[0]);
      expect(sections.find((s) => s.id === "shade-studio")!.number).toBe("05");
      expect(section.tag).toBe("section");
      expect(order[order.indexOf(section) - 1].attrs.id).toBe("gallery");
      expect("data-surface" in section.attrs).toBe(false);
      expect(classes(section)).toContain("bg-band");
      expect(section.attrs["aria-labelledby"]).toBe("shade-studio-title");
      const h2 = byTag(section, "h2");
      expect(h2).toHaveLength(1);
      expect(h2[0].attrs.id).toBe("shade-studio-title");
      expect(textOf(h2[0])).toBe(text.heading.text);
      expect(byTag(h2[0], "em").map(textOf)).toStrictEqual([
        text.heading.italic,
      ]);
      expect(classes(section)).toContain("scroll-mt-2");
    });

    test("F10.4, F10.11: four named groups of <button type=button aria-pressed>, each named by its label alone, the default look pressed", () => {
      const GROUPS = [
        {
          key: "tone",
          label: text.groupTone,
          options: tones.map((t) => [t.id, t.name]),
          pressed: defaultTone as string,
        },
        {
          key: "shade",
          label: text.groupShade,
          options: shades.map((s) => [s.id, s.name]),
          pressed: defaultLook.shade,
        },
        {
          key: "shape",
          label: text.groupShape,
          options: shapes.map((s) => [s.id, s.label]),
          pressed: defaultLook.shape,
        },
        {
          key: "finish",
          label: text.groupFinish,
          options: finishes.map((f) => [f.id, f.label]),
          pressed: defaultLook.finish,
        },
      ];
      expect(within("role", "group")).toStrictEqual(within("data-look-group"));
      expect(within("role", "group")).toHaveLength(GROUPS.length);
      for (const { key, label, options, pressed } of GROUPS) {
        const group = one("data-look-group", key);
        const labelledby = group.attrs["aria-labelledby"];
        const name =
          labelledby === undefined
            ? group.attrs["aria-label"]
            : textOf(all.find((el) => el.attrs.id === labelledby)!);
        expect(name, key).toBe(label);
        const buttons = kidEls(group);
        expect(
          buttons.map((b) => [b.attrs["data-look-option"], spoken(b)]),
        ).toStrictEqual(options);
        for (const b of buttons) {
          expect(b.tag).toBe("button");
          expect(b.attrs.type).toBe("button");
          expect("aria-label" in b.attrs).toBe(false);
          expect(b.attrs["aria-pressed"]).toBe(
            String(b.attrs["data-look-option"] === pressed),
          );
        }
      }
      expect(elements(section).filter(isFocusable)).toHaveLength(
        tones.length + shades.length + shapes.length + finishes.length + 1,
      );
      // The selected tone is named beside the row; the button already says it.
      const name = one("data-tone-name");
      expect(name.attrs["aria-hidden"]).toBe("true");
      expect(textOf(name)).toBe(
        tones.find(({ id }) => id === defaultTone)!.name,
      );
    });

    test("F10.11, J24: the photo is in the HTML once, for a page without JS: Medium, lazy, one file per frame; nothing preloads it", () => {
      const hand = one("data-hand");
      const photos = byTag(hand, "img");
      expect(photos).toHaveLength(1);
      const [img] = photos;
      expect(ancestors(img).some((a) => a.tag === "noscript")).toBe(true);
      expect(img.attrs).toMatchObject({
        src: `/images/hand-${defaultTone}-desktop.avif`,
        alt: "",
        width: "1380",
        height: "800",
        loading: "lazy",
        decoding: "async",
      });
      const sources = byTag(hand, "source");
      expect(sources).toHaveLength(1);
      expect(sources[0].attrs.media).toBe("(width < 48rem)");
      expect(Object.values(sources[0].attrs)).toContain(
        `/images/hand-${defaultTone}-mobile.avif`,
      );
      expect(
        all.filter(
          (el) => el.tag === "link" && /\/hand-/.test(JSON.stringify(el.attrs)),
        ),
      ).toStrictEqual([]);
      // Both nail drawings wait for the photo; without JS they show at once.
      const frames = elements(hand).filter((el) => "viewbox" in lower(el));
      expect(frames).toHaveLength(2);
      for (const frame of frames) {
        expect(classes(frame)).toEqual(
          expect.arrayContaining(["invisible", "noscript:visible"]),
        );
      }
      // Safari: no filter anywhere in the drawing (Tech §6).
      expect(elements(hand).filter((el) => /filter|^fe/i.test(el.tag))).toEqual(
        [],
      );
    });

    test("F10.4, J4: the visible summary is not live and reads with commas; the live region is separate, visually hidden, polite, atomic and empty", () => {
      const summary = one("data-look-summary");
      const parts = [labels.shade, labels.shape, labels.finish];
      expect(spoken(summary).replace(/ ,/g, ",")).toBe(parts.join(", "));
      expect(
        elements(summary)
          .filter((el) => el.attrs["aria-hidden"] === "true")
          .map(textOf),
      ).toStrictEqual(["·", "·"]);
      for (const el of [summary, ...ancestors(summary)]) {
        expect("aria-live" in el.attrs).toBe(false);
        expect(["status", "alert", "log"]).not.toContain(el.attrs.role);
      }
      const live = one("aria-live");
      expect(live.attrs["aria-live"]).toBe("polite");
      expect(live.attrs["aria-atomic"]).toBe("true");
      expect(classes(live)).toContain("sr-only");
      expect(live.kids).toStrictEqual([]);
      expect(ancestors(live).some((a) => "aria-hidden" in a.attrs)).toBe(false);
    });

    test("F10.1 to F10.3: the wrapper carries the default look and its shade's hex; one hand with five nails, aria-hidden; ids unique", () => {
      const wrapper = one("data-finish");
      expect(wrapper.attrs["data-shape"]).toBe(defaultLook.shape);
      expect(wrapper.attrs["data-finish"]).toBe(defaultLook.finish);
      const hex = shades.find((s) => s.id === defaultLook.shade)!.hex;
      expect(wrapper.attrs.style.toLowerCase()).toContain(
        `--nail-color:${hex.toLowerCase()}`,
      );
      const hand = one("data-hand");
      expect(hand.attrs["aria-hidden"]).toBe("true");
      expect(inside(hand, wrapper)).toBe(true);
      expect(within("data-nail").map((el) => el.attrs["data-nail"])).toEqual([
        "thumb",
        "index",
        "middle",
        "ring",
        "little",
      ]);
      expect(
        within("data-nail-shape").map((el) => el.attrs["data-nail-shape"]),
      ).toStrictEqual(shapes.map((s) => s.id));
      const ids = all.flatMap((el) => (el.attrs.id ? [el.attrs.id] : []));
      expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toStrictEqual([]);
      // Every reference inside the drawing resolves.
      const refs = elements(hand).flatMap((el) => [
        ...Object.values(el.attrs).flatMap((v) =>
          [...v.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]),
        ),
        ...(el.tag === "use" ? [el.attrs.href.slice(1)] : []),
      ]);
      expect(refs.length).toBeGreaterThan(10);
      expect(refs.filter((id) => !ids.includes(id))).toStrictEqual([]);
    });

    test("J6, J19: the static niche is empty: no image, canvas or text, only the ledge; the drag hint's line is aria-hidden and empty", () => {
      const niche = one("data-bottle-niche");
      // The bottle's image, with its alt, goes in here later (F10.5).
      expect(niche.attrs["aria-hidden"]).toBeUndefined();
      expect(textOf(niche)).toBe("");
      expect(
        elements(niche)
          .filter((el) => el !== niche)
          .map((el) => el.tag),
      ).toStrictEqual(["div"]);
      expect(one("data-drag-hint").attrs["aria-hidden"]).toBe("true");
      expect(textOf(one("data-drag-hint"))).toBe("");
      expect(textOf(section)).not.toContain(text.dragHint);
    });

    test("F10.9: the summary, then one tel: Call, then the note, in that order", () => {
      const call = one("data-look-call");
      expect(call.tag).toBe("a");
      expect(call.attrs.href).toBe(telHref());
      expect(textOf(call)).toBe(text.call);
      const flat = elements(section);
      const note = flat.filter(
        (el) => el.tag === "p" && textOf(el) === text.note,
      );
      expect(note).toHaveLength(1);
      const at = [one("data-look-summary"), call, note[0]].map((el) =>
        flat.indexOf(el),
      );
      expect(at).toStrictEqual([...at].sort((a, b) => a - b));
    });

    test("J9, J24: two noscript:hidden boxes, the skin tone row and the console, hold the four pickers and nothing else that stays", () => {
      const hidden = elements(section).filter((el) =>
        classes(el).includes("noscript:hidden"),
      );
      expect(hidden).toHaveLength(2);
      const [row, console] = hidden;
      for (const group of within("data-look-group")) {
        const isTone = group.attrs["data-look-group"] === "tone";
        expect(inside(group, isTone ? row : console)).toBe(true);
      }
      expect(inside(one("data-tone-name"), row)).toBe(true);
      for (const attr of [
        "data-hand",
        "data-bottle-niche",
        "data-look-summary",
        "data-look-call",
      ]) {
        expect(
          hidden.some((box) => inside(one(attr), box)),
          attr,
        ).toBe(false);
      }
    });

    test("J10: the plum surface, and nothing else, is antialiased in the built CSS", () => {
      const css = all
        .filter((el) => el.tag === "link" && el.attrs.rel === "stylesheet")
        .map((el) => readFileSync(join(REPO, "out", el.attrs.href), "utf8"))
        .join("\n");
      const smooth = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) =>
        /-webkit-font-smoothing/.test(m[2]),
      );
      expect(smooth.map((m) => m[1].replace(/["']/g, "").trim())).toStrictEqual(
        ["[data-surface=plum]"],
      );
      expect(smooth[0][2]).toMatch(/-webkit-font-smoothing:\s*antialiased/);
      expect(smooth[0][2]).toMatch(/-moz-osx-font-smoothing:\s*grayscale/);
    });

    test("J3, F10.6: no shade name, hex or section copy, and no three, is in the JS the page loads first; the bottle's lazy chunk has them", () => {
      const dir = join(REPO, "out", "_next", "static", "chunks");
      const js = readdirSync(dir)
        .filter((f) => f.endsWith(".js"))
        .map((f) => [f, readFileSync(join(dir, f), "utf8")] as const);
      // Named anywhere in the page: script tags, preloads and the RSC data.
      const html = readFileSync(INDEX, "utf8");
      const first = js.filter(([f]) => html.includes(f));
      const later = js.filter(([f]) => !html.includes(f));
      expect(
        first.filter(([, code]) => code.includes("data-look-option")).length,
      ).toBeGreaterThan(0);
      const needles = [
        ...shades.flatMap((s) => [s.id, s.hex, s.catEyeBand]),
        ...shades.map((s) => s.name),
        ...tones.map((t) => t.hex),
        ...shapes.map((s) => s.label),
        text.intro,
        text.call,
        text.note,
        "WebGLRenderer",
      ];
      const found = first.flatMap(([f, code]) =>
        needles.filter((n) => code.includes(n)).map((n) => `${f}: ${n}`),
      );
      expect(found).toStrictEqual([]);
      const scene = later.filter(([, code]) => code.includes("WebGLRenderer"));
      expect(scene).toHaveLength(1);
      expect(scene[0][1]).toContain(shades[0].hex);
    });
  });

  describe("T2.7 to T2.10: The studio, FAQ, Reviews, Visit (F6.3, F13.1, F13.2; brief §4.8 to §4.11, §5.5, §5.6, §5.8; PRD §10, 24 Dec, J15)", () => {
    const kidEls = (el: El) =>
      el.kids.filter((kid): kid is El => kid.kind === "el");
    const classes = (el: El) => (el.attrs.class ?? "").split(/\s+/);
    const byId = (id: string) => {
      const found = all.filter((el) => el.attrs.id === id);
      expect(found, id).toHaveLength(1);
      return found[0];
    };
    const within = (root: El, attr: string) =>
      elements(root).filter((el) => attr in el.attrs);
    const telLinks = (root: El) =>
      byTag(root, "a").filter((a) => a.attrs.href === telHref());

    test("main holds the hero, then the nine sections in content order, each labelled by its h2 with its one <em>", () => {
      const [, ...rest] = kidEls(byTag(body, "main")[0]);
      expect(rest.map((el) => el.attrs.id)).toStrictEqual(
        sections.map(({ id }) => id),
      );
      const text = {
        studio: copy.studio,
        faq: copy.faq,
        reviews: copy.reviews,
        visit: copy.visit,
      };
      for (const [id, { eyebrow, heading }] of Object.entries(text)) {
        const section = byId(id);
        expect(section.tag).toBe("section");
        expect(section.attrs["aria-labelledby"]).toBe(`${id}-title`);
        expect(classes(section)).toContain("scroll-mt-2");
        const h2 = byTag(section, "h2");
        expect(h2.map((el) => el.attrs.id)).toStrictEqual([`${id}-title`]);
        expect(textOf(h2[0])).toBe(heading.text);
        expect(byTag(h2[0], "em").map(textOf)).toStrictEqual([heading.italic]);
        const { number } = sections.find((s) => s.id === id)!;
        expect(textOf(byTag(section, "p")[0])).toBe(`${number}${eyebrow}`);
      }
    });

    test("The studio: three filled paragraphs, no link; the plate is art-directed, lazy, with the Tech §7 sizes and real files", () => {
      const section = byId("studio");
      expect(byTag(section, "p").slice(1).map(textOf)).toStrictEqual(
        [copy.studio.p1, copy.studio.p2, copy.studio.p3].map((p) => fill(p)),
      );
      expect(elements(section).filter(isFocusable)).toStrictEqual([]);
      expect(byTag(section, "figcaption").map(textOf)).toStrictEqual([
        copy.studio.imageCaption,
      ]);

      const tech = readFileSync(join(REPO, "docs", "Tech.md"), "utf8");
      const sizes = (label: string) => {
        const row = tech.split("\n").find((l) => l.startsWith(`| ${label}`))!;
        return /`([^`]+)` \|$/.exec(row)![1];
      };
      const mobileSizes = sizes("Studio, mobile 3:2 source");
      const desktopSizes = sizes("Studio, desktop source");
      const { image, mobile } = studioPlate;
      expect([image.ratio, mobile.ratio]).toStrictEqual(["4:5", "3:2"]);

      const pictures = byTag(section, "picture");
      expect(pictures).toHaveLength(1);
      const kids = kidEls(pictures[0]);
      expect(kids.slice(0, -1).map((el) => el.attrs)).toStrictEqual([
        ...(["avif", "webp"] as const).map((format) => ({
          media: "(width < 48rem)",
          type: `image/${format}`,
          srcset: mobile.srcSet[format],
          sizes: mobileSizes,
          width: String(mobile.width),
          height: String(mobile.height),
        })),
        { type: "image/avif", srcset: image.srcSet.avif, sizes: desktopSizes },
      ]);
      const img = kids.at(-1)!;
      expect(img.attrs).toMatchObject({
        alt: copy.studio.imageAlt,
        loading: "lazy",
        decoding: "async",
        width: String(image.width),
        height: String(image.height),
        srcset: image.srcSet.webp,
        sizes: desktopSizes,
      });
      expect(img.attrs).not.toHaveProperty("fetchpriority");
      for (const el of kids) {
        for (const entry of el.attrs.srcset.split(", ")) {
          const url = entry.split(" ")[0];
          expect(existsSync(join(REPO, "out", url)), url).toBe(true);
        }
      }
    });

    test("DS §6: the marble is on The studio and the footer only", () => {
      expect(
        within(body, "data-marble").map((el) => el.attrs.id ?? el.tag),
      ).toStrictEqual(["studio", "footer"]);
    });

    test("F13.1: every FAQ item is a closed native <details> with its question in the <summary> and the filled answer after it", () => {
      const items = byTag(byId("faq"), "details");
      const entries = faqEntries();
      expect(items).toHaveLength(entries.length);
      for (const [i, details] of items.entries()) {
        expect(details.attrs).not.toHaveProperty("open");
        const [summary, answer, ...more] = kidEls(details);
        expect(more).toStrictEqual([]);
        expect(summary.tag).toBe("summary");
        expect(textOf(summary)).toBe(entries[i].question);
        expect(textOf(answer)).toBe(entries[i].answer);
      }
    });

    test("F13.2: one FAQPage JSON-LD, saying word for word what the page shows", () => {
      const faqPages = jsonLd(doc).filter(
        ({ data }) => data["@type"] === "FAQPage",
      );
      expect(faqPages).toHaveLength(1);
      const [{ raw, data }] = faqPages;
      expect(raw).not.toContain("<");
      const shown = byTag(byId("faq"), "details").map((details) => {
        const [summary, answer] = kidEls(details);
        return { question: textOf(summary), answer: textOf(answer) };
      });
      expect(data).toStrictEqual(faqPageSchema(shown));
    });

    test("the FAQ phone line: the number alone is the tel: link", () => {
      const links = telLinks(byId("faq"));
      expect(links.map(textOf)).toStrictEqual([studio.phoneDisplay]);
      expect(textOf(links[0].parent!)).toBe(fill(copy.faq.more));
    });

    test("Reviews: the disclosure, the featured quote, then the others in a list; no region and nothing focusable (J22)", () => {
      const section = byId("reviews");
      expect(textOf(section)).toContain(copy.reviews.disclosure);
      const [featured, ...others] = testimonials;
      const figure = byTag(section, "figure");
      expect(figure).toHaveLength(1);
      expect(textOf(byTag(figure[0], "p")[0])).toBe(featured.quote);
      expect(textOf(byTag(figure[0], "figcaption")[0])).toBe(
        `${featured.name}${featured.service}`,
      );

      expect(elements(section).filter(isFocusable)).toStrictEqual([]);
      expect(
        elements(section).filter((el) => el.attrs.role === "region"),
      ).toStrictEqual([]);
      const lists = byTag(section, "ul");
      expect(lists).toHaveLength(1);
      const [list] = lists;
      // Safari drops the list semantics of a `list-style: none` list.
      expect(list.attrs.role).toBe("list");
      const items = kidEls(list);
      expect(items.map((li) => li.tag)).toStrictEqual(["li", "li", "li"]);
      for (const [i, li] of items.entries()) {
        const { quote, name, service } = others[i];
        expect(textOf(byTag(li, "blockquote")[0])).toBe(quote);
        expect(textOf(li)).toBe(`${quote}${name}${service}`);
      }
    });

    test("F6.3: the status line is empty in the static HTML, has its height reserved and is no live region", () => {
      const status = within(byId("visit"), "data-visit-status");
      expect(status).toHaveLength(1);
      expect(status[0].kids).toStrictEqual([]);
      expect(classes(status[0])).toContain("min-h-6");
      expect(
        elements(byId("visit")).filter(
          (el) => "aria-live" in el.attrs || el.attrs.role === "status",
        ),
      ).toStrictEqual([]);
      const start = copy.visit.status.open.split(" · ")[0];
      expect(textOf(body)).not.toContain(start);
    });

    test("Visit: the hours table, address, phone link, note, and a Call that is hidden below 768 px (P2)", () => {
      const section = byId("visit");
      const { visit } = copy;
      expect(byTag(section, "h3").map(textOf)).toStrictEqual([
        visit.hoursLabel,
        visit.addressLabel,
        visit.phoneLabel,
      ]);
      const cells = (tag: string) => byTag(section, tag).map(textOf);
      expect(cells("dt")).toStrictEqual(
        studio.hours.map(({ id }) => visit.hours[id]),
      );
      expect(cells("dd")).toStrictEqual(
        studio.hours.map((group) =>
          group.closed ? visit.hours.closed : `${group.open}–${group.close}`,
        ),
      );
      expect(cells("address")).toStrictEqual([studio.addressLines.join("")]);
      expect(textOf(section)).toContain(visit.note);
      const [phone, call] = telLinks(section);
      expect(textOf(phone)).toBe(studio.phoneDisplay);
      expect(textOf(call)).toBe(visit.call);
      expect(classes(call)).toContain("max-md:hidden");
      expect(telLinks(section)).toHaveLength(2);
    });

    test("the map: one named image with nothing readable inside, no street names, then the caption and the credit with its link (J15)", () => {
      const section = byId("visit");
      const plate = within(section, "data-visit-map")[0];
      expect(plate.attrs).toMatchObject({
        role: "img",
        "aria-label": copy.visit.mapLabel,
      });
      for (const kid of kidEls(plate)) {
        expect(kid.attrs["aria-hidden"], kid.tag).toBe("true");
      }
      expect(byTag(plate, "span").map(textOf)).toStrictEqual(
        Object.values(copy.visit.mapNames),
      );
      expect(readFileSync(INDEX, "utf8")).not.toContain("data-street");
      const paths = byTag(plate, "path");
      expect(paths.every((path) => path.attrs.pathlength === "1")).toBe(true);
      expect(
        paths.filter((path) => "vector-effect" in path.attrs),
      ).toStrictEqual([]);

      const { mapCaption, mapCredit } = copy.visit;
      const caption = byTag(section, "figcaption");
      expect(caption.map(textOf)).toStrictEqual([
        `${mapCaption} ${mapCredit.text}`,
      ]);
      const links = byTag(caption[0], "a");
      expect(links.map((a) => [textOf(a), a.attrs.href])).toStrictEqual([
        [mapCredit.link, mapCredit.href],
      ]);
    });

    test("no copy of these sections reaches a JS file; the island's chunk is among those searched", () => {
      const dir = join(REPO, "out", "_next", "static", "chunks");
      const js = readdirSync(dir)
        .filter((f) => f.endsWith(".js"))
        .map((f) => [f, readFileSync(join(dir, f), "utf8")] as const);
      expect(
        js.filter(([, code]) => code.includes("data-visit-status")).length,
      ).toBeGreaterThan(0);
      const needles = [
        ...faqEntries().map(({ question }) => question),
        ...testimonials.map(({ quote }) => quote),
        copy.studio.p1,
        copy.visit.status.open.split("{")[0],
        copy.visit.status.closed.split("{")[0],
        copy.visit.mapCaption,
        copy.visit.hours.monWed,
        studio.timeZone,
      ];
      expect(
        js.flatMap(([f, code]) =>
          needles.filter((n) => code.includes(n)).map((n) => `${f}: ${n}`),
        ),
      ).toStrictEqual([]);
    });
  });

  describe("fonts: the italic reaches <em> and is not preloaded (PRD §10, 19 Dec, V2)", () => {
    // The roman and the italic Bodoni are two next/font calls. <em> gets the
    // real italic only because both emit @font-face under the same family;
    // if each call got its own family, <em> would fall back to a synthetic
    // oblique without any error. Read from the built CSS, no hashes typed.
    type Face = { family: string; style: string; srcs: string[] };

    let css: { href: string; text: string }[];
    let faces: Face[];

    /** One family name, unquoted, whitespace collapsed, ASCII lower case. */
    const familyName = (raw: string) =>
      raw
        .trim()
        .replace(/^(['"])(.*)\1$/, "$2")
        .replace(/\s+/g, " ")
        .toLowerCase();

    /** First family of every definition of a custom property in the CSS. */
    const firstFamilies = (prop: string) =>
      css.flatMap(({ text }) =>
        [
          ...text.matchAll(
            new RegExp(`(?<![\\w-])${prop}\\s*:\\s*([^;}]+)`, "g"),
          ),
        ].map((m) => familyName(m[1].split(",")[0])),
      );

    /** The one first family a custom property names (all definitions agree). */
    const familyOf = (prop: string) => {
      const families = [...new Set(firstFamilies(prop))];
      expect(families, `${prop} in the linked CSS`).toHaveLength(1);
      return families[0];
    };

    /** Absolute path of a url() or href, resolved against its stylesheet. */
    const resolveUrl = (url: string, base: string) =>
      new URL(url, `https://site.invalid${base}`).pathname;

    const fontPreloads = () =>
      all.filter(
        (el) =>
          el.tag === "link" &&
          el.attrs.rel === "preload" &&
          el.attrs.as === "font",
      );

    const preloadedPaths = () =>
      fontPreloads().map((el) => resolveUrl(el.attrs.href ?? "", "/"));

    const facesOf = (family: string, style: string) =>
      faces.filter((f) => f.family === family && f.style === style);

    beforeAll(() => {
      css = all
        .filter((el) => el.tag === "link" && el.attrs.rel === "stylesheet")
        .map((el) => el.attrs.href)
        .map((href) => ({
          href,
          text: readFileSync(join(REPO, "out", href), "utf8").replace(
            /\/\*[\s\S]*?\*\//g,
            "",
          ),
        }));
      faces = css.flatMap(({ href, text }) =>
        [...text.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => {
          const decl = (name: string) =>
            new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*([^;]+)`).exec(m[1])?.[1];
          const srcs = [
            ...(decl("src") ?? "").matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g),
          ].map((u) => resolveUrl(u[2], href));
          return {
            family: familyName(decl("font-family") ?? ""),
            // font-style defaults to normal when the descriptor is absent.
            style: (decl("font-style") ?? "normal").trim().toLowerCase(),
            srcs,
          };
        }),
      );
    });

    test("the --font-bodoni family has an italic and a normal @font-face", () => {
      expect(css.length).toBeGreaterThan(0);
      const bodoni = familyOf("--font-bodoni");
      expect(bodoni).not.toBe("");
      expect(facesOf(bodoni, "italic").length).toBeGreaterThan(0);
      expect(facesOf(bodoni, "normal").length).toBeGreaterThan(0);
      // Every face has a woff2 to load, or the mapping below proves nothing.
      for (const face of facesOf(bodoni, "italic")) {
        expect(face.srcs.some((src) => src.endsWith(".woff2"))).toBe(true);
      }
    });

    test("exactly two font preloads, roman Bodoni and Figtree, none for the italic", () => {
      const head = byTag(doc, "head")[0];
      for (const link of fontPreloads()) {
        expect(inside(link, head)).toBe(true);
      }
      const preloaded = preloadedPaths();
      expect(preloaded).toHaveLength(2);

      const bodoni = familyOf("--font-bodoni");
      const italicSrcs = new Set(
        facesOf(bodoni, "italic").flatMap((f) => f.srcs),
      );
      expect(italicSrcs.size).toBeGreaterThan(0);
      expect(preloaded.filter((path) => italicSrcs.has(path))).toStrictEqual(
        [],
      );

      const romanSrcs = new Set(
        facesOf(bodoni, "normal").flatMap((f) => f.srcs),
      );
      const figtreeSrcs = new Set(
        facesOf(familyOf("--font-figtree"), "normal").flatMap((f) => f.srcs),
      );
      expect(preloaded.filter((path) => romanSrcs.has(path))).toHaveLength(1);
      expect(preloaded.filter((path) => figtreeSrcs.has(path))).toHaveLength(1);
      // Each preload is a real file in the export.
      for (const path of preloaded) {
        expect(existsSync(join(REPO, "out", path))).toBe(true);
      }
    });
  });

  describe("built CSS covers the markup (Tailwind source scan)", () => {
    test.each([
      ["home", INDEX],
      ["404", NOT_FOUND],
    ])("%s: every class has a rule in the linked stylesheets", (_, file) => {
      // A class Tailwind did not extract (for example one written right
      // before a template `${…}`) ships in the HTML with no CSS behind it.
      const root = parseDocument(readFileSync(file, "utf8"));
      const sheets = linkHrefs(root, "stylesheet");
      expect(sheets.length).toBeGreaterThan(0);
      const css = sheets
        .map((href) => readFileSync(join(REPO, "out", href), "utf8"))
        .join("\n");
      const classes = new Set(
        elements(byTag(root, "body")[0]).flatMap((el) =>
          (el.attrs.class ?? "").split(/\s+/).filter(Boolean),
        ),
      );
      const escape = (name: string) =>
        "." + name.replace(/[^a-zA-Z0-9_-]/g, (ch) => `\\${ch}`);
      const hasRule = (name: string) => {
        const selector = escape(name);
        for (
          let at = css.indexOf(selector);
          at !== -1;
          at = css.indexOf(selector, at + 1)
        ) {
          if (!/[\w\\-]/.test(css[at + selector.length] ?? "")) return true;
        }
        return false;
      };
      expect([...classes].filter((name) => !hasRule(name))).toStrictEqual([]);
    });
  });

  describe("every page of the export (AGENTS hard rule 6; PRD §10, 17 Dec, R7)", () => {
    const files = SKIP
      ? []
      : readdirSync(OUT, { recursive: true, encoding: "utf8" }).filter((name) =>
          name.endsWith(".html"),
        );

    test("the scan finds the home page and the 404", () => {
      expect(files).toEqual(expect.arrayContaining(["index.html", "404.html"]));
    });

    test.each(files)(
      "%s: the concept note, noindex and a tel: link",
      (file) => {
        const root = parseDocument(readFileSync(join(OUT, file), "utf8"));
        const footers = byTag(root, "footer");
        expect(footers).toHaveLength(1);
        expect(textOf(footers[0])).toContain(copy.footer.note);

        // The 404 has two tags, because Next adds its own; none may allow it.
        const robots = metas(root, "robots");
        expect(robots.length).toBeGreaterThan(0);
        for (const content of robots) {
          expect(content.split(/\s*,\s*/)).toContain("noindex");
        }

        const tel = byTag(root, "a").filter((a) =>
          a.attrs.href?.startsWith("tel:"),
        );
        expect(tel.length).toBeGreaterThan(0);
        expect(new Set(tel.map((a) => a.attrs.href))).toStrictEqual(
          new Set([telHref()]),
        );

        const text = textOf(root);
        expect(text).not.toContain("\u2014");
        expect(text).not.toContain("TODO(");
      },
    );
  });

  describe("T2.11: the 404 (F9.1; brief §4.14, §5.8; PRD §10, 17 Dec, D5, D22; 24 Dec, J16)", () => {
    const { notFound } = copy;
    let page: El;
    let main: El;
    const links = (root: El) =>
      byTag(root, "a").map((a) => [textOf(a), a.attrs.href]);

    beforeAll(() => {
      page = parseDocument(readFileSync(NOT_FOUND, "utf8"));
      main = byTag(page, "main")[0];
    });

    test("its own title; one h1 with its one <em>, the meta line and the body", () => {
      expect(byTag(page, "title").map(textOf)).toStrictEqual([
        copy.meta.title404,
      ]);
      const h1 = byTag(page, "h1");
      expect(h1.map(textOf)).toStrictEqual([notFound.heading.text]);
      expect(byTag(h1[0], "em").map(textOf)).toStrictEqual([
        notFound.heading.italic,
      ]);
      expect(byTag(main, "p").map(textOf)).toStrictEqual([
        notFound.meta,
        notFound.body,
      ]);
    });

    test("two links in main: home, then the Call; the bottle is decorative", () => {
      expect(links(main)).toStrictEqual([
        [notFound.home, "/"],
        [notFound.call, telHref()],
      ]);
      const svgs = byTag(main, "svg");
      expect(svgs.length).toBeGreaterThan(0);
      for (const svg of svgs) expect(svg.attrs["aria-hidden"]).toBe("true");
    });

    test("the logo links home under its own name (J16)", () => {
      const [logo] = byTag(byTag(page, "header")[0], "a");
      expect(logo.attrs.href).toBe("/");
      expect(byTag(logo, "img").map((img) => img.attrs.alt)).toStrictEqual([
        copy.header.logoLabelAway,
      ]);
    });

    test("header and bottom bar are there, and their section links lead to /#id", () => {
      const nav = (label: string) =>
        byTag(page, "nav").find((el) => el.attrs["aria-label"] === label)!;
      const away = (item: { label: string; section: SectionId }) => [
        item.label,
        sectionHref(item.section, { onHome: false }),
      ];
      expect(links(nav(copy.header.navLabel))).toStrictEqual(
        copy.header.nav.map(away),
      );
      const { call, prices, hours } = copy.bottomBar;
      expect(links(nav(copy.bottomBar.label))).toStrictEqual([
        [call.text + call.hiddenSuffix, telHref()],
        away(prices),
        away(hours),
      ]);
    });
  });

  describe("T5.2: metadata (N4; brief §5.8, §5.9; Tech §3)", () => {
    let notFoundDoc: El;
    /** The origin this export was built with (NEXT_PUBLIC_SITE_URL). */
    let origin: string;

    beforeAll(() => {
      notFoundDoc = parseDocument(readFileSync(NOT_FOUND, "utf8"));
      origin = new URL(linkHrefs(doc, "canonical")[0]).origin;
    });

    test("the canonical link and og:url are the home page's, and only there", () => {
      expect(linkHrefs(doc, "canonical")).toStrictEqual([`${origin}/`]);
      expect(metas(doc, "og:url")).toStrictEqual([`${origin}/`]);
      expect(linkHrefs(notFoundDoc, "canonical")).toStrictEqual([]);
      expect(metas(notFoundDoc, "og:url")).toStrictEqual([]);
    });

    test("title, description and share cards of both pages come from content", () => {
      const { title, title404, description, ogAlt } = copy.meta;
      for (const [root, name] of [
        [doc, title],
        [notFoundDoc, title404],
      ] as const) {
        expect(byTag(root, "title").map(textOf)).toStrictEqual([name]);
        const image = `${origin}/og.jpg`;
        for (const [key, value] of Object.entries({
          description,
          "og:title": name,
          "og:description": description,
          "og:site_name": studio.name,
          "og:locale": "en_IE",
          "og:type": "website",
          "og:image": image,
          "og:image:width": "1200",
          "og:image:height": "630",
          "og:image:alt": ogAlt,
          "twitter:card": "summary_large_image",
          "twitter:title": name,
          "twitter:description": description,
          "twitter:image": image,
          "twitter:image:alt": ogAlt,
        })) {
          expect(metas(root, key), `${name}: ${key}`).toStrictEqual([value]);
        }
      }
    });

    test("og.jpg is a 1200 × 630 JPEG under 300 KB", async () => {
      const file = join(OUT, "og.jpg");
      expect(await sharp(file).metadata()).toMatchObject({
        format: "jpeg",
        width: 1200,
        height: 630,
      });
      expect(statSync(file).size).toBeLessThan(300_000);
    });

    test("one NailSalon JSON-LD, on the home page only: equal to content, no postal code, geo point or rating", () => {
      const ofType = (root: El) =>
        jsonLd(root).filter(({ data }) => data["@type"] === "NailSalon");
      expect(jsonLd(notFoundDoc)).toStrictEqual([]);
      const found = ofType(doc);
      expect(found).toHaveLength(1);
      const [{ raw, data }] = found;
      expect(raw).not.toContain("<");
      expect(data).toStrictEqual({
        ...nailSalonSchema(),
        url: `${origin}/`,
        image: `${origin}/og.jpg`,
      });
      // At any depth, whatever lib/schema.ts says.
      expect(raw).not.toMatch(/"(?:postalCode|geo|aggregateRating|review)"/i);
    });

    test("J18: robots.txt lets crawlers in, so they can read noindex and the share card, and names no sitemap; the sitemap lists the home page only", () => {
      const lines = readFileSync(join(OUT, "robots.txt"), "utf8")
        .split("\n")
        .filter(Boolean);
      expect(lines).toStrictEqual(["User-Agent: *", "Allow: /"]);
      const sitemap = readFileSync(join(OUT, "sitemap.xml"), "utf8");
      expect(
        [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]),
      ).toStrictEqual([`${origin}/`]);
    });

    test("the favicon is the logo mark, with an .ico fallback, and both files ship", () => {
      const paths = linkHrefs(doc, "icon").map((href) => href.split("?")[0]);
      expect(paths).toStrictEqual(["/favicon.ico", "/brand/logo-mark.svg"]);
      for (const path of paths) expect(existsSync(join(OUT, path))).toBe(true);
    });
  });

  describe("copy hygiene of the rendered text (AGENTS hard rule 7, DoD)", () => {
    test("no em dash in the rendered text or in any attribute", () => {
      expect(textOf(doc)).not.toContain("\u2014");
      const withDash = all.filter((el) =>
        Object.values(el.attrs).some((v) => v.includes("\u2014")),
      );
      expect(withDash.map((el) => el.tag)).toStrictEqual([]);
    });

    test("no AGENTS banned phrase in the rendered text", () => {
      const agents = readFileSync(join(REPO, "AGENTS.md"), "utf8");
      const line = agents.split("\n").find((l) => l.includes("Banned: "))!;
      const banned = [...line.split("Banned: ")[1].matchAll(/"([^"]+)"/g)].map(
        (m) => m[1].toLowerCase(),
      );
      expect(banned.length).toBeGreaterThan(0);
      const text = textOf(doc).toLowerCase();
      expect(banned.filter((phrase) => text.includes(phrase))).toStrictEqual(
        [],
      );
    });
  });
});
