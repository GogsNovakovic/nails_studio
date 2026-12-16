/**
 * Icon set checks (T3.3), ported from QA's T3.3 scripts (handoff §9 item 4).
 * Sources: AGENTS.md "SVG icons", Tech §5, DS §7.9 and §8.1, PRD §10 (14 to 16 Dec).
 *
 * Every icon is rendered with `react-dom/server` and read with a small tag
 * parser, no DOM. Bounding boxes (geometry inside the 4 to 44 live area) need a
 * browser and stay a manual / Playwright check.
 */

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { describe, expect, test } from "vitest";

import { shapes } from "@/content/shades";
import { Hand } from "@/components/icons/Hand";
import type { IconProps } from "@/components/icons/Icon";
import {
  NAIL_CUTICLE,
  NAIL_FILL_STYLE,
  NAIL_SHAPES,
} from "@/components/icons/nail-shapes";
import { PolishBottle } from "@/components/icons/PolishBottle";
import { ICONS, type IconEntry } from "@/components/icons/registry";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ICON_DIR = join(REPO, "components", "icons");

/* ------------------------------------------------------------------------ */
/* Rendering and a small tag parser                                          */
/* ------------------------------------------------------------------------ */

type El = {
  tag: string;
  attrs: Record<string, string>;
  kids: El[];
  text?: string;
};

function render<P extends object>(Component: ComponentType<P>, props?: P) {
  return renderToStaticMarkup(createElement(Component, props));
}

/** Stack parser for React's static markup: elements, attributes, text. Throws on bad nesting. */
function parse(html: string): El[] {
  const root: El = { tag: "#root", attrs: {}, kids: [] };
  const stack: El[] = [root];
  const re = /<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>|([^<]+)/g;
  for (const m of html.matchAll(re)) {
    const top = stack[stack.length - 1];
    if (m[5] !== undefined) {
      top.kids.push({ tag: "#text", attrs: {}, kids: [], text: m[5] });
      continue;
    }
    if (m[1] === "/") {
      const closed = stack.pop()!;
      if (closed.tag !== m[2]) {
        throw new Error(`</${m[2]}> closes <${closed.tag}>`);
      }
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const a of m[3].matchAll(/([a-zA-Z_:][\w:.-]*)(?:="([^"]*)")?/g)) {
      attrs[a[1]] = a[2] ?? "";
    }
    const el: El = { tag: m[2], attrs, kids: [] };
    top.kids.push(el);
    if (m[4] !== "/") stack.push(el);
  }
  if (stack.length !== 1) throw new Error("unclosed element");
  return root.kids;
}

function walk(el: El, visit: (el: El, depth: number) => void, depth = 0) {
  visit(el, depth);
  for (const kid of el.kids) walk(kid, visit, depth + 1);
}

function svgOf(html: string): El {
  const top = parse(html);
  expect(top).toHaveLength(1);
  expect(top[0].tag).toBe("svg");
  return top[0];
}

function all(svg: El): { el: El; depth: number }[] {
  const out: { el: El; depth: number }[] = [];
  walk(svg, (el, depth) => out.push({ el, depth }));
  return out;
}

const pathsOf = (svg: El) =>
  all(svg)
    .map(({ el }) => el)
    .filter((el) => el.tag === "path");
const groupsOf = (svg: El) =>
  all(svg)
    .map(({ el }) => el)
    .filter((el) => el.tag === "g");

/* ------------------------------------------------------------------------ */
/* Spec values                                                               */
/* ------------------------------------------------------------------------ */

const agents = readFileSync(join(REPO, "AGENTS.md"), "utf8");

/** The icon set named in AGENTS.md "SVG icons" (the "Set:" line, T3.3 only). */
function agentsSet(): string[] {
  const line = agents.split("\n").find((l) => l.startsWith("- Set: "));
  if (line === undefined) throw new Error('AGENTS.md has no "- Set: " line');
  const body = line
    .slice("- Set: ".length)
    .split(". T3.3b adds")[0]
    .replace(/\([^)]*\)/g, "")
    .replace("plus the three nail outlines", "");
  return body
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const ROOT_ATTRS = {
  viewBox: "0 0 48 48",
  width: "24",
  height: "24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": "2.5",
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  "aria-hidden": "true",
  style:
    "width:calc(var(--icon, 24) * 1px);height:calc(var(--icon, 24) * 1px);stroke-width:calc(60px / var(--icon, 24))",
} as const;

const NAIL_STYLE = "fill:var(--nail-fill, none)";
const NAIL_ICONS = ["almond", "coffin", "square"];
const PIVOT =
  /^transform-box:view-box;transform-origin:(-?[\d.]+)px (-?[\d.]+)px$/;

/** One rendered pose of an icon: every registry entry, plus PolishBottle tipped. */
type Pose = {
  id: string;
  entry: IconEntry;
  html: string;
  tipped: boolean;
  renderWith: (extra: IconProps) => string;
};

const poses: Pose[] = [
  ...ICONS.map((entry) => ({
    id: entry.label,
    entry,
    html: render(entry.Component),
    tipped: false,
    renderWith: (extra: IconProps) => render(entry.Component, extra),
  })),
  {
    id: "PolishBottle tipped",
    entry: ICONS.find((e) => e.name === "polish-bottle")!,
    html: render(PolishBottle, { tipped: true }),
    tipped: true,
    renderWith: (extra: IconProps) =>
      render(PolishBottle, { tipped: true, ...extra }),
  },
];

/* ------------------------------------------------------------------------ */
/* Path geometry                                                             */
/* ------------------------------------------------------------------------ */

/** Command letters of a path `d`. */
const commands = (d: string) => d.match(/[a-zA-Z]/g) ?? [];

/** Anchor and control points in order, for M, L, H, V, C, Q and Z (absolute only). */
function points(d: string): [number, number][] {
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  const out: [number, number][] = [];
  let cmd = "";
  let cur: [number, number] = [0, 0];
  let i = 0;
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
    switch (cmd) {
      case "M":
      case "L":
        cur = [num(), num()];
        out.push(cur);
        break;
      case "H":
        cur = [num(), cur[1]];
        out.push(cur);
        break;
      case "V":
        cur = [cur[0], num()];
        out.push(cur);
        break;
      case "C":
        for (let k = 0; k < 3; k += 1) {
          cur = [num(), num()];
          out.push(cur);
        }
        break;
      case "Q":
        for (let k = 0; k < 2; k += 1) {
          cur = [num(), num()];
          out.push(cur);
        }
        break;
      case "Z":
        break;
      default:
        throw new Error(`points(): command ${cmd} not supported in ${d}`);
    }
  }
  return out;
}

/**
 * Least-squares similarity fit B ≈ s·R·A + t (reflection allowed), as complex
 * numbers. Returns the largest point residual in viewBox units.
 */
function similarityResidual(
  A: [number, number][],
  B: [number, number][],
): number {
  const n = A.length;
  let best = Number.POSITIVE_INFINITY;
  for (const reflect of [false, true]) {
    const a = A.map(([x, y]) => [x, reflect ? -y : y] as const);
    const ma = a.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]);
    const mb = B.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]);
    let re = 0;
    let im = 0;
    let den = 0;
    for (let k = 0; k < n; k += 1) {
      const x = [a[k][0] - ma[0], a[k][1] - ma[1]];
      const y = [B[k][0] - mb[0], B[k][1] - mb[1]];
      re += y[0] * x[0] + y[1] * x[1];
      im += y[1] * x[0] - y[0] * x[1];
      den += x[0] * x[0] + x[1] * x[1];
    }
    const c = [re / den, im / den];
    let worst = 0;
    for (let k = 0; k < n; k += 1) {
      const x = [a[k][0] - ma[0], a[k][1] - ma[1]];
      const z = [
        c[0] * x[0] - c[1] * x[1] + mb[0],
        c[1] * x[0] + c[0] * x[1] + mb[1],
      ];
      worst = Math.max(worst, Math.hypot(z[0] - B[k][0], z[1] - B[k][1]));
    }
    best = Math.min(best, worst);
  }
  return best;
}

/** Best fit of a closed outline `U` (points without the repeated start) to `P`, over every start point and direction. */
function bestOutlineFit(U: [number, number][], P: [number, number][]) {
  let best = Number.POSITIVE_INFINITY;
  for (let shift = 0; shift < U.length; shift += 1) {
    for (const dir of [1, -1]) {
      const A: [number, number][] = [];
      for (let k = 0; k <= U.length; k += 1) {
        A.push(U[(((shift + dir * k) % U.length) + U.length) % U.length]);
      }
      if (A.length === P.length)
        best = Math.min(best, similarityResidual(A, P));
    }
  }
  return best;
}

/* ------------------------------------------------------------------------ */
/* Source hygiene                                                            */
/* ------------------------------------------------------------------------ */

const iconFiles = readdirSync(ICON_DIR).sort();
const sources: Record<string, string> = Object.fromEntries(
  iconFiles
    .filter((f) => /\.tsx?$/.test(f))
    .map((f) => [f, readFileSync(join(ICON_DIR, f), "utf8")]),
);

/** The source with every comment blanked out (TypeScript's scanner finds them). */
function withoutComments(file: string, text: string): string {
  const sf = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const ranges = new Map<number, number>();
  const collect = (pos: number) => {
    for (const r of ts.getLeadingCommentRanges(text, pos) ?? []) {
      ranges.set(r.pos, r.end);
    }
    for (const r of ts.getTrailingCommentRanges(text, pos) ?? []) {
      ranges.set(r.pos, r.end);
    }
  };
  const visit = (node: ts.Node) => {
    collect(node.pos);
    collect(node.end);
    for (const child of node.getChildren(sf)) visit(child);
  };
  visit(sf);
  let out = text;
  for (const [start, end] of ranges) {
    out =
      out.slice(0, start) +
      out.slice(start, end).replace(/[^\n]/g, " ") +
      out.slice(end);
  }
  return out;
}

const HYGIENE: [RegExp, string][] = [
  [/#[0-9a-f]{3,8}\b/i, "hex colour"],
  [/\b(rgba?|hsla?|oklch|oklab|lab|lch)\(/i, "colour function"],
  [/["']use client["']/, '"use client"'],
  [/\buse[A-Z]\w*\(/, "hook call"],
  [/vector-?effect|vectorEffect/i, "vector-effect"],
  [/className="/, "hard-coded className"],
  [/\btransform\s*[:=]/, "transform"],
  [/transition|animation|@keyframes/i, "motion code"],
  [/\bsize-\d/, "size-* class"],
];

/* ------------------------------------------------------------------------ */
/* Tests                                                                     */
/* ------------------------------------------------------------------------ */

describe("the set (AGENTS 'SVG icons', Tech §2)", () => {
  test("AGENTS.md names 16 icons", () => {
    expect(agentsSet()).toHaveLength(16);
  });

  test("registry labels equal the AGENTS set, in order, with unique names", () => {
    expect(ICONS.map((e) => e.label)).toStrictEqual(agentsSet());
    expect(new Set(ICONS.map((e) => e.name)).size).toBe(ICONS.length);
  });

  test("one file per icon exporting the component by name; no barrel; no extra files", () => {
    for (const entry of ICONS) {
      expect(iconFiles).toContain(`${entry.label}.tsx`);
      expect(sources[`${entry.label}.tsx`]).toMatch(
        new RegExp(`export function ${entry.label}\\(`),
      );
    }
    expect(iconFiles.filter((f) => /^index\./.test(f))).toStrictEqual([]);
    const known = new Set([
      ...ICONS.map((e) => `${e.label}.tsx`),
      "Icon.tsx",
      "nail-shapes.ts",
      "registry.ts",
    ]);
    expect(iconFiles.filter((f) => !known.has(f))).toStrictEqual([]);
  });
});

describe.each(poses)("$id", (pose) => {
  const svg = svgOf(pose.html);
  const paths = pathsOf(svg);
  const groups = groupsOf(svg);
  const isNail = NAIL_ICONS.includes(pose.entry.name);

  test("root attributes are exact (viewBox, fill, stroke, caps, joins, aria, --icon sizing)", () => {
    for (const [key, value] of Object.entries(ROOT_ATTRS)) {
      expect(svg.attrs[key], key).toBe(value);
    }
  });

  test("no vector-effect, no event handlers, no interactive or a11y attributes, no literal colours", () => {
    for (const { el } of all(svg)) {
      for (const [key, value] of Object.entries(el.attrs)) {
        expect(`${key}=${value}`).not.toMatch(/vector-effect/i);
        expect(key).not.toMatch(/^on/i);
        expect([
          "tabindex",
          "focusable",
          "role",
          "href",
          "xlink:href",
          "transform",
        ]).not.toContain(key.toLowerCase());
        expect(value).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
      }
    }
  });

  test("only svg, g and path elements, no text", () => {
    const tags = new Set(all(svg).map(({ el }) => el.tag));
    tags.delete("svg");
    tags.delete("g");
    tags.delete("path");
    expect([...tags]).toStrictEqual([]);
  });

  test('every path has pathLength="1" and no stroke or fill override (nail fill hook only)', () => {
    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) {
      expect(path.attrs.pathLength).toBe("1");
      const extra = Object.keys(path.attrs).filter(
        (k) => !["d", "pathLength", "style"].includes(k),
      );
      expect(extra).toStrictEqual([]);
      if (path.attrs.style !== undefined) {
        expect(isNail).toBe(true);
        expect(path.attrs.style).toBe(NAIL_STYLE);
      }
    }
  });

  test("path count equals the registry maxPaths", () => {
    expect(paths).toHaveLength(pose.entry.maxPaths);
  });

  test("one subpath per path: a leading M, exactly one M, Z only as the last command", () => {
    for (const path of paths) {
      const cmds = commands(path.attrs.d);
      expect(cmds[0], path.attrs.d).toBe("M");
      expect(
        cmds.filter((c) => /m/i.test(c)),
        path.attrs.d,
      ).toHaveLength(1);
      const z = cmds.findIndex((c) => /z/i.test(c));
      expect(z === -1 || z === cmds.length - 1, path.attrs.d).toBe(true);
    }
  });

  test("data-part groups: names in registry order, pivot inside the viewBox, flat, nothing else", () => {
    expect(groups.map((g) => g.attrs["data-part"])).toStrictEqual([
      ...pose.entry.parts,
    ]);
    for (const { el, depth } of all(svg)) {
      if (el.tag !== "g") continue;
      expect(depth, "groups are direct children of svg").toBe(1);
      const m = PIVOT.exec(el.attrs.style ?? "");
      expect(m, el.attrs.style).not.toBeNull();
      const [x, y] = [Number(m![1]), Number(m![2])];
      expect(x >= 0 && x <= 48 && y >= 0 && y <= 48).toBe(true);
      const extra = Object.keys(el.attrs).filter(
        (k) => !["data-part", "style", "opacity"].includes(k),
      );
      expect(extra).toStrictEqual([]);
    }
  });

  test("drawn at rest: no transform, no dash; only the upright drip is hidden", () => {
    const motion = pose.html.replace(/transform-box|transform-origin/g, "");
    expect(motion).not.toMatch(
      /transform|dasharray|dashoffset|transition|animation/,
    );
    const hidden = groups
      .filter((g) => g.attrs.opacity !== undefined)
      .map((g) => `${g.attrs["data-part"]}=${g.attrs.opacity}`);
    const allowed =
      pose.entry.name === "polish-bottle" && !pose.tipped ? ["drip=0"] : [];
    expect(hidden).toStrictEqual(allowed);
  });

  test("hooks: data-icon, data-animated on by default and off with animated={false}, className passes through", () => {
    expect(svg.attrs["data-icon"]).toBe(pose.entry.name);
    expect(svg.attrs["data-animated"]).toBe("");
    expect(
      svgOf(pose.renderWith({ animated: true })).attrs["data-animated"],
    ).toBe("");
    const off = pose.renderWith({ animated: false });
    expect(svgOf(off).attrs).not.toHaveProperty("data-animated");
    // animated={false} changes nothing but the flag.
    expect(pose.html.replace(' data-animated=""', "")).toBe(off);
    const withClass = svgOf(pose.renderWith({ className: "qa [--icon:32]" }));
    expect(withClass.attrs.class).toBe("qa [--icon:32]");
    expect(svg.attrs).not.toHaveProperty("class");
  });

  test("decorative: aria-hidden, no title or desc", () => {
    expect(svg.attrs["aria-hidden"]).toBe("true");
    expect(pose.html).not.toMatch(/<title|<desc/);
  });
});

describe("PolishBottle tipped (404, PRD §10 14 Dec point 4)", () => {
  const upright = render(PolishBottle, {});
  const tipped = render(PolishBottle, { tipped: true });

  test('only the tipped pose carries data-variant="tipped"', () => {
    expect(svgOf(tipped).attrs["data-variant"]).toBe("tipped");
    expect(svgOf(upright).attrs).not.toHaveProperty("data-variant");
  });

  test("the tipped drip is shown at rest, and the pose differs from upright", () => {
    expect(tipped).not.toMatch(/opacity/);
    expect(tipped).not.toBe(upright);
  });

  test("registry maxPaths is the larger of the two poses", () => {
    const entry = ICONS.find((e) => e.name === "polish-bottle")!;
    expect(
      Math.max(pathsOf(svgOf(upright)).length, pathsOf(svgOf(tipped)).length),
    ).toBe(entry.maxPaths);
  });
});

describe("nail outlines (DS §7.9, PRD §10 14 and 16 Dec)", () => {
  test("NAIL_SHAPES keys equal the content shape ids, in order", () => {
    expect(Object.keys(NAIL_SHAPES)).toStrictEqual(shapes.map((s) => s.id));
  });

  test("NAIL_FILL_STYLE renders as the fill hook", () => {
    expect(NAIL_FILL_STYLE).toStrictEqual({ fill: "var(--nail-fill, none)" });
  });

  test.each(shapes.map((s) => s.id))(
    "%s: the icon draws NAIL_SHAPES[id], tip first, one closed subpath, shared cuticle",
    (id) => {
      const entry = ICONS.find((e) => e.name === id)!;
      const svg = svgOf(render(entry.Component));
      const [path] = pathsOf(svg);
      const d = path.attrs.d;
      expect(d).toBe(NAIL_SHAPES[id]);
      expect(d).toContain(NAIL_CUTICLE);
      expect(path.attrs.style).toBe(NAIL_STYLE);
      expect(commands(d).filter((c) => /m/i.test(c))).toHaveLength(1);
      expect(d.endsWith("Z")).toBe(true);
      const pts = points(d);
      expect(pts[0][0]).toBe(24);
      expect(pts[0][1]).toBe(Math.min(...pts.map((p) => p[1])));
      expect(sources[`${entry.label}.tsx`]).toMatch(
        /import \{[^}]*NAIL_SHAPES[^}]*\} from "\.\/nail-shapes"/,
      );
    },
  );

  test("nail-shapes.ts takes its ids from ShapeId in content (type-only import)", () => {
    expect(sources["nail-shapes.ts"]).toMatch(
      /import type \{ ShapeId \} from "@\/content\/shades";/,
    );
    expect(sources["nail-shapes.ts"]).toMatch(
      /\} as const satisfies Record<ShapeId, string>;/,
    );
  });
});

describe("Hand nails are scaled, rotated copies of NAIL_SHAPES.almond", () => {
  const svg = svgOf(render(Hand, {}));
  const fingers = groupsOf(svg).find(
    (g) => g.attrs["data-part"] === "fingers",
  )!;
  const nailFingers = fingers.kids
    .filter((k) => k.tag === "path")
    .filter((p) => points(p.attrs.d).length > 10);
  const almond = points(NAIL_SHAPES.almond);
  const outline = almond.slice(0, -1);

  test("three fingers carry a nail", () => {
    expect(almond[0]).toStrictEqual(almond[almond.length - 1]);
    expect(nailFingers).toHaveLength(3);
  });

  test.each([0, 1, 2])(
    "finger %i: the nail (after the finger edge) fits almond with residual < 0.01",
    (i) => {
      // Finger path: M (finger root) L (nail side wall) … nail … back to the side wall.
      const nail = points(nailFingers[i].attrs.d).slice(1);
      expect(nail).toHaveLength(almond.length);
      expect(bestOutlineFit(outline, nail)).toBeLessThan(0.01);
    },
  );
});

describe("source hygiene (Tech §5, AGENTS 'SVG icons')", () => {
  test.each(Object.keys(sources))("%s", (file) => {
    const code = withoutComments(file, sources[file]);
    const hits = HYGIENE.filter(([re]) => re.test(code)).map(([, n]) => n);
    expect(hits).toStrictEqual([]);
    // Not even in comments: an arbitrary --icon class with a unit breaks the size.
    expect(sources[file]).not.toContain("[--icon");
  });
});
