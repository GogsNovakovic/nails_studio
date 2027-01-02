import { expect, type Page } from "@playwright/test";
import sharp from "sharp";

import { nailLight, type LightStop } from "@/content/shades";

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
 *
 * Chromium paints an SVG box from a whole CSS pixel, while its matrix keeps the
 * fraction: up to half a pixel off, which on a phone is most of a unit of the
 * nail frame and more than the metal's gradient allows. The points are where
 * the nail is painted.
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
  const at = frame[0].getBoundingClientRect();
  const snap = {
    x: Math.round(at.left) - at.left,
    y: Math.round(at.top) - at.top,
  };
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
      return { x: p.x + snap.x - r.left, y: p.y + snap.y - r.top };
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
 * the motion has ended, from a screenshot of the viewport. Returns one list per
 * point, thumb to little. With `bare` the nails are left out: the skin, or the
 * page, under each point.
 */
export async function paintedAt(
  page: Page,
  points: Point[],
  { bare = false } = {},
): Promise<Rgb[][]> {
  const hand = page.locator(`${SECTION} [data-hand]`);
  await hand.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  // The nails show once the photo of the hand has loaded (J24).
  await expect(hand.locator("[data-photo]")).toHaveCount(1);
  // The colour is brushed on (J20): read it once it is dry.
  await settled(page);
  const { box, nails } = await hand.evaluate(nailPoints, { points });
  // The viewport, not the element: an element screenshot starts on a whole
  // pixel, up to 1 px off the hand's own fractional position.
  const png = await page.screenshot({
    style: `header, [data-bottombar]${bare ? ", [data-hand] svg" : ""} { visibility: hidden !important; }`,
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

/**
 * On the centre line near the cuticle, where no light or shade of DS §3.3 (J24)
 * reaches: the polish is its plain colour here.
 */
export const BASE: Point = { x: 24, y: 33 };
/**
 * Inside the French tip on all three shapes (smile centres 15.6 to 18.5). The
 * shading at the tip has barely begun here: ink at 3%.
 */
export const TIP: Point = { x: 25, y: 14.6 };

/** `over` at `opacity` on `under`. */
export const mix = (under: Rgb, over: Rgb, opacity: number): Rgb => {
  const at = (i: 0 | 1 | 2) => under[i] + (over[i] - under[i]) * opacity;
  return [at(0), at(1), at(2)];
};

/** A gradient's value at `offset`; `colour` is its colour if it has several. */
export function stopAt<T extends LightStop>(
  stops: readonly T[],
  offset: number,
  colour: (stop: T) => Rgb = () => [0, 0, 0],
): { opacity: number; colour: Rgb } {
  const next = Math.max(
    1,
    stops.findIndex((stop) => stop.offset >= offset),
  );
  const [a, b] = [stops[next - 1], stops[next]];
  const share = (offset - a.offset) / (b.offset - a.offset);
  return {
    opacity: a.opacity + (b.opacity - a.opacity) * share,
    colour: mix(colour(a), colour(b), share),
  };
}

/** Where a point lies across the nail (wall to wall) and along it (DS §3.3). */
const across = ({ x }: Point) => (x - 15) / 18;
const along = ({ y }: Point) => (43 - y) / 37;

/** `colour` under the shared shading at `point`; `ink` is the ink-900 token. */
export function shaded(colour: Rgb, point: Point, ink: Rgb): Rgb {
  const { shading } = nailLight;
  return mix(
    mix(colour, ink, stopAt(shading.across, across(point)).opacity),
    ink,
    stopAt(shading.along, along(point)).opacity,
  );
}

/** `colour` under the shading and the metal overlay of chrome at `point`. */
export function metallic(colour: Rgb, point: Point, ink: Rgb): Rgb {
  const light = rgb(nailLight.light);
  const metal = stopAt(nailLight.metal, across(point), (stop) =>
    stop.colour === "ink" ? ink : light,
  );
  return mix(shaded(colour, point, ink), metal.colour, metal.opacity);
}
