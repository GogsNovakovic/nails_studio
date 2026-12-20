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
 * no video or button yet, DOM order h1, lead, CTA row), the fonts (the
 * italic Bodoni shares the roman's family and is not preloaded, V2), that
 * every class in the HTML has CSS behind it (Tailwind source scan) and the
 * copy hygiene of the rendered text.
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

import { beforeAll, describe, expect, test } from "vitest";

import { copy, sections } from "@/content/copy";
import { priceCategories, type CategoryId } from "@/content/prices";
import { studio } from "@/content/studio";
import { fill, withDerivedIds } from "@/lib/fill";
import { portfolioHref, sectionHref, telHref } from "@/lib/links";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const INDEX = join(REPO, "out", "index.html");
const REQUIRED = process.env.BUILT_HTML === "required";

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

    test("every img has width, height and a non-empty alt", () => {
      for (const img of byTag(body, "img")) {
        expect(img.attrs.width).toMatch(/^\d+$/);
        expect(img.attrs.height).toMatch(/^\d+$/);
        expect((img.attrs.alt ?? "").trim()).not.toBe("");
      }
    });
  });

  describe("T2.1 hero (F2.2, F12.4; brief §4.2; Tech §7; PRD §10, 19 Dec, H1 to H8)", () => {
    // Poster sources and their media queries are spec values (Tech §7, H2),
    // not copy; the text and labels come from content/ and lib/.
    const MOBILE_POSTER = "/video/hero-mobile-poster.jpg";
    const DESKTOP_POSTER = "/video/hero-desktop-poster.jpg";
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

    test("one <picture>: mobile <source>, then the desktop <img> (Tech §7, H2)", () => {
      const pictures = byTag(hero, "picture");
      expect(pictures).toHaveLength(1);
      const kids = kidEls(pictures[0]);
      expect(kids.map((el) => el.tag)).toStrictEqual(["source", "img"]);
      const [source, img] = kids;
      expect(source.attrs).toMatchObject({
        media: MOBILE_MEDIA,
        srcset: MOBILE_POSTER,
        width: "720",
        height: "1280",
      });
      expect(img.attrs).toMatchObject({
        src: DESKTOP_POSTER,
        alt: copy.hero.posterAlt,
        width: "1920",
        height: "1080",
        loading: "eager",
        fetchpriority: "high",
      });
      expect("srcset" in img.attrs).toBe(false);
      expect(byTag(hero, "img")).toStrictEqual([img]);
      for (const src of [MOBILE_POSTER, DESKTOP_POSTER]) {
        expect(existsSync(join(REPO, "public", src))).toBe(true);
        expect(existsSync(join(REPO, "out", src))).toBe(true);
      }
    });

    test("two poster preloads in head, imagesrcset, high priority, media of the <source> (R4, H2)", () => {
      const head = byTag(doc, "head")[0];
      const preloads = posterPreloads();
      expect(preloads).toHaveLength(2);
      for (const link of preloads) {
        expect(inside(link, head)).toBe(true);
        expect(link.attrs.as).toBe("image");
        expect(link.attrs.fetchpriority).toBe("high");
        // An href-only high-priority preload becomes an HTTP Link header,
        // which a static export never serves (PRD §10, 19 Dec).
        expect("href" in link.attrs).toBe(false);
        expect((link.attrs.media ?? "").trim()).not.toBe("");
      }
      const source = byTag(hero, "source")[0];
      const img = byTag(hero, "img")[0];
      const mobile = preloads.filter(
        (l) => l.attrs.imagesrcset === source.attrs.srcset,
      );
      const desktop = preloads.filter(
        (l) => l.attrs.imagesrcset === img.attrs.src,
      );
      expect(mobile).toHaveLength(1);
      expect(desktop).toHaveLength(1);
      expect(mobile[0].attrs.media).toBe(source.attrs.media);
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

    test("no <video>, <button>, iframe or id=top in the hero (video is T4.2)", () => {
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
      const h2s = byTag(body, "h2");
      // Every h2 so far is a section title; today Services' is the only one.
      expect(h2s.map((h) => h.attrs.id)).toStrictEqual(["services-title"]);
      const headings = elements(main).filter((el) => /^h[1-6]$/.test(el.tag));
      expect(headings.map((h) => h.tag)).toStrictEqual(["h1", "h2"]);
      const ems = byTag(h2s[0], "em");
      expect(ems).toHaveLength(1);
      expect(textOf(ems[0])).toBe(copy.services.heading.italic);
      expect(
        elements(services)
          .filter((el) => /^h[1-6]$/.test(el.tag))
          .map((el) => el.tag),
      ).toStrictEqual(["h2"]);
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
    test("every class in the HTML has a rule in the linked stylesheets", () => {
      // A class Tailwind did not extract (for example one written right
      // before a template `${…}`) ships in the HTML with no CSS behind it.
      const sheets = all
        .filter((el) => el.tag === "link" && el.attrs.rel === "stylesheet")
        .map((el) => el.attrs.href);
      expect(sheets.length).toBeGreaterThan(0);
      const css = sheets
        .map((href) => readFileSync(join(REPO, "out", href), "utf8"))
        .join("\n");
      const classes = new Set(
        elements(body).flatMap((el) =>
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
