/**
 * Content checks (T1.3 QA), ported to Vitest (handoff §9 item 4; PRD §10 16 Dec D2, D3, D7).
 *
 * Content is compared with the spec documents themselves (PRD §2 and §2.1,
 * DS §3.2, brief §2 and §5), parsed at test time, so an edit on either side
 * that is not mirrored on the other turns CI red. The checks read the file
 * system only, never git.
 *
 * Manual for now (handoff §9 item 4): US spellings and AI-filler words.
 */

import { readdirSync, readFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";
import { afterEach, describe, expect, test, vi } from "vitest";

import {
  measurements,
  caseStudy,
  type CaseStudyToken,
} from "@/content/case-study";
import { copy, em, sections, type SectionId } from "@/content/copy";
import { faqs, type FaqId } from "@/content/faq";
import {
  offerCopy,
  offers,
  type BundleCategory,
  type OfferId,
} from "@/content/offers";
import {
  priceCategories,
  priceItems,
  type CategoryId,
  type Duration,
  type Price,
  type PriceItem,
  type PriceItemId,
} from "@/content/prices";
import {
  defaultLook,
  defaultTone,
  finishes,
  finishMaterials,
  frenchBase,
  handFinishes,
  nailLight,
  shadeNumber,
  shades,
  shapes,
  tones,
  type FinishId,
  type Look,
  type ShadeId,
  type ShapeId,
} from "@/content/shades";
import { studio, type ClockTime, type HoursGroup } from "@/content/studio";
import { testimonials } from "@/content/testimonials";
import { getDiscount } from "@/lib/bundle";
import { fill, withDerivedIds } from "@/lib/fill";
import { visitStatus } from "@/lib/hours";
import { lookLabels } from "@/lib/look";
import { formatPrice } from "@/lib/price";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const doc = (name: string) => readFileSync(join(REPO, name), "utf8");

const PRD = doc("docs/PRD.md");
const DS = doc("docs/design-system.md");
const BRIEF = doc("docs/design-brief.md");
const AGENTS = doc("AGENTS.md");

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

const unquote = (s: string) => s.replace(/`/g, "");

/** Every string leaf of a value, with its path. */
function leaves(value: unknown, path: string, out: [string, string][] = []) {
  if (typeof value === "string") out.push([path, value]);
  else if (value instanceof Map) {
    for (const [k, v] of value) leaves(v, `${path}.${String(k)}`, out);
  } else if (value !== null && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) leaves(v, `${path}.${k}`, out);
  }
  return out;
}

/** All content exported as data (functions skipped), keyed like the source. */
const contentRoots = {
  copy,
  sections,
  studio,
  priceCategories,
  offers,
  offerCopy,
  shades,
  shapes,
  finishes,
  defaultLook,
  shadeNumber,
  frenchBase,
  finishMaterials,
  handFinishes,
  faqs,
  testimonials,
  caseStudy,
  measurements,
} as const;

const contentLeaves: [string, string][] = Object.entries(contentRoots).flatMap(
  ([name, value]) => leaves(value, name),
);

/* ------------------------------------------------------------------------ */
/* PRD §2.1 price list and §2 brand data                                     */
/* ------------------------------------------------------------------------ */

describe("PRD §2.1 price list (F3.1, F3.4)", () => {
  const s21 = between(PRD, "### 2.1 Price list", "## 3. Goals");
  const tables = [
    ...s21.matchAll(
      /\*\*([^*]+)\*\*[^\n]*\n\n\| Service \| Price \| Time \|\n\|[-|]+\|\n((?:\|.*\|\n)+)/g,
    ),
  ].map((m) => ({
    title: m[1],
    rows: m[2]
      .trim()
      .split("\n")
      .map((line) => cells(line)!),
  }));
  const tabFor: Record<string, string> = {
    Hands: "Nails",
    Feet: "Feet",
    "Eyelash Extensions": "Lashes",
    "Waxing & Tinting": "Waxing",
  };

  test("PRD has 4 tables, mapped to the tabs Nails, Feet, Lashes, Waxing in order", () => {
    expect(tables.map((t) => t.title)).toStrictEqual([
      "Hands",
      "Feet",
      "Eyelash Extensions",
      "Waxing & Tinting",
    ]);
    expect(priceCategories.map((c) => c.label)).toStrictEqual(
      tables.map((t) => tabFor[t.title]),
    );
  });

  test("every row equals the PRD field by field: name, formatted price, time, in order", () => {
    const prd = tables.map((t) => t.rows.map((r) => r.join(" | ")));
    const content = priceCategories.map((c) =>
      c.items.map((i) => `${i.name} | ${formatPrice(i.price)} | ${i.time}`),
    );
    expect(content).toStrictEqual(prd);
    expect(content.flat()).toHaveLength(38);
  });

  test("ids are unique, carry their category prefix, and priceItems holds every item", () => {
    const ids = priceCategories.flatMap((c) => c.items.map((i) => i.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of priceCategories) {
      for (const i of c.items) {
        expect(i.id).toMatch(new RegExp(`^${c.id}\\.[a-z0-9]+(-[a-z0-9]+)*$`));
      }
    }
    expect([...priceItems.keys()]).toStrictEqual(ids);
  });

  test("prices are numbers; the one range is Nail Art { min: 1, max: 5, unit: 'per finger' }; no € in data (DS §7.7)", () => {
    expect(JSON.stringify(priceCategories)).not.toContain("€");
    const ranges = [...priceItems.values()].filter(
      (i) => typeof i.price !== "number",
    );
    expect(ranges.map((i) => [i.id, i.price])).toStrictEqual([
      ["nails.nail-art", { min: 1, max: 5, unit: "per finger" }],
    ]);
  });

  test("the Hands note is the Nails note, and only Nails has one", () => {
    const note = /\*\*Hands\*\* \(([^)]+)\)/.exec(s21)![1];
    const nails = priceCategories[0];
    expect("note" in nails && nails.note).toBe(
      note.charAt(0).toUpperCase() + note.slice(1) + ".",
    );
    expect(priceCategories.slice(1).some((c) => "note" in c)).toBe(false);
  });

  test("bundle offers equal the PRD line (F4.1, F4.2)", () => {
    const line = /\*\*Bundle offers\*\*: (.*)/.exec(s21)![1];
    const prd = [...line.matchAll(/(\d+)% off ([A-Za-z +]+?)(?: ·|\.$)/g)]
      .map((m) => `${m[2].toLowerCase().split(" + ").sort().join("+")}=${m[1]}`)
      .sort();
    const content = offers
      .map((o) => `${[...o.categories].sort().join("+")}=${o.value}`)
      .sort();
    expect(content).toStrictEqual(prd);
  });
});

describe("PRD §2 brand data", () => {
  const row = (field: string) =>
    new RegExp(`^\\| ${field} \\| (.*) \\|$`, "m").exec(PRD)![1];

  test("name and town", () => {
    expect(studio.name).toBe("Nails Studio");
    expect(row("Name")).toContain(`**${studio.name}**`);
    expect(row("Town")).toContain(`${studio.town}, Co. Dublin`);
  });

  test("address equals PRD §2", () => {
    expect(row("Address")).toContain(`"${studio.addressLines.join(", ")}"`);
  });

  test("phone display and E.164 equal PRD §2 and are the same number (F2.1)", () => {
    const phone = row("Phone");
    expect(phone).toContain(`**${studio.phoneDisplay}**`);
    expect(phone).toContain(`\`${studio.phoneE164}\``);
    expect(studio.phoneDisplay).toMatch(/^0\d{2} \d{3} \d{4}$/);
    expect(studio.phoneE164).toMatch(/^\+3538\d{8}$/);
    expect(studio.phoneE164.replace("+353", "0")).toBe(
      studio.phoneDisplay.replace(/ /g, ""),
    );
  });

  test("the number is inside the ComReg drama range 089 011 0000 to 0999", () => {
    const n = Number(studio.phoneDisplay.replace(/ /g, ""));
    expect(n).toBeGreaterThanOrEqual(890110000);
    expect(n).toBeLessThanOrEqual(890110999);
  });

  test("opening hours rebuilt from studio.hours equal PRD §2", () => {
    const short: Record<string, string> = {
      monday: "Mon",
      tuesday: "Tue",
      wednesday: "Wed",
      thursday: "Thu",
      friday: "Fri",
      saturday: "Sat",
      sunday: "Sun",
    };
    const text = studio.hours
      .map((g) => {
        const days =
          g.days.length > 1
            ? `${short[g.days[0]]}–${short[g.days[g.days.length - 1]]}`
            : short[g.days[0]];
        return g.closed ? `${days} closed` : `${days} ${g.open}–${g.close}`;
      })
      .join(", ");
    expect(text).toBe(row("Opening hours"));
  });

  test("every weekday appears exactly once, Monday to Sunday", () => {
    expect(studio.hours.flatMap((g) => g.days)).toStrictEqual([
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
      "sunday",
    ]);
  });

  test("no geo, Eircode or postcode anywhere in content (PRD §2, §10 14 Dec)", () => {
    const keys = contentLeaves.map(([path]) => path.toLowerCase());
    expect(
      keys.filter((k) =>
        /\.(lat|lng|lon|latitude|longitude|geo|eircode|postcode|postalcode)\b/.test(
          k,
        ),
      ),
    ).toStrictEqual([]);
    expect(
      contentLeaves.filter(([, v]) =>
        /\b[ACDEFHKNPRTVWXY]\d{2}[0-9W]? ?[0-9ACDEFHKNPRTVWXY]{4}\b/.test(v),
      ),
    ).toStrictEqual([]);
  });

  test("portfolioUrl stays TODO(link) until Goran supplies it (brief §2 item 4)", () => {
    expect(studio.portfolioUrl).toBe("TODO(link)");
  });
});

/* ------------------------------------------------------------------------ */
/* Formats                                                                   */
/* ------------------------------------------------------------------------ */

describe("formats", () => {
  test("hours: 24-hour HH:MM, open before close, time zone Europe/Dublin", () => {
    expect(studio.timeZone).toBe("Europe/Dublin");
    for (const g of studio.hours) {
      if (g.closed) continue;
      expect(g.open).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
      expect(g.close).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
      expect(g.open < g.close).toBe(true);
    }
  });

  test('times are "N min" or "+N min", lower case, no leading zero', () => {
    for (const item of priceItems.values()) {
      expect(item.time).toMatch(/^\+?[1-9]\d* min$/);
    }
  });

  test("prices are whole euros; a range has min < max", () => {
    for (const item of priceItems.values()) {
      const p = item.price;
      if (typeof p === "number") {
        expect(Number.isInteger(p) && p > 0).toBe(true);
      } else {
        expect(Number.isInteger(p.min) && Number.isInteger(p.max)).toBe(true);
        expect(p.min).toBeLessThan(p.max);
      }
    }
  });

  test("offer values are whole percentages above 0", () => {
    for (const o of offers) {
      expect(Number.isInteger(o.value) && o.value > 0 && o.value < 100).toBe(
        true,
      );
    }
  });

  test("shade numbers run 01 to 10; colours are #RRGGBB upper case", () => {
    expect(shades.map((s) => s.no)).toStrictEqual(
      Array.from({ length: 10 }, (_, i) => String(i + 1).padStart(2, "0")),
    );
    const hexes = contentLeaves.filter(([, v]) => v.startsWith("#"));
    expect(hexes.length).toBeGreaterThan(40);
    for (const [path, v] of hexes) expect(v, path).toMatch(/^#[0-9A-F]{6}$/);
  });

  test("section numbers run 01 to 09 in PRD order", () => {
    expect(sections.map((s) => s.number)).toStrictEqual(
      Array.from({ length: 9 }, (_, i) => String(i + 1).padStart(2, "0")),
    );
  });

  test("ids are kebab-case or camelCase keys, never with spaces", () => {
    for (const [path, v] of contentLeaves) {
      if (path.endsWith(".id")) expect(v, path).toMatch(/^[a-zA-Z0-9.-]+$/);
    }
  });
});

/* ------------------------------------------------------------------------ */
/* Tokens (brief §2 item 3)                                                  */
/* ------------------------------------------------------------------------ */

/** Runtime tokens from the brief §2 token table (`cs.<name>` expanded to the measurement keys). */
function briefRuntimeTokens(): string[] {
  const s2 = between(BRIEF, "## 2. How to read", "## 3. Section");
  const listed = s2
    .split("\n")
    .filter((l) => l.startsWith("|") && l.includes("runtime map"))
    .flatMap((l) =>
      [...cells(l)![0].matchAll(/`\{([a-zA-Z.<>]+)\}`/g)].map((m) => m[1]),
    );
  return listed.flatMap((t) =>
    t === "cs.<name>" ? Object.keys(measurements) : [t],
  );
}

const ROLE = /\{(price|time):(fromItem|shortestItem|longestItem)\}/;
const runtime = Object.fromEntries(
  briefRuntimeTokens().map((t) => [t, `<${t}>`]),
);

describe("tokens resolve (brief §2 item 3, P1)", () => {
  test("brief §2 lists the runtime tokens", () => {
    const listed = briefRuntimeTokens().filter((t) => !t.startsWith("cs."));
    expect(listed).toStrictEqual([
      "shade",
      "shape",
      "finish",
      "day",
      "openTime",
      "closeTime",
      "n",
      "total",
      "year",
      "value",
      "nn",
      "ratio",
      "background",
    ]);
  });

  test("braces only ever form tokens: no stray { or }", () => {
    for (const [path, v] of contentLeaves) {
      expect(v.replace(/\{[^{}]*\}/g, ""), path).not.toMatch(/[{}]/);
    }
  });

  test("every token in every content string fills with a full runtime map, leaving no braces", () => {
    let filled = 0;
    for (const [path, text] of contentLeaves) {
      if (!text.includes("{")) continue;
      const texts = ROLE.test(text)
        ? priceCategories.map((c) => withDerivedIds(text, c.id))
        : [text];
      for (const t of texts) {
        let out = "";
        expect(() => (out = fill(t, runtime)), path).not.toThrow();
        expect(out, path).not.toMatch(/[{}]/);
        filled += 1;
      }
    }
    expect(filled).toBeGreaterThan(30);
  });

  test("every runtime token in content is one brief §2 lists", () => {
    const used = new Set(
      contentLeaves.flatMap(([, v]) =>
        [...v.matchAll(/\{([^{}:]+)\}/g)].map((m) => m[1]),
      ),
    );
    used.delete("phone");
    expect([...used].filter((t) => !(t in runtime))).toStrictEqual([]);
  });

  test("cs.* tokens in the case study equal the measurements keys", () => {
    const used = new Set(
      leaves(caseStudy, "caseStudy").flatMap(([, v]) =>
        [...v.matchAll(/\{(cs\.[^{}]+)\}/g)].map((m) => m[1]),
      ),
    );
    expect([...used].sort()).toStrictEqual(Object.keys(measurements).sort());
  });

  test("each measurement has value and measuredOn both null or both set, with an ISO date (F14.2)", () => {
    for (const [key, m] of Object.entries(measurements)) {
      expect(m.value === null, key).toBe(m.measuredOn === null);
      if (m.measuredOn !== null) {
        expect(m.measuredOn, key).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });

  test("services.meta per category equals brief §5.8 'Today' (parsed from the brief)", () => {
    const row = BRIEF.split("\n").find((l) =>
      l.startsWith("| `services.meta` |"),
    )!;
    const today = /Today: (.*?)\. The "·"/.exec(row)![1];
    const content = priceCategories
      .map(
        (c) => `${c.label} ${fill(withDerivedIds(copy.services.meta, c.id))}`,
      )
      .join("; ");
    expect(content).toBe(today);
  });

  test("faq.lash-time guard: both Russian Volume sets take the same time (brief §5.5, §8)", () => {
    const answer = faqs.find((f) => f.id === "lash-time")!.answer;
    expect(answer).toContain(
      "either Russian Volume set {time:lashes.russian-10d}",
    );
    expect(priceItems.get("lashes.russian-10d")!.time).toBe(
      priceItems.get("lashes.russian-14d")!.time,
    );
  });
});

describe("brief §5.8 status rules against lib/hours (F6.1, F6.2, F6.4)", () => {
  const rules = between(BRIEF, "Status rules for `lib/hours.ts`", "**Footer**");
  const cases = [
    ...rules.matchAll(
      /(Sunday|Tuesday|Thursday|Saturday) (\d\d:\d\d) → "([^"]+)"/g,
    ),
  ].map((m) => ({ day: m[1], time: m[2], text: m[3] }));
  // Dublin dates: GMT week from Sun 3 Jan 2027, IST week from Sun 5 Jul 2026.
  const offset: Record<string, number> = {
    Sunday: 0,
    Tuesday: 2,
    Thursday: 4,
    Saturday: 6,
  };
  const at = (week: "gmt" | "ist", day: string, time: string) => {
    const [h, m] = time.split(":").map(Number);
    const base =
      week === "gmt"
        ? Date.UTC(2027, 0, 3, h, m)
        : Date.UTC(2026, 6, 5, h - 1, m);
    return new Date(base + offset[day] * 86_400_000);
  };

  test("the brief lists the six F6.4 cases plus Saturday 18:00", () => {
    expect(cases.map((c) => `${c.day} ${c.time}`)).toStrictEqual([
      "Sunday 14:00",
      "Tuesday 09:59",
      "Tuesday 10:00",
      "Tuesday 17:59",
      "Tuesday 18:00",
      "Thursday 18:30",
      "Saturday 18:00",
    ]);
  });

  test.each(["gmt", "ist"] as const)(
    "every case gives the brief's line in %s",
    (week) => {
      for (const c of cases) {
        const status = visitStatus(at(week, c.day, c.time));
        expect(
          fill(copy.visit.status[status.key], status.runtime),
          `${c.day} ${c.time}`,
        ).toBe(c.text);
      }
    },
  );
});

/* ------------------------------------------------------------------------ */
/* Shades vs DS §3.2                                                         */
/* ------------------------------------------------------------------------ */

describe("shades equal DS §3.2 (Tech §6)", () => {
  const s32 = between(DS, "### 3.2 The 10 shades", "### 3.3 Finish presets");
  const rows = s32
    .split("\n")
    .map(cells)
    .filter((c) => c !== null);

  test("the shade table: number, id, name, hex, metalness, roughness, gradientFrom", () => {
    const ds = rows
      .filter((c) => /^\d\d$/.test(c[0]))
      .map((c) => ({
        no: c[0],
        id: unquote(c[1]),
        name: c[2],
        hex: unquote(c[3]),
        metalness: Number(c[4]),
        roughness: Number(c[5]),
        gradientFrom: /gradientFrom: (#[0-9A-F]{6})/.exec(c[6] ?? "")?.[1],
      }));
    const content = shades.map((s) => ({
      no: s.no,
      id: s.id,
      name: s.name,
      hex: s.hex,
      metalness: s.metalness,
      roughness: s.roughness,
      gradientFrom: "gradientFrom" in s ? s.gradientFrom : undefined,
    }));
    expect(ds).toHaveLength(10);
    expect(content).toStrictEqual(ds);
  });

  test("the finish values: catEyeBand, chrome highlight and shadow", () => {
    const ds = rows
      .filter(
        (c) =>
          c.length === 4 && /^`[a-z-]+`$/.test(c[0]) && c[1].startsWith("`#"),
      )
      .map((c) => c.map(unquote));
    const content = shades.map((s) => [
      s.id,
      s.catEyeBand,
      s.chrome.highlight,
      s.chrome.shadow,
    ]);
    expect(ds).toHaveLength(10);
    expect(content).toStrictEqual(ds);
  });

  test("URL enums and defaults equal shades, shapes, finishes and defaultLook (F10.8)", () => {
    const enums = Object.fromEntries(
      rows
        .filter((c) => ["`shade`", "`shape`", "`finish`"].includes(c[0]))
        .map((c) => [
          unquote(c[0]),
          { values: c[1].split(" · ").map(unquote), def: unquote(c[2]) },
        ]),
    );
    expect(enums.shade.values).toStrictEqual(shades.map((s) => s.id));
    expect(enums.shape.values).toStrictEqual(shapes.map((s) => s.id));
    expect(enums.finish.values).toStrictEqual(finishes.map((s) => s.id));
    expect({
      shade: enums.shade.def,
      shape: enums.shape.def,
      finish: enums.finish.def,
    }).toStrictEqual(defaultLook);
    const decided =
      /\*\*Default look[^*]*\*\* `([a-z-]+)` · `([a-z-]+)` · `([a-z-]+)`/.exec(
        between(DS, "### 3.3 Finish presets", "### 3.4"),
      )!;
    expect([decided[1], decided[2], decided[3]]).toStrictEqual(
      Object.values(defaultLook),
    );
  });

  test("display labels for shape and finish", () => {
    const line = /Display labels for shape and finish: (.*)\./.exec(s32)![1];
    const [shapeLabels, finishLabels] = line
      .split("; ")
      .map((p) => p.split(", "));
    expect(shapes.map((s) => s.label)).toStrictEqual(shapeLabels);
    expect(finishes.map((f) => f.label)).toStrictEqual(finishLabels);
  });

  test("the six skin tones, in order, with their circles' colours and the default (DS §7.10a; F10.11, J24)", () => {
    const line = /^- Circle colours, in `content\/shades\.ts`: (.*)$/m.exec(
      between(DS, "### 7.10a Skin tone picker", "### 7.11"),
    )![1];
    expect(tones.map(({ name, hex }) => [name, hex])).toStrictEqual(
      [...line.matchAll(/([A-Z][a-z]+) `(#[0-9A-F]{6})`/g)].map((m) => [
        m[1],
        m[2],
      ]),
    );
    expect(tones).toHaveLength(6);
    for (const { id, name } of tones) expect(id).toBe(name.toLowerCase());
    expect(defaultTone).toBe(
      /(\w+) \(default\)/
        .exec(between(PRD, "(J24, Goran", "neutral names"))![1]
        .toLowerCase(),
    );
  });

  test("the light and shade on the hand's nails (DS §3.3, J24)", () => {
    const s33 = between(DS, "### 3.3 Finish presets", "### 3.4");
    const row = (start: string) =>
      s33.split("\n").find((text) => text.startsWith(start))!;
    const numbers = (text: string) =>
      (text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
    const { light, shading, reflection, glow, metal, cuticle, shadow } =
      nailLight;
    expect(s33).toContain(`the light is \`${light}\``);

    const [across, along] = row("- **Shading").split("ink along the nail");
    for (const [text, stops] of [
      [across, shading.across],
      [along, shading.along],
    ] as const) {
      for (const { opacity } of stops) {
        expect(numbers(text)).toContain(opacity);
      }
      for (const { offset } of stops.slice(1, -1)) {
        expect(numbers(text)).toContain(Math.round(offset * 100));
      }
    }
    const strip = row("- **Reflection");
    expect(strip).toContain(
      `light at ${reflection.stops.map((s) => s.opacity).join(", ")} (at ${reflection.stops.map((s) => Math.round(s.offset * 100)).join(", ")}%`,
    );
    expect(strip).toContain(`softened by ${reflection.softness} units`);
    expect(strip).toContain(
      `${glow.width} units wide, ${Math.round(glow.opacity * 100)}%, softened by ${glow.softness}`,
    );
    const pairs = [
      ...row("- **Chrome overlay").matchAll(/(0(?:\.\d+)?) at (\d+)%/g),
    ].map((m) => [Number(m[1]), Number(m[2])]);
    expect(
      metal.map((s) => [s.opacity, Math.round(s.offset * 100)]),
    ).toStrictEqual(pairs);
    expect(row("- **Cuticle edge")).toContain(
      `${cuticle.width} units, ${Math.round(cuticle.opacity * 100)}%`,
    );
    expect(row("- **Shadow under")).toContain(
      `moved by ${shadow.x} and ${shadow.y} units and softened by ${shadow.softness}, at ${Math.round(shadow.opacity * 100)}%`,
    );
    for (const { colour, opacity } of nailLight.frenchBase) {
      expect(row("- **French base")).toContain(colour);
      expect(numbers(row("- **French base"))).toContain(opacity);
    }
    // The cat-eye band, 36% thick, solid from 42% to 58%.
    const band = handFinishes["cat-eye"];
    expect(s33).toContain(
      `${band.bandLength * 100}% of the nail length in all`,
    );
    expect(s33).toContain(
      `\`catEyeBand\` ${band.bandStops.map((s) => `${s.opacity} at ${Math.round(s.offset * 100)}%`).join(", ")}`,
    );
  });

  test("frenchBase", () => {
    expect(frenchBase).toBe(
      /\*\*`frenchBase: (#[0-9A-F]{6})`\*\*/.exec(s32)![1],
    );
  });
});

/* ------------------------------------------------------------------------ */
/* F8.2: a price change propagates with no other edit                        */
/* ------------------------------------------------------------------------ */

type ContentModules = {
  fill: typeof fill;
  withDerivedIds: typeof withDerivedIds;
  formatPrice: typeof formatPrice;
  copy: typeof copy;
  faqs: typeof faqs;
  offerCopy: typeof offerCopy;
  priceCategories: readonly {
    readonly id: CategoryId;
    readonly items: readonly PriceItem[];
  }[];
};

/** Every filled string the page will show from these templates, plus every price row. */
async function filledStrings(): Promise<Map<string, string>> {
  const m: ContentModules = {
    ...(await import("@/lib/fill")),
    ...(await import("@/lib/price")),
    ...(await import("@/content/copy")),
    ...(await import("@/content/faq")),
    ...(await import("@/content/offers")),
    ...(await import("@/content/prices")),
  };
  const out = new Map<string, string>();
  const templates = [
    ...leaves(m.copy, "copy"),
    ...leaves(m.faqs, "faqs"),
    ...leaves(m.offerCopy, "offerCopy"),
  ];
  for (const [path, text] of templates) {
    if (ROLE.test(text)) {
      for (const c of m.priceCategories) {
        out.set(
          `${path}[${c.id}]`,
          m.fill(m.withDerivedIds(text, c.id), runtime),
        );
      }
    } else {
      out.set(path, m.fill(text, runtime));
    }
  }
  for (const c of m.priceCategories) {
    for (const i of c.items) {
      out.set(
        `row ${i.id}`,
        `${i.name} | ${i.time} | ${m.formatPrice(i.price)}`,
      );
    }
  }
  return out;
}

function changed(before: Map<string, string>, after: Map<string, string>) {
  expect([...after.keys()]).toStrictEqual([...before.keys()]);
  return [...before.keys()]
    .filter((k) => before.get(k) !== after.get(k))
    .sort();
}

type PriceEdit = { id: string; price?: Price; time?: Duration };

async function mockPrices(edits: readonly PriceEdit[]) {
  vi.doMock("@/content/prices", async (importOriginal) => {
    const real = await importOriginal<typeof import("@/content/prices")>();
    const edited = real.priceCategories.map((c) => ({
      ...c,
      items: c.items.map((i) => {
        const e = edits.find((x) => x.id === i.id);
        return e === undefined ? i : { ...i, ...e };
      }),
    }));
    return {
      ...real,
      priceCategories: edited,
      priceItems: new Map(
        edited.flatMap((c) => c.items.map((i) => [i.id, i] as const)),
      ),
    };
  });
}

describe("F8.2: editing content/prices.ts (or offers.ts) updates every filled string, nothing else", () => {
  afterEach(() => {
    vi.doUnmock("@/content/prices");
    vi.doUnmock("@/content/offers");
    vi.resetModules();
  });

  test("removal €15 → €17, Classic Lashes 90 → 95 min, all-three 15% → 20%", async () => {
    vi.resetModules();
    const before = await filledStrings();
    await mockPrices([
      { id: "nails.removal", price: 17 },
      { id: "lashes.classic", time: "95 min" },
    ]);
    vi.doMock("@/content/offers", async (importOriginal) => {
      const real = await importOriginal<typeof import("@/content/offers")>();
      return {
        ...real,
        offers: real.offers.map((o) =>
          o.id === "all-three" ? { ...o, value: 20 } : o,
        ),
      };
    });
    vi.resetModules();
    const after = await filledStrings();

    expect(changed(before, after)).toStrictEqual(
      [
        "copy.services.meta[lashes]",
        "copy.services.meta[nails]",
        `faqs.${faqs.findIndex((f) => f.id === "remove-gel")}.answer`,
        `faqs.${faqs.findIndex((f) => f.id === "lash-time")}.answer`,
        `faqs.${faqs.findIndex((f) => f.id === "bundle")}.answer`,
        "offerCopy.hint.feetLashes",
        "offerCopy.result.nailsFeet",
        "offerCopy.result.nailsLashes",
        "row lashes.classic",
        "row nails.removal",
      ].sort(),
    );
    expect(after.get("copy.services.meta[nails]")).toBe(
      "From €17 · 20 min to 90 min",
    );
    expect(after.get("copy.services.meta[lashes]")).toBe(
      "From €50 · 95 min to 150 min",
    );
    expect(after.get("row nails.removal")).toBe(
      "Gel / Acrylic Removal | 20 min | €17",
    );
    expect(after.get("offerCopy.result.nailsFeet")).toBe(
      "off nails and feet. Add lashes for 20% off all three.",
    );
  });

  test("a price edit that changes the cheapest item moves the derived 'From' price (removal €15 → €25)", async () => {
    vi.resetModules();
    const before = await filledStrings();
    await mockPrices([{ id: "nails.removal", price: 25 }]);
    vi.resetModules();
    const after = await filledStrings();
    expect(changed(before, after)).toStrictEqual(
      [
        "copy.services.meta[nails]",
        `faqs.${faqs.findIndex((f) => f.id === "remove-gel")}.answer`,
        "row nails.removal",
      ].sort(),
    );
    // File & Polish (€20) is now the cheapest standalone Nails item.
    expect(after.get("copy.services.meta[nails]")).toBe(
      "From €20 · 20 min to 90 min",
    );
  });

  test("the rendered Services rows follow a price edit with no other change (T2.2, brief §4.3)", async () => {
    /** Each row's meta text as rendered by the Services component. */
    async function renderedMeta(): Promise<string[]> {
      const { Services } = await import("@/components/sections/Services");
      const { createElement } = await import("react");
      const { renderToStaticMarkup } = await import("react-dom/server");
      const html = renderToStaticMarkup(createElement(Services));
      return ["nails", "feet", "lashes", "waxing"].map((id) => {
        const m = new RegExp(
          `<span id="services-${id}-meta"[^>]*>([\\s\\S]*?)</span></span>`,
        ).exec(html);
        expect(m, `meta span of ${id}`).not.toBeNull();
        // Text a reader sees: tags and React's text separators dropped.
        return m![1]
          .replace(/<!-- -->/g, "")
          .replace(/<[^>]+>/g, "")
          .replace(/&#x27;/g, "'")
          .replace(/\s+/g, " ")
          .trim();
      });
    }

    vi.resetModules();
    const before = await renderedMeta();
    expect(before).toStrictEqual([
      "From €15 ·, 20 min to 90 min",
      "From €15 ·, 20 min to 75 min",
      "From €50 ·, 90 min to 150 min",
      "From €10 ·, 10 min to 45 min",
    ]);

    await mockPrices([
      { id: "nails.removal", price: 25 },
      { id: "lashes.classic", time: "95 min" },
    ]);
    vi.resetModules();
    const after = await renderedMeta();
    expect(after).toStrictEqual([
      "From €20 ·, 20 min to 90 min",
      before[1],
      "From €50 ·, 95 min to 150 min",
      before[3],
    ]);
  });

  test("the rendered Prices rows follow a price edit with no other change (T2.3, F3.1, F3.4)", async () => {
    /** Every price row as rendered by the Prices component: "name | time | price". */
    async function renderedRows(): Promise<string[]> {
      const { Prices } = await import("@/components/sections/Prices");
      const { createElement } = await import("react");
      const { renderToStaticMarkup } = await import("react-dom/server");
      const html = renderToStaticMarkup(createElement(Prices));
      const text = (frag: string) =>
        frag
          .replace(/<!-- -->/g, "")
          .replace(/<[^>]+>/g, "")
          .replace(/&amp;/g, "&")
          .replace(/&#x27;/g, "'")
          .replace(/\s+/g, " ")
          .trim();
      /** The li's top-level elements as [open tag, inner html]. */
      const topLevel = (li: string) => {
        const out: [string, string][] = [];
        const tag = /<(\/?)([a-z]+)[^>]*>/g;
        let depth = 0;
        let open = "";
        let from = 0;
        for (let m = tag.exec(li); m !== null; m = tag.exec(li)) {
          if (m[1] === "") {
            if (depth === 0) {
              open = m[0];
              from = tag.lastIndex;
            }
            depth++;
          } else {
            depth--;
            if (depth === 0) out.push([open, li.slice(from, m.index)]);
          }
        }
        return out;
      };
      return [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => {
        const cells = topLevel(m[1]);
        expect(cells).toHaveLength(3);
        // name cell (text, then the aria-hidden empty leader as its last
        // child; M1), minutes, price cell. The leader may carry more classes.
        expect(cells[0][0]).toContain("leader-host");
        expect(cells[0][1]).toMatch(
          /<span aria-hidden="true" class="leader(?: [^"]*)?"><\/span>$/,
        );
        return cells.map(([, inner]) => text(inner)).join(" | ");
      });
    }

    vi.resetModules();
    const before = await renderedRows();
    const expected = priceCategories.flatMap((c) =>
      c.items.map((i) => `${i.name} | ${i.time} | ${formatPrice(i.price)}`),
    );
    expect(before).toStrictEqual(expected);
    expect(before).toHaveLength(38);
    expect(before).toContain("Nail Art | +5 min | €1–5 per finger");

    await mockPrices([
      { id: "nails.removal", price: 25 },
      { id: "lashes.classic", time: "95 min" },
      { id: "nails.nail-art", price: { min: 2, max: 6, unit: "per finger" } },
    ]);
    vi.resetModules();
    const after = await renderedRows();
    const diff = after
      .map((row, i) => [before[i], row] as const)
      .filter(([a, b]) => a !== b);
    expect(diff).toStrictEqual([
      [
        "Nail Art | +5 min | €1–5 per finger",
        "Nail Art | +5 min | €2–6 per finger",
      ],
      [
        "Gel / Acrylic Removal | 20 min | €15",
        "Gel / Acrylic Removal | 20 min | €25",
      ],
      ["Classic Lashes | 90 min | €50", "Classic Lashes | 95 min | €50"],
    ]);
  });

  test("the rendered Offers results follow an offers.ts edit with no other change (T2.4, F4.1 to F4.3, S1, S7)", async () => {
    type Rendered = { live: string; layers: string[]; list: string[] };
    /** The live region, the eight S5 layers and the no-JS list, as a reader hears them. */
    async function renderedOffers(): Promise<Rendered> {
      const { Offers } = await import("@/components/sections/Offers");
      const { createElement } = await import("react");
      const { renderToStaticMarkup } = await import("react-dom/server");
      const html = renderToStaticMarkup(createElement(Offers));
      const text = (frag: string) =>
        frag
          .replace(/<!-- -->/g, "")
          .replace(/<[^>]+>/g, "")
          .replace(/&amp;/g, "&")
          .replace(/&#x27;/g, "'")
          .replace(/\s+/g, " ")
          .trim();
      const lives = [
        ...html.matchAll(/<div aria-live="polite"[^>]*>([\s\S]*?)<\/div>/g),
      ];
      expect(lives).toHaveLength(1);
      const layers = [
        ...html.matchAll(
          /<div aria-hidden="true" class="invisible[^"]*">([\s\S]*?)<\/div>/g,
        ),
      ].map((m) => text(m[1]));
      const ul = /<ul role="list"[^>]*>([\s\S]*?)<\/ul>/.exec(html);
      expect(ul, "the no-JS list").not.toBeNull();
      const list = [...ul![1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) =>
        text(m[1]),
      );
      return { live: text(lives[0][1]), layers, list };
    }

    vi.resetModules();
    const before = await renderedOffers();
    // Masks: nails 1, feet 2, lashes 4 (S1); brief §5.3 filled.
    expect(before).toStrictEqual({
      live: "Pick two or more to see your discount.",
      layers: [
        "Pick two or more to see your discount.",
        "Add feet for 10% off, or lashes for 10% off.",
        "Add nails for 10% off.",
        "10% off nails and feet. Add lashes for 15% off all three.",
        "Add nails for 10% off.",
        "10% off nails and lashes. Add feet for 15% off all three.",
        "Feet and lashes have no bundle on their own. Add nails for 15% off all three.",
        "15% off nails, feet and lashes.",
      ],
      list: [
        "10% off nails and feet. Add lashes for 15% off all three.",
        "10% off nails and lashes. Add feet for 15% off all three.",
        "15% off nails, feet and lashes.",
      ],
    });

    vi.doMock("@/content/offers", async (importOriginal) => {
      const real = await importOriginal<typeof import("@/content/offers")>();
      return {
        ...real,
        offers: real.offers.map((o) =>
          o.id === "all-three"
            ? { ...o, value: 20 }
            : o.id === "nails-feet"
              ? { ...o, value: 12 }
              : o,
        ),
      };
    });
    vi.resetModules();
    const after = await renderedOffers();
    expect(after).toStrictEqual({
      live: before.live,
      layers: [
        before.layers[0],
        "Add feet for 12% off, or lashes for 10% off.",
        "Add nails for 12% off.",
        "12% off nails and feet. Add lashes for 20% off all three.",
        before.layers[4],
        "10% off nails and lashes. Add feet for 20% off all three.",
        "Feet and lashes have no bundle on their own. Add nails for 20% off all three.",
        "20% off nails, feet and lashes.",
      ],
      list: [
        "12% off nails and feet. Add lashes for 20% off all three.",
        "10% off nails and lashes. Add feet for 20% off all three.",
        "20% off nails, feet and lashes.",
      ],
    });
  });
});

/* ------------------------------------------------------------------------ */
/* F8.1 and hygiene scans over source files                                  */
/* ------------------------------------------------------------------------ */

const SKIP_DIRS = new Set([
  "node_modules",
  ".next",
  "out",
  ".claude",
  "assets-src",
  ".git",
]);

/** Site source files (not tests) under the given top-level folders. */
function siteSources(folders: readonly string[]): string[] {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(full);
      } else if (
        /\.(ts|tsx|mts|js|jsx|mjs|css)$/.test(entry.name) &&
        !/\.test\.[a-z]+$/.test(entry.name)
      ) {
        files.push(full);
      }
    }
  };
  for (const f of folders) walk(join(REPO, f));
  return files.map((f) => relative(REPO, f).split(sep).join("/")).sort();
}

/** Source with comments blanked out (TypeScript's scanner; CSS block comments by regex). */
function code(file: string): string {
  const text = readFileSync(join(REPO, file), "utf8");
  if (extname(file) === ".css") {
    return text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
  }
  const sf = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const ranges = new Map<number, number>();
  const collect = (pos: number) => {
    for (const r of ts.getLeadingCommentRanges(text, pos) ?? [])
      ranges.set(r.pos, r.end);
    for (const r of ts.getTrailingCommentRanges(text, pos) ?? [])
      ranges.set(r.pos, r.end);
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

/** Lines of `files` matching `re`, as "file:line: text"; `allow` holds exact "file: trimmed line" exceptions. */
function hits(
  files: readonly string[],
  re: RegExp,
  { stripComments = true, allow = [] as readonly string[] } = {},
): string[] {
  const out: string[] = [];
  for (const file of files) {
    const text = stripComments
      ? code(file)
      : readFileSync(join(REPO, file), "utf8");
    text.split("\n").forEach((line, i) => {
      if (re.test(line) && !allow.includes(`${file}: ${line.trim()}`)) {
        out.push(`${file}:${i + 1}: ${line.trim()}`);
      }
    });
  }
  return out;
}

const SITE = siteSources(["app", "components", "lib", "content"]);
const NON_CONTENT = SITE.filter((f) => !f.startsWith("content/"));
const NON_CONTENT_CODE = NON_CONTENT.filter((f) => !f.endsWith(".css"));
const PHONE = /0?89[ -]?011[ -]?0418|353 ?89 ?011 ?0418|0110418/;

describe("F8.1: no prices, phone or copy outside content/", () => {
  test("the scan sees the site folders", () => {
    expect(SITE).toContain("content/prices.ts");
    expect(SITE).toContain("lib/fill.ts");
    expect(SITE).toContain("components/icons/Icon.tsx");
    expect(SITE).toContain("app/layout.tsx");
  });

  test("no € outside content/, except the shared formatter (DS §7.7)", () => {
    expect(
      hits(NON_CONTENT, /€/, {
        allow: [
          "lib/price.ts: return { amount: `€${price}` };",
          "lib/price.ts: return { amount: `€${price.min}–${price.max}`, unit: price.unit };",
        ],
      }),
    ).toStrictEqual([]);
  });

  test("no € in content/ code either: prices are numbers", () => {
    expect(
      hits(
        SITE.filter((f) => f.startsWith("content/")),
        /€/,
      ),
    ).toStrictEqual([]);
  });

  test("the phone number in any form only in content/studio.ts", () => {
    expect(
      hits(
        SITE.filter((f) => f !== "content/studio.ts"),
        PHONE,
        { stripComments: false },
      ),
    ).toStrictEqual([]);
  });

  test("no 'NN min' or 'NN%' in code outside content/ (the parser's error message, the hero's and the Shade studio stage's layout percentages excepted, by exact line)", () => {
    expect(
      hits(NON_CONTENT_CODE, /\b\d+ ?(min|mins|minutes)\b/, {
        allow: [
          'lib/price.ts: `Duration must look like "45 min" or "+10 min", got ${JSON.stringify(text)}`,',
        ],
      }),
    ).toStrictEqual([]);
    // Layout percentages in the hero (the crop of the poster and the video,
    // text top 16%, the pause button on the content edge) are allowed by
    // exact line: F8.1 is about content numbers, not layout (PRD §10, 19 Dec,
    // V3). The Shade studio stage has two more: the ledge
    // is the niche's bottom 18% (DS §3.1) and the wrist fade starts at 89.5%
    // of the hand's box (DS §3.3, J24).
    expect(
      hits(NON_CONTENT_CODE, /\d+ ?%/, {
        allow: [
          'components/sections/Hero.tsx: "size-full object-cover max-md:portrait:object-[50%_-9vw] max-md:landscape:object-[50%_14%]";',
          'components/sections/Hero.tsx: "md:right-[max(var(--outer-right),calc(50%-var(--container-content)/2))]",',
          'components/sections/Hero.tsx: className="relative lg:landscape:absolute lg:landscape:inset-x-0 lg:landscape:top-[16%]"',
          'components/sections/ShadeStudio.tsx: <div className="absolute inset-x-0 bottom-0 h-[18%] bg-ledge" />',
          'components/shade/HandArt.tsx: "md:mask-[linear-gradient(to_right,var(--color-cream-100)_89.5%,transparent)]",',
        ],
      }),
    ).toStrictEqual([]);
  });

  test("Services.tsx and its ui parts type no €, minutes, % or service copy (T2.2)", () => {
    const files = [
      "components/sections/Services.tsx",
      "components/ui/Eyebrow.tsx",
      "components/ui/SectionHeading.tsx",
      "components/ui/MetaLine.tsx",
    ];
    for (const file of files) expect(NON_CONTENT_CODE).toContain(file);
    // Code only (comments stripped); `minmax()` is CSS, not a duration.
    expect(
      hits(files, /€|%|\bmins?\b|\bminutes?\b|\d+ ?min/, { allow: [] }),
    ).toStrictEqual([]);
    const services = code("components/sections/Services.tsx");
    // Names, lines and the row number come from content: none typed.
    for (const value of [
      ...priceCategories.map((c) => copy.services[c.id].name),
      ...priceCategories.map((c) => copy.services[c.id].line),
      "No.",
    ]) {
      expect(services, value).not.toContain(value);
    }
    // The "From" is derived, never a literal price (brief §4.3).
    expect(services).toContain("withDerivedIds(services.meta, id)");
  });

  test("Prices.tsx, PriceRow.tsx and Tabs.tsx type no €, minutes, % or price copy (T2.3)", () => {
    const files = [
      "components/sections/Prices.tsx",
      "components/ui/PriceRow.tsx",
      "components/ui/Tabs.tsx",
    ];
    for (const file of files) expect(NON_CONTENT_CODE).toContain(file);
    // Code only (comments stripped). `minmax()`, `min-w-*` and `min-h-*`
    // are CSS, not durations, so "min" followed by "-" is not a hit.
    expect(
      hits(files, /€|%|\bmins?\b(?!-)|\bminutes?\b|\d+ ?min\b/, {
        allow: [],
      }),
    ).toStrictEqual([]);
    const typed = files.map((f) => [f, code(f)] as const);
    // Tab labels, item names, minutes, the note and the section copy all
    // come from content: none typed.
    const values = [
      ...priceCategories.map((c) => c.label),
      ...priceCategories.flatMap((c) => c.items.map((i) => i.name)),
      ...priceCategories.flatMap((c) => c.items.map((i) => i.time)),
      priceCategories.find((c) => c.id === "nails")!.note,
      copy.prices.eyebrow,
      copy.prices.heading.text,
      copy.prices.intro,
      copy.prices.tabsLabel,
      "per finger",
    ];
    const found = typed.flatMap(([f, text]) =>
      values
        .filter((v) =>
          new RegExp(
            `["'\`>]\\s*${v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*["'\`<]`,
          ).test(text),
        )
        .map((v) => `${f}: ${v}`),
    );
    expect(found).toStrictEqual([]);
    // Every price goes through the shared formatter (DS §7.7).
    expect(code("components/ui/PriceRow.tsx")).toContain(
      "formatPriceParts(item.price)",
    );
  });

  test("Offers.tsx and BundleCalculator.tsx type no €, minutes, % or Offers copy (T2.4, S1)", () => {
    const files = [
      "components/sections/Offers.tsx",
      "components/ui/BundleCalculator.tsx",
    ];
    for (const file of files) expect(NON_CONTENT_CODE).toContain(file);
    // Code only (comments stripped); "min" followed by "-" (min-w-*, …)
    // and `min(` are CSS, not durations.
    expect(
      hits(files, /€|%|\bmins?\b(?![-(])|\bminutes?\b|\d+ ?min\b/, {
        allow: [],
      }),
    ).toStrictEqual([]);
    const typed = files.map((f) => [f, code(f)] as const);
    // Every Offers string comes from content, filled at build time: the
    // section copy, the toggle labels, the templates and their filled forms.
    const templates = [
      offerCopy.numeral,
      ...Object.values(offerCopy.hint),
      ...Object.values(offerCopy.result),
    ];
    const order = ["nails", "feet", "lashes"] as const;
    const filled = Array.from({ length: 8 }, (_, mask) => {
      const r = getDiscount(
        order.filter((_, bit) => (mask & (1 << bit)) !== 0),
      );
      return r.kind === "discount" ? fill(r.line) : fill(r.hint);
    });
    const values = [
      copy.offers.eyebrow,
      copy.offers.heading.text,
      copy.offers.intro,
      copy.offers.groupLabel,
      ...Object.values(copy.offers.toggles),
      copy.offers.note,
      copy.offers.call,
      ...templates,
      ...filled,
      ...offers.map((o) => `${o.value}%`),
    ];
    const found = typed.flatMap(([f, text]) =>
      values
        .filter((v) =>
          new RegExp(
            `["'\`>]\\s*${v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*["'\`<]`,
          ).test(text),
        )
        .map((v) => `${f}: ${v}`),
    );
    expect(found).toStrictEqual([]);
    // The sentence fragments do not appear at all, quoted or not.
    for (const [f, text] of typed) {
      for (const v of [...templates, ...filled].filter((s) => s.length > 12)) {
        expect(text, `${f}: ${v}`).not.toContain(v);
      }
    }
    // Results go through getDiscount and fill at build time, in the server
    // file; the client island touches neither (S1).
    const offersCode = code("components/sections/Offers.tsx");
    expect(offersCode).toContain("getDiscount(");
    expect(offersCode).toContain(
      "fill(offerCopy.numeral, { value: result.value })",
    );
    const islandCode = code("components/ui/BundleCalculator.tsx");
    expect(islandCode).not.toMatch(/\bgetDiscount\b|\bfill\(|offerCopy/);
  });

  test("the Shade studio files type no €, minutes, skin tone, shade, shape or finish label or section copy (T2.6, J3)", () => {
    const files = SITE.filter(
      (f) =>
        f.startsWith("components/shade/") ||
        f === "components/sections/ShadeStudio.tsx" ||
        f === "components/ui/Swatch.tsx",
    );
    // The nine shade modules, the section and the swatch: none missed.
    expect(files).toHaveLength(11);
    // Code only (comments stripped); "min" followed by "-" (min-w-*, …)
    // or "(" and `minmax(` are CSS. The two "%" are covered by exact line above.
    expect(
      hits(files, /€|\bmins?\b(?![-(])|\bminutes?\b|\d+ ?min\b/, { allow: [] }),
    ).toStrictEqual([]);
    const values = [
      ...tones.map((t) => t.name),
      ...shades.map((s) => s.name),
      ...shapes.map((s) => s.label),
      ...finishes.map((f) => f.label),
      shadeNumber,
      copy.shadeStudio.eyebrow,
      copy.shadeStudio.heading.text,
      copy.shadeStudio.intro,
      copy.shadeStudio.groupTone,
      copy.shadeStudio.groupShade,
      copy.shadeStudio.groupShape,
      copy.shadeStudio.groupFinish,
      copy.shadeStudio.dragHint,
      copy.shadeStudio.summaryLabel,
      copy.shadeStudio.summary,
      copy.shadeStudio.call,
      copy.shadeStudio.note,
    ];
    const found = files.flatMap((f) => {
      // Import lines name the icon modules ("…/icons/Almond").
      const text = code(f)
        .split("\n")
        .filter((line) => !/^\s*(import|\} from)\b/.test(line))
        .join("\n");
      return values
        .filter((v) =>
          new RegExp(
            `["'\`>]\\s*${v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*["'\`<]`,
          ).test(text),
        )
        .map((v) => `${f}: ${v}`);
    });
    expect(found).toStrictEqual([]);
  });

  test("no content sentence is typed into app/, components/ or lib/", () => {
    const sentences = [
      ...new Set(
        contentLeaves
          .map(([, v]) => v)
          .filter((v) => v.split(" ").length >= 3 && !v.startsWith("#")),
      ),
    ];
    const found: string[] = [];
    for (const file of NON_CONTENT_CODE) {
      const text = code(file);
      for (const s of sentences)
        if (text.includes(s)) found.push(`${file}: ${s}`);
    }
    expect(found).toStrictEqual([]);
  });

  test("content strings carry no €, phone, 'NN min' or 'NN%': they use tokens", () => {
    const bad = contentLeaves.filter(
      ([path, v]) =>
        /€/.test(v) ||
        (PHONE.test(v) && !/^studio\.phone(Display|E164)$/.test(path)) ||
        /\d+ ?%/.test(v) ||
        (/\b\d+ ?(min|mins|minutes)\b/.test(v) &&
          !/^priceCategories\.\d+\.items\.\d+\.time$/.test(path)),
    );
    // Verbatim brief prose, not a bookable time (brief §5.5 faq.remove-gel).
    expect(bad.map(([p]) => p)).toStrictEqual([
      `faqs.${faqs.findIndex((f) => f.id === "remove-gel")}.answer`,
    ]);
    expect(bad[0][1]).toContain("wait 10 to 15 minutes");
  });
});

describe("hygiene (AGENTS hard rules 7 and 10, N7, brief §5 rules)", () => {
  test("no em dash anywhere in site source, comments included", () => {
    expect(hits(SITE, /\u2014/, { stripComments: false })).toStrictEqual([]);
  });

  test("no AGENTS banned phrase in content, app or components", () => {
    const line = AGENTS.split("\n").find((l) => l.includes("Banned: "))!;
    const banned = [...line.split("Banned: ")[1].matchAll(/"([^"]+)"/g)].map(
      (m) => m[1],
    );
    expect(banned).toHaveLength(14);
    const re = new RegExp(
      banned.map((b) => b.replace(/[-]/g, "\\-")).join("|"),
      "i",
    );
    expect(contentLeaves.filter(([, v]) => re.test(v))).toStrictEqual([]);
    expect(
      hits(
        SITE.filter((f) => /^(app|components)\//.test(f)),
        re,
        { stripComments: false },
      ),
    ).toStrictEqual([]);
  });

  test("content strings: no curly quotes, no em dash, no exclamation mark", () => {
    expect(
      contentLeaves.filter(([, v]) =>
        /[\u2018\u2019\u201C\u201D\u2014!]/.test(v),
      ),
    ).toStrictEqual([]);
  });

  test("content strings: no double, leading or trailing space, no space before punctuation", () => {
    const bad = contentLeaves.filter(([path, v]) => {
      if (/ {2}/.test(v)) return true;
      if (v !== v.trim() && !path.endsWith(".hiddenSuffix")) return true;
      return /\s[,.;:]/.test(v.replace(/ · /g, ""));
    });
    expect(bad).toStrictEqual([]);
  });

  test("content strings: en dash only between digits (ranges)", () => {
    expect(
      contentLeaves.filter(([, v]) =>
        v.replace(/\d\u2013\d/g, "").includes("\u2013"),
      ),
    ).toStrictEqual([]);
  });

  test("no pure #000 or #fff anywhere in site source", () => {
    expect(
      hits(SITE, /#(?:000000|ffffff|000|fff)(?![0-9a-f])/i, {
        stripComments: false,
      }),
    ).toStrictEqual([]);
  });

  test("hex colours only in content/shades.ts and app/globals.css", () => {
    expect(
      hits(
        SITE.filter(
          (f) => f !== "content/shades.ts" && f !== "app/globals.css",
        ),
        /(?<![\w&])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/i,
        { stripComments: false },
      ),
    ).toStrictEqual([]);
  });

  test('no "use client" in content/', () => {
    expect(
      hits(
        SITE.filter((f) => f.startsWith("content/")),
        /["']use client["']/,
        {
          stripComments: false,
        },
      ),
    ).toStrictEqual([]);
  });

  test("no TODO marker except TODO(link)", () => {
    expect(
      hits(SITE, /TODO/, { stripComments: false }).filter(
        (h) => !/TODO\(link\)/.test(h),
      ),
    ).toStrictEqual([]);
  });

  test("content/ only imports from content/", () => {
    expect(
      hits(
        SITE.filter((f) => f.startsWith("content/")),
        /^\s*import .* from "(?!\.\/)/,
      ),
    ).toStrictEqual([]);
  });
});

/* ------------------------------------------------------------------------ */
/* Brief §5, both directions (AGENTS hard rule 3, N7, D7)                    */
/* ------------------------------------------------------------------------ */

type ItalicLike = { text: string; italic: string };

/** A content value as the brief writes it. */
function asBrief(v: unknown): string | undefined {
  if (v === undefined || v === null) return undefined;
  if (typeof v === "string") return v;
  if (Array.isArray(v)) {
    return v
      .map((x) =>
        typeof x === "string"
          ? x
          : ((x as { label?: string }).label ?? JSON.stringify(x)),
      )
      .join(" · ");
  }
  const o = v as Record<string, unknown>;
  if ("lines" in o && "italic" in o) {
    return (o.lines as string[])
      .join(" ")
      .replace(o.italic as string, `*${String(o.italic)}*`);
  }
  if ("text" in o && "italic" in o) {
    const { text, italic } = o as ItalicLike;
    return text.replace(italic, `*${italic}*`);
  }
  if ("text" in o && "hiddenSuffix" in o) return o.text as string;
  // A sentence with one linked word (`visit.mapCredit`).
  if ("text" in o && "href" in o) return o.text as string;
  if ("label" in o && "section" in o) return o.label as string;
  return Object.values(o).map(asBrief).join(" · ");
}

const get = (o: unknown, path: string): unknown =>
  path
    .split(".")
    .reduce<unknown>(
      (a, k) => (a == null ? a : (a as Record<string, unknown>)[k]),
      o,
    );

/**
 * Keys whose brief cell adds a note to the copy (judged by QA in T1.3 and
 * re-checked here): the brief cell and the content value are both pinned, so
 * either side changing turns red.
 */
const JUDGED: Record<string, { brief: string; content: string }> = {
  "shades.number": {
    brief: 'No. {nn} (for example "No. 04"; `aria-hidden`)',
    content: "No. {nn}",
  },
  "shades.default": {
    brief: 'magenta · almond · gloss, shown as "Magenta · Almond · Gloss"',
    content: "magenta · almond · gloss",
  },
  "header.call": {
    brief:
      'Call (accessible name "Call Nails Studio": a visually hidden " Nails Studio" follows the word)',
    content: "Call",
  },
  "hero.headline": {
    brief:
      'Pick a *colour*, then ring us. Stored as `{ lines: ["Pick a colour,", "then ring us"], italic: "colour" }`, no full stop',
    content: "Pick a *colour*, then ring us",
  },
  "services.meta": {
    brief:
      'From {price:fromItem} · {time:shortestItem} to {time:longestItem}. `fromItem`, `shortestItem` and `longestItem` are derived ids: the selector functions in `lib/fill.ts` pick, from the category\'s standalone items (time without "+"), the lowest price and the shortest and longest time (§4.3), and their ids replace the roles before `fill` runs. Never typed. Today: Nails From €15 · 20 min to 90 min; Feet From €15 · 20 min to 75 min; Lashes From €50 · 90 min to 150 min; Waxing From €10 · 10 min to 45 min. The "·" is `aria-hidden` with a visually hidden comma (§2 item 5)',
    content:
      "From {price:fromItem} · {time:shortestItem} to {time:longestItem}",
  },
  "services.rowSuffix": {
    brief:
      'prices (visually hidden; with the name it gives the link\'s accessible name, "Nails prices", via `aria-labelledby`; description and meta are its `aria-describedby`)',
    content: "prices",
  },
  "services.number": {
    brief:
      "No. {nn} (`{nn}` is the row's two-digit position, 01 to 04, in Services order: Nails, Feet, Lashes, Waxing; shown from 768 px only, hidden below 768; `aria-hidden`, like the section number; PRD §10, 20 Dec, G3)",
    content: "No. {nn}",
  },
  "shadeStudio.summary": {
    brief:
      '{shade} · {shape} · {finish} (each "·" is `aria-hidden` with a visually hidden comma, so it is read "Teal cat-eye, Almond, Gloss")',
    content: "{shade} · {shape} · {finish}",
  },
  "shadeStudio.bottleAlt": {
    brief:
      "Nail polish bottle filled with {shade} (static fallback image only; the canvas and the hand are `aria-hidden`)",
    content: "Nail polish bottle filled with {shade}",
  },
  "faq.more": {
    brief: "Something else? Ring {phone}. ({phone} is the `tel:` link)",
    content: "Something else? Ring {phone}.",
  },
  "visit.status.open": {
    brief:
      'Open now · until {closeTime} (F6.1, for example "Open now · until 19:00" on a Thursday). The "·" is `aria-hidden` with a visually hidden comma (§2 item 5)',
    content: "Open now · until {closeTime}",
  },
  "visit.status.closed": {
    brief:
      "Closed · opens {day} {openTime} (F6.2). `{day}` is always the weekday name, even when the next opening is later today or tomorrow. Same dot pattern as above",
    content: "Closed · opens {day} {openTime}",
  },
  "visit.status.dayNames": {
    brief:
      "Monday · Tuesday · Wednesday · Thursday · Friday · Saturday (Sunday never opens)",
    content: "Monday · Tuesday · Wednesday · Thursday · Friday · Saturday",
  },
  "visit.mapCredit": {
    brief:
      'Map data © OpenStreetMap contributors. ("OpenStreetMap" links to https://www.openstreetmap.org/copyright)',
    content: "Map data © OpenStreetMap contributors.",
  },
  "footer.portfolio": {
    brief: "Goran's portfolio (`TODO(link)`)",
    content: "Goran's portfolio",
  },
  "footer.note": {
    brief:
      "Nails Studio is a fictional brand. Concept site designed and built by Goran as a portfolio project. Names, address, phone numbers and reviews are illustrative. (PRD §6 item 12, verbatim)",
    content:
      "Nails Studio is a fictional brand. Concept site designed and built by Goran as a portfolio project. Names, address, phone numbers and reviews are illustrative.",
  },
  "footer.copyright": {
    brief:
      "© {year} Tokuzen (decided by Goran, PRD §10; `{year}` filled in at build time)",
    content: "© {year} Tokuzen",
  },
  "bottomBar.call": {
    brief:
      'Call (accessible name "Call Nails Studio": a visually hidden " Nails Studio" follows the word, as in the header)',
    content: "Call",
  },
};

describe("brief §5 → content: every keyed row is in content, verbatim", () => {
  const lines = BRIEF.split("\n");
  const start = lines.findIndex((l) => l.startsWith("## 5. Copy deck"));
  const end = lines.findIndex((l) => l.startsWith("## 6. Image plan"));
  type Row = { sub: string; line: number; cells: string[] };
  const rows: Row[] = [];
  let sub = "";
  for (let i = start; i < end; i += 1) {
    if (lines[i].startsWith("### ")) sub = lines[i].slice(4, 8).trim();
    const c = cells(lines[i]);
    if (c === null || ["Key", "Id", "Selection"].includes(c[0])) continue;
    rows.push({ sub, line: i + 1, cells: c });
  }

  /** [key, brief text, content value as the brief writes it]. */
  const pairs: [string, string, string | undefined][] = [];
  const studioHours = studio.hours
    .map(
      (g) =>
        `${copy.visit.hours[g.id]} ${g.closed ? "closed" : `${g.open}–${g.close}`}`,
    )
    .join(" · ");
  for (const { sub: s, cells: c } of rows) {
    const key = unquote(c[0]);
    if (s === "5.1") {
      const p = key.replace(/^studio\./, "");
      const v =
        p === "addressLines"
          ? studio.addressLines.join(" / ")
          : p === "hours"
            ? studioHours
            : p === "portfolioUrl"
              ? `\`${studio.portfolioUrl}\``
              : asBrief(get(studio, p));
      pairs.push([key, c[1], v]);
    } else if (s === "5.2") {
      const item = priceItems.get(key as PriceItemId);
      pairs.push([
        `${key} row`,
        c.slice(1).join(" | "),
        item && `${item.name} | ${formatPrice(item.price)} | ${item.time}`,
      ]);
    } else if (s === "5.3") {
      const offer = offers.find((o) => o.id === key);
      if (offer !== undefined) {
        pairs.push([
          `${key} rule`,
          c[1],
          offer.categories
            .map((x) => x[0].toUpperCase() + x.slice(1))
            .join(" + "),
        ]);
        pairs.push([`${key} value`, c[2], String(offer.value)]);
        continue;
      }
      const m = /^`(offers\.[a-zA-Z.]+)`: (.*)$/.exec(c[2])!;
      pairs.push([
        m[1],
        m[2],
        asBrief(get(offerCopy, m[1].replace(/^offers\./, ""))),
      ]);
      if (c[1] !== "none") {
        pairs.push([
          `${m[1]} numeral`,
          c[1].replace(/\{offer:[a-z-]+\}/, "{value}"),
          offerCopy.numeral,
        ]);
      }
    } else if (s === "5.4") {
      const map: Record<string, string> = {
        "shade names, No. 01 to 10": shades.map((x) => x.name).join(" · "),
        "shades.number": shadeNumber,
        "skin tone labels": tones.map((x) => x.name).join(" · "),
        "shape labels": shapes.map((x) => x.label).join(" · "),
        "finish labels": finishes.map((x) => x.label).join(" · "),
        "shades.default": Object.values(defaultLook).join(" · "),
      };
      pairs.push([key, c[1], map[key]]);
    } else if (s === "5.5") {
      const f = faqs.find((x) => `faq.${x.id}` === key);
      pairs.push([`${key}.question`, c[1], f?.question]);
      pairs.push([`${key}.answer`, c[2], f?.answer]);
    } else if (s === "5.6") {
      const t = testimonials.find((x) => `reviews.${x.id}` === key);
      pairs.push([`${key}.quote`, c[1], t?.quote]);
      pairs.push([`${key}.name`, c[2], t?.name]);
      pairs.push([`${key}.service`, c[3], t?.service]);
    } else if (s === "5.8") {
      if (
        ["results and hints", "questions and answers", "quotes"].includes(key)
      )
        continue;
      let v: unknown = get(copy, key);
      if (key === "prices.tabs") v = priceCategories.map((x) => x.label);
      if (key === "prices.nails.note") v = priceCategories[0].note;
      if (key === "offers.toggles") v = Object.values(copy.offers.toggles);
      pairs.push([key, c[1], asBrief(v)]);
    } else if (s === "5.10") {
      const p = key.replace(/^cs\./, "");
      const v =
        p === "results.rows"
          ? caseStudy.results.rows.join(" · ")
          : asBrief(get(caseStudy, p));
      pairs.push([key, c[1], v]);
    }
    // §5.7 gallery: checked both ways in tests/images.test.ts (T3.1).
  }

  test("the deck parses into every subsection", () => {
    expect(new Set(rows.map((r) => r.sub))).toStrictEqual(
      new Set(["5.1", "5.2", "5.3", "5.4", "5.5", "5.6", "5.7", "5.8", "5.10"]),
    );
    expect(pairs.length).toBeGreaterThan(230);
  });

  test("no brief key is missing in content", () => {
    expect(
      pairs.filter(([, , v]) => v === undefined).map(([k]) => k),
    ).toStrictEqual([]);
  });

  test("every row is verbatim, except the judged keys", () => {
    const mismatched = pairs
      .filter(([, brief, v]) => v !== undefined && v !== brief)
      .map(([k]) => k);
    expect(mismatched.sort()).toStrictEqual(Object.keys(JUDGED).sort());
  });

  test.each(Object.keys(JUDGED))(
    "judged key %s: brief cell and content are both pinned",
    (key) => {
      const pair = pairs.find(([k]) => k === key)!;
      expect(pair[1]).toBe(JUDGED[key].brief);
      expect(pair[2]).toBe(JUDGED[key].content);
      // The content is the start of the brief cell; the rest is a note.
      expect(JUDGED[key].brief.startsWith(JUDGED[key].content)).toBe(true);
    },
  );

  test("FAQ and review counts equal the brief, with no extras", () => {
    expect(faqs).toHaveLength(rows.filter((r) => r.sub === "5.5").length);
    expect(testimonials).toHaveLength(
      rows.filter((r) => r.sub === "5.6").length,
    );
  });
});

describe("content → brief §5: every string is in the deck verbatim (or in PRD/DS, for data)", () => {
  const deck = between(BRIEF, "## 5. Copy deck", "## 6. Image plan").replace(
    /\*/g,
    "",
  );
  const lower = (s: string) => s.toLowerCase();
  const DATA =
    /\.(id|hex|catEyeBand|highlight|shadow|gradientFrom|section|number|no|time|timeZone|unit|sheenColor|colour)$|\.days\.\d+$|\.(open|close)$|^frenchBase$|^defaultLook\.|^measurements\./;

  test("every copy leaf is in brief §5 verbatim", () => {
    const orphans = contentLeaves.filter(
      ([path, v]) => !DATA.test(path) && !deck.includes(v),
    );
    expect(orphans).toStrictEqual([]);
  });

  test("every data leaf is in brief §5, PRD or DS", () => {
    const orphans = contentLeaves.filter(
      ([path, v]) =>
        DATA.test(path) &&
        ![deck, PRD, DS].some((d) => lower(d).includes(lower(v))),
    );
    expect(orphans).toStrictEqual([]);
  });
});

/* ------------------------------------------------------------------------ */
/* Negative type cases: `pnpm typecheck` fails if any of these compiles      */
/* ------------------------------------------------------------------------ */

/**
 * Never called: some lines would mutate content at runtime. Each
 * `@ts-expect-error` must fire, or tsc reports an unused directive.
 */
function negativeTypeCases(): unknown[] {
  return [
    // @ts-expect-error 1 italic word missing from the text (DS §4.2)
    em("Build your bundle", "bandle"),
    // @ts-expect-error 2 case matters: the component wraps the first exact match
    em("Find us in Balbriggan", "balbriggan"),
    // @ts-expect-error 3 unknown section id
    "top" satisfies SectionId,
    // @ts-expect-error 4 header nav must point at a SectionId
    "hours" satisfies (typeof copy.header.nav)[number]["section"],
    // @ts-expect-error 5 unknown price id
    "nails.removals" satisfies PriceItemId,
    // @ts-expect-error 6 priceItems is read-only
    priceItems.set("nails.removal", priceItems.get("nails.removal")!),
    // @ts-expect-error 7 a duration is "N min" or "+N min"
    "45 mins" satisfies Duration,
    // @ts-expect-error 8 a price is a number or a range, never a string with €
    "€25" satisfies Price,
    // @ts-expect-error 9 price items are read-only
    ((priceItems.get("nails.removal") as PriceItem).price = 16),
    // @ts-expect-error 10 unknown offer
    "feet-lashes" satisfies OfferId,
    // @ts-expect-error 11 offers are read-only
    (offers[0].value = 20),
    // @ts-expect-error 12 unknown shade
    "teal" satisfies ShadeId,
    // @ts-expect-error 13 unknown shape
    "stiletto" satisfies ShapeId,
    // @ts-expect-error 14 unknown finish
    "matte" satisfies FinishId,
    // @ts-expect-error 15 studio is read-only
    (studio.phoneE164 = "+353000"),
    // @ts-expect-error 16 the E.164 literal is fixed
    "0890110418" satisfies typeof studio.phoneE164,
    // @ts-expect-error 17 unknown measurement
    "cs.lh.pwa" satisfies CaseStudyToken,
    // @ts-expect-error 18 measurements are read-only
    (measurements["cs.lcp"] = { value: 1, measuredOn: null }),
    // @ts-expect-error 19 an open day needs open and close times
    { id: "sun", days: ["sunday"], closed: false } satisfies HoursGroup,
    // @ts-expect-error 20 clock times use a colon
    "10.00" satisfies ClockTime,
    // @ts-expect-error 21 waxing has no bundle
    "waxing" satisfies BundleCategory,
    // @ts-expect-error 22 unknown FAQ id
    "parking" satisfies FaqId,
    // Positive controls: these compile.
    defaultLook satisfies Look,
    "10:00" satisfies ClockTime,
    "nails.removal" satisfies PriceItemId,
    "book" satisfies FaqId,
    "cs.lh.performance" satisfies CaseStudyToken,
    {
      shade: "teal-cat-eye",
      shape: "coffin",
      finish: "cat-eye",
    } satisfies Look,
    lookLabels,
  ];
}

describe("negative type cases (checked by pnpm typecheck)", () => {
  test("there are 22 @ts-expect-error cases in this file", () => {
    const self = readFileSync(fileURLToPath(import.meta.url), "utf8");
    const body = between(
      self,
      "function negativeTypeCases",
      'describe("negative type cases',
    );
    expect(body.match(/\/\/ @ts-expect-error \d+ /g)).toHaveLength(22);
    expect(typeof negativeTypeCases).toBe("function");
  });
});
