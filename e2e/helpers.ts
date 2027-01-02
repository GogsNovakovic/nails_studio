import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { priceCategories, type CategoryId } from "@/content/prices";

/**
 * Shared helpers for the e2e specs. Labels, ids and rows come from
 * `content/`, never typed here. Every tolerance is a named constant.
 */

export const MOBILE = { width: 375, height: 667 } as const;
export const DESKTOP = { width: 1440, height: 900 } as const;
export const VIEWPORTS = [MOBILE, DESKTOP] as const;

export const TAB_IDS: readonly CategoryId[] = priceCategories.map(
  (category) => category.id,
);

/** Every price row in content (PRD §2.1); 38 today. */
export const ROW_COUNT = priceCategories.reduce(
  (count, category) => count + category.items.length,
  0,
);

/**
 * CLS on a cold load: after hydration, fonts and two frames, the layout-shift
 * observer keeps listening this long. It is an observation window for late
 * shifts (effects, late font swaps), not a readiness wait: nothing is
 * expected to happen in it.
 */
export const CLS_WINDOW_MS = 500;

/**
 * Without JavaScript (K1, L2; DS §7.6, brief §4.4): 24 px from each panel's
 * h3 to its content, 48 px between panels; 1 px either way for sub-pixel
 * layout.
 */
export const NOJS_HEADING_GAP_PX = 24;
export const NOJS_PANEL_GAP_PX = 48;
export const SPACING_TOLERANCE_PX = 1;

/**
 * The dot leader (DS §7.7; `@utility leader` in `app/globals.css`): 4 px
 * tiles with a 2 px dot centred in each, so the first dot starts 1 px into
 * the leader box and ends 3 px into it; at least 16 px long.
 */
export const LEADER = {
  tile: 4,
  dot: 2,
  inset: 1,
  firstDotEnd: 3,
  minLength: 16,
} as const;

/**
 * G2: a section anchor lands with the section's top at the sticky header's
 * height + 16 px (brief §4, PRD §10, 17 Dec, R3). Sub-pixel layout gives
 * 88.31 px at 1440 (72 + 16) on the T2.3 build, so 1 px either way.
 */
export const LANDING_OFFSET_PX = 16;
export const LANDING_TOLERANCE_PX = 1;

/**
 * How far a section's top is from where its anchor should land: 16 px below
 * the part of the header that covers the page (F1.1; DS §7.16). A header that
 * scrolls away covers nothing.
 */
export function landingError(id: string): number {
  const header = document.querySelector("header")!.getBoundingClientRect();
  const { top } = document.getElementById(id)!.getBoundingClientRect();
  // 16 is LANDING_OFFSET_PX; this function runs in the page.
  return Math.abs(top - Math.max(0, header.bottom) - 16);
}

/** Waits for the web fonts, so geometry is measured on the final text. */
export async function fontsReady(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

export type PricesState = {
  hash: string;
  /** `#prices` top edge in the viewport, px. */
  top: number;
  /** Where G2 wants it: the header's height + 16 px. */
  want: number;
  scrollX: number;
  /** Ids of tabs with aria-selected="true". */
  selected: string[];
  /** Ids of tabs with tabIndex 0. */
  tabbable: string[];
  /** Ids of panels that are rendered (display is not none). */
  visible: string[];
  /** id of the focused element, or its tag name. */
  focus: string;
};

/** Reads the Prices tab state and the section's position in one go. */
export function pricesState(page: Page): Promise<PricesState> {
  return page.evaluate((offset) => {
    const header = document.querySelector("header")!.getBoundingClientRect();
    const tabs = [...document.querySelectorAll('#prices [role="tab"]')];
    const strip = (id: string) => id.replace(/^prices-(tab|panel)-/, "");
    const active = document.activeElement;
    return {
      hash: location.hash,
      top: document.getElementById("prices")!.getBoundingClientRect().top,
      want: header.height + offset,
      scrollX: window.scrollX,
      selected: tabs
        .filter((tab) => tab.getAttribute("aria-selected") === "true")
        .map((tab) => strip(tab.id)),
      tabbable: tabs
        .filter((tab) => (tab as HTMLElement).tabIndex === 0)
        .map((tab) => strip(tab.id)),
      visible: [...document.querySelectorAll('#prices [role="tabpanel"]')]
        .filter((panel) => getComputedStyle(panel).display !== "none")
        .map((panel) => strip(panel.id)),
      focus: active?.id || active?.tagName || "",
    };
  }, LANDING_OFFSET_PX);
}

/** True when `#prices` sits at the header's height + 16 px (G2). */
export function landed(state: PricesState): boolean {
  return Math.abs(state.top - state.want) <= LANDING_TOLERANCE_PX;
}

/** Scrolls to the top instantly and waits a frame, so each click starts fresh. */
export async function toTop(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        requestAnimationFrame(() => resolve());
      }),
  );
}

/**
 * The one accepted axe finding (PRD §10, 20 Dec, R1; 21 Dec, K9): the rule
 * `label-content-name-mismatch` on the Services row links, which are
 * `a[data-prices-tab]`. It is waived for those elements only: every other
 * rule still runs on them, and the rule still runs on every other element.
 * Never add to this list without a decision in PRD §10.
 */
export const AXE_WAIVER = {
  rule: "label-content-name-mismatch",
  selector: "a[data-prices-tab]",
} as const;

export type AxeFinding = { rule: string; impact: string; targets: string[] };

export type AxeReport = {
  /** Violations left after the R1 waiver: must be empty. */
  violations: AxeFinding[];
  /** Targets the waiver removed, for the report. */
  waived: string[];
  /**
   * What axe could not decide ("incomplete"), for example contrast over a
   * translucent background. Not a pass: a test must measure these itself.
   */
  incomplete: AxeFinding[];
};

/**
 * Runs axe with its default rule set (every rule not tagged experimental,
 * best practices included) and applies the R1 waiver node by node.
 *
 * axe skips transparent elements without a word, so a block that still waits
 * for its reveal (J20) would pass unseen. The scan therefore waits for motion to
 * end and refuses to run while such a block is in its scope: `revealAll` first.
 */
export async function axeScan(
  page: Page,
  include?: string,
): Promise<AxeReport> {
  await settled(page);
  const waiting = await page
    .locator(include ?? "body")
    .locator('[data-reveal][data-motion="wait"]')
    .count();
  if (waiting > 0) {
    throw new Error(`axeScan: ${waiting} blocks wait for their reveal`);
  }
  let builder = new AxeBuilder({ page });
  if (include) builder = builder.include(include);
  const results = await builder.analyze();

  const violations: AxeFinding[] = [];
  const waived: string[] = [];
  for (const violation of results.violations) {
    const kept: string[] = [];
    for (const node of violation.nodes) {
      const target = node.target.map(String).join(" ");
      // A plain selector (no iframe or shadow path) that names an element
      // matching the waiver selector.
      const isWaived =
        violation.id === AXE_WAIVER.rule &&
        node.target.length === 1 &&
        (await page.evaluate(
          ([selector, waiver]) =>
            document.querySelector(selector)?.matches(waiver) ?? false,
          [String(node.target[0]), AXE_WAIVER.selector] as const,
        ));
      if (isWaived) waived.push(target);
      else kept.push(target);
    }
    if (kept.length > 0) {
      violations.push({
        rule: violation.id,
        impact: violation.impact ?? "",
        targets: kept,
      });
    }
  }
  const incomplete = results.incomplete.map((finding) => ({
    rule: finding.id,
    impact: finding.impact ?? "",
    targets: finding.nodes.map((node) => node.target.map(String).join(" ")),
  }));
  return { violations, waived, incomplete };
}

/**
 * The header's island (`HeaderState`, T2.12) sets `data-scrolled` once it has
 * hydrated. It is the only island on the 404.
 */
export const HEADER_PROBE = "header[data-header][data-scrolled]";

/**
 * One selector per client island on the page (Tech §2), naming the
 * interactive elements React hydrates. Add a line here when a task adds an
 * island: `waitForHydration` then waits for it everywhere.
 * - Header: `HEADER_PROBE` (T2.12).
 * - Prices: the `Tabs` buttons (T2.3).
 * - Offers: the `BundleCalculator` toggles, its `data-bundle-toggle` hook
 *   (T2.4, PRD §10, 21 Dec, S14).
 * - Gallery: the `Lightbox` `<dialog>`, in the static HTML (T2.5, Tech §2).
 * - Shade studio: the `LookButton`s, their `data-look-option` hook (T2.6,
 *   PRD §10, 24 Dec, J3), the hand's photo, which the client renders once it
 *   has read the URL (T2.6c, J24), and the `BottleStage` niche, in the static HTML
 *   empty (T4.4, Tech §6).
 * - Visit: the `VisitStatus` line, in the static HTML empty (T2.10, F6.3).
 * - Hero: the `HeroVideo` wrapper, in the static HTML empty (T4.2, F12).
 * - Motion: `OnView` draws nothing; it marks `<body>` once it has decided
 *   which blocks wait for their reveal (T4.1, PRD §10, 28 Dec, J20).
 */
export const HYDRATION_PROBES = [
  HEADER_PROBE,
  '#prices [role="tab"]',
  "#offers [data-bundle-toggle]",
  "#gallery dialog[data-lightbox]",
  "#shade-studio [data-look-option]",
  "#shade-studio [data-hand] img",
  "#shade-studio [data-bottle-niche]",
  "#visit [data-visit-status]",
  "[data-hero-media] [data-hero-video]",
  "body[data-on-view]",
] as const;

/**
 * Waits until React has hydrated every island in `probes`: each selector
 * matches at least one element and every match carries React's fiber key.
 * A probe that matches nothing is a failure, not a skip, so a removed or
 * renamed island times out here instead of passing unhydrated.
 * The `__react*` key prefix is a React internal: if a React upgrade renames
 * it, every test times out here, and this probe needs updating.
 */
export async function waitForHydration(
  page: Page,
  probes: readonly string[] = HYDRATION_PROBES,
): Promise<void> {
  await page.waitForFunction(
    (selectors) =>
      selectors.every((selector) => {
        const elements = [...document.querySelectorAll(selector)];
        return (
          elements.length > 0 &&
          elements.every((el) =>
            Object.keys(el).some((key) => key.startsWith("__react")),
          )
        );
      }),
    probes,
  );
}

/**
 * Opens `path` and waits until React has hydrated every client island
 * (`HYDRATION_PROBES`: the header, the Prices tabs, the Offers toggles, the Gallery's
 * Lightbox, the Shade studio's buttons and niche and the Visit status), the fonts are in and two frames have painted. See `waitForHydration` for the
 * `__react*` caveat.
 * A Services row clicked before hydration only scrolls (PRD §10, 21 Dec,
 * known limit), an Offers toggle clicked before hydration does nothing and a
 * Gallery plate clicked before hydration opens the image file, a Shade studio button
 * clicked before hydration does nothing, so every behaviour test starts here.
 */
export async function gotoHydrated(
  page: Page,
  path = "/",
  probes: readonly string[] = HYDRATION_PROBES,
): Promise<void> {
  await page.goto(path);
  await waitForHydration(page, probes);
  await fontsReady(page);
  await nextFrames(page);
}

/** The computed `rgb()` of a palette token, for example "magenta-600". */
export function tokenColour(page: Page, name: string): Promise<string> {
  return page.evaluate((value) => {
    const probe = document.body.appendChild(document.createElement("i"));
    // Without the token the probe would inherit a real colour and pass.
    if (!getComputedStyle(probe).getPropertyValue(`--color-${value}`)) {
      throw new Error(`no token --color-${value}`);
    }
    probe.style.color = `var(--color-${value})`;
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  }, name);
}

/** Forced colours on a dark system theme, for `page.emulateMedia`. */
export const FORCED_DARK = {
  forcedColors: "active",
  colorScheme: "dark",
} as const;

/** The computed `rgb()` of a CSS system colour, for example "CanvasText". */
export function systemColour(page: Page, name: string): Promise<string> {
  return page.evaluate((value) => {
    const probe = document.body.appendChild(document.createElement("i"));
    probe.style.color = value;
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  }, name);
}

/** A route that does not exist: the host answers with `out/404.html` (F9.1). */
export const UNKNOWN_ROUTE = "/no-such-page/";

/** Opens the 404 and waits for its one island. */
export const gotoNotFound = (page: Page, path: string = UNKNOWN_ROUTE) =>
  gotoHydrated(page, path, [HEADER_PROBE]);

/** The visitor's text size, as a percentage of the browser default. */
export async function enlargeText(page: Page, percent: number): Promise<void> {
  await page.addStyleTag({ content: `html { font-size: ${percent}% }` });
}

/** Visible elements past the right edge that no overflow-clipping ancestor contains. */
export function overflowing(): {
  docWidth: number;
  viewport: number;
  out: string[];
} {
  const vw = document.documentElement.clientWidth;
  const clips = (el: Element) => {
    const x = getComputedStyle(el).overflowX;
    return x === "hidden" || x === "clip" || x === "auto" || x === "scroll";
  };
  const out: string[] = [];
  for (const el of document.body.querySelectorAll("*")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || r.right <= vw + 0.5) continue;
    let clipped = false;
    for (
      let p = el.parentElement;
      p && p !== document.body;
      p = p.parentElement
    ) {
      if (clips(p) && p.getBoundingClientRect().right <= vw + 0.5) {
        clipped = true;
        break;
      }
    }
    if (!clipped) {
      out.push(
        `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)} right=${r.right}`,
      );
    }
  }
  return { docWidth: document.documentElement.scrollWidth, viewport: vw, out };
}

/** Resolves after `count` animation frames. */
export async function nextFrames(page: Page, count = 2): Promise<void> {
  await page.evaluate(
    (n) =>
      new Promise<void>((resolve) => {
        const step = (left: number) =>
          left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1));
        step(n);
      }),
    count,
  );
}

/**
 * Waits until the motion that is under way has ended (J20): reveals, draw-ons,
 * colour changes, fades and hover moves. For tests that measure the end state;
 * motion itself is measured in `motion.spec.ts`. The three frames let an
 * observer that has just seen something come into view start its motion first.
 * It waits for the browser's own list of animations, never for a fixed time.
 */
export async function settled(page: Page): Promise<void> {
  await nextFrames(page, 3);
  await page.waitForFunction(
    () =>
      !document.querySelector('[data-motion="run"]') &&
      document
        .getAnimations()
        .every(({ playState }) => playState !== "running"),
  );
}

/**
 * Reveals every block and icon, as a visitor who has scrolled to the end and
 * back up has seen them (J20): below the first screen they wait, transparent,
 * until they come into view. For tests that look at the whole page at once.
 */
export async function revealAll(page: Page): Promise<void> {
  await page.evaluate(() =>
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "instant",
    }),
  );
  await page.waitForFunction(() => !document.querySelector("[data-motion]"));
  await toTop(page);
  await settled(page);
}

/**
 * Loads the page as a browser without JavaScript renders it, but with
 * scripting still on so axe can run: the Next.js chunks are blocked (no
 * hydration) and the build's own `@media (scripting: none)` rules are copied
 * out of their media block into a style element. Nothing is typed by hand.
 * Returns how many rules were applied, so a test can insist on more than 0.
 */
export async function gotoNoJsMarkup(page: Page, path = "/"): Promise<number> {
  await page.route(/\/_next\/static\/.*\.js(\?.*)?$/, (route) => route.abort());
  await page.goto(path);
  await fontsReady(page);
  return page.evaluate(() => {
    const rules: string[] = [];
    const collect = (list: CSSRuleList) => {
      for (const rule of list) {
        if (
          rule instanceof CSSMediaRule &&
          /scripting:\s*none/.test(rule.conditionText)
        ) {
          for (const inner of rule.cssRules) rules.push(inner.cssText);
        } else if ("cssRules" in rule) {
          collect((rule as CSSGroupingRule).cssRules);
        }
      }
    };
    for (const sheet of document.styleSheets) collect(sheet.cssRules);
    const style = document.createElement("style");
    style.textContent = rules.join("\n");
    document.head.append(style);
    return rules.length;
  });
}
