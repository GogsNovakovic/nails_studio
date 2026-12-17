/**
 * Built-HTML checks for the layout (T1.5 QA; PRD §10, 17 Dec, D24).
 *
 * Reads `out/index.html` after `pnpm build` and checks what only the static
 * export shows: every `tel:` href (F2.1), the fictional-brand note in the
 * footer (PRD §6 item 12, AGENTS hard rule 6), `noindex` (D8),
 * `viewport-fit=cover` (D16), the skip link and `main` (D7), the landmarks and
 * their names, the bar last in the tab order (D14), the logos (D11), the
 * portfolio link rule (D10), that every class in the HTML has CSS behind it
 * (Tailwind source scan) and the copy hygiene of the rendered text.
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

import { copy } from "@/content/copy";
import { studio } from "@/content/studio";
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
