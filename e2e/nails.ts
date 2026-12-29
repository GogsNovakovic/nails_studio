import { expect, type Page } from "@playwright/test";
import sharp from "sharp";

import { settled } from "./helpers";

/**
 * Reads the painted nails of the Shade studio hand (T2.6, T4.1) from single
 * points inside the nails, far from any edge or text, so the result does not
 * depend on the platform's fonts. For `shade-studio.spec.ts` and
 * `motion.spec.ts`.
 */

export const SECTION = "#shade-studio";
export const FINGERS = 5;

/** Per channel, for a point inside a flat fill. */
export const COLOUR_TOLERANCE = 8;

export type Point = { x: number; y: number };
export type NailBoxes = {
  box: { left: number; top: number; right: number; bottom: number };
  /** Per finger, `points` (nail frame) as positions inside the hand's box. */
  nails: Record<string, Point[]>;
};

/**
 * Where points of the 48 × 48 nail frame land on screen for all five nails,
 * through the visible frame's matrix and each nail's own transform. With a
 * path instead of points, 120 points along that outline.
 */
export function nailPoints(
  hand: Element,
  { points, path }: { points?: Point[]; path?: string },
): NailBoxes {
  const frame = [
    ...hand.querySelectorAll<SVGSVGElement>("svg[viewBox]"),
  ].filter((svg) => getComputedStyle(svg).display !== "none");
  if (frame.length !== 1) throw new Error(`${frame.length} visible frames`);
  const use = frame[0].querySelector("use")!;
  const toScreen = use.getScreenCTM()!;
  let source = points ?? [];
  if (path) {
    const outline = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "path",
    );
    outline.setAttribute("d", path);
    const length = outline.getTotalLength();
    source = Array.from({ length: 120 }, (_, i) => {
      const { x, y } = outline.getPointAtLength((length * i) / 120);
      return { x, y };
    });
  }
  const r = hand.getBoundingClientRect();
  const nails: Record<string, Point[]> = {};
  for (const nail of hand.querySelectorAll<SVGUseElement>("[data-nail]")) {
    const place = nail.transform.baseVal.consolidate()!.matrix;
    nails[nail.dataset.nail!] = source.map(({ x, y }) => {
      const p = new DOMPoint(x, y)
        .matrixTransform(DOMMatrix.fromMatrix(place))
        .matrixTransform(toScreen);
      return { x: p.x - r.left, y: p.y - r.top };
    });
  }
  return {
    box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
    nails,
  };
}

export type Rgb = readonly [number, number, number];
export const rgb = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];
export const distance = (a: Rgb, b: Rgb) =>
  Math.max(...a.map((channel, i) => Math.abs(channel - b[i])));

/**
 * The painted colour at `points` (nail frame) on each of the five nails once
 * the motion has ended, from a screenshot of the viewport. Returns one list per point, thumb to little.
 */
export async function paintedAt(page: Page, points: Point[]): Promise<Rgb[][]> {
  const hand = page.locator(`${SECTION} [data-hand]`);
  await hand.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  // The colour is brushed on (J20): read it once it is dry.
  await settled(page);
  const { box, nails } = await hand.evaluate(nailPoints, { points });
  // The viewport, not the element: an element screenshot starts on a whole
  // pixel, up to 1 px off the hand's own fractional position.
  const png = await page.screenshot({
    style: "header, [data-bottombar] { visibility: hidden !important; }",
  });
  const { data, info } = await sharp(png)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const scale = info.width / page.viewportSize()!.width;
  const fingers = Object.values(nails);
  expect(fingers).toHaveLength(FINGERS);
  return points.map((_, i) =>
    fingers.map((nail) => {
      const x = Math.floor((box.left + nail[i].x) * scale);
      const y = Math.floor((box.top + nail[i].y) * scale);
      const at = (y * info.width + x) * info.channels;
      return [data[at], data[at + 1], data[at + 2]] as const;
    }),
  );
}

/** Flat polish near the cuticle, left of the gloss highlight. */
export const BASE: Point = { x: 20, y: 34 };
/** Inside the French tip on all three shapes (smile centres 15.6 to 18.5). */
export const TIP: Point = { x: 24, y: 12 };
