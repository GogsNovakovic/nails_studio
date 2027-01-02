import { Fragment } from "react";

import { NAIL_FRAME, NAIL_SHAPES } from "@/components/icons/nail-shapes";
import {
  handFinishes,
  nailLight,
  shapes,
  type LightStop,
  type ShapeId,
} from "@/content/shades";

import { HandPhoto } from "./NailHand";

/**
 * The hand (F10.1 to F10.3, F10.11; DS §3.3; brief §4.7; Tech §6; PRD §10,
 * 30 Dec, J24): a photo in the chosen skin tone (`HandPhoto`) with five drawn
 * nails over it. Server-rendered and `aria-hidden`: the pickers and the summary
 * carry the meaning.
 *
 * - One nail holds every shape and finish. Selectors such as
 *   `[data-shape] .x` do not match inside `<use>`, so inherited variables pick
 *   the visible layers: `NailHand` sets the look, `app/globals.css` turns
 *   `data-nail-shape` and `data-nail-layer` on. The gradients read the shade's
 *   variables, so this stays inside the `NailHand` wrapper.
 * - A new colour is painted twice in parallel (DS §3.3; F10.1): the layers
 *   themselves change over 400 ms (the stops of the "coat" gradients), and
 *   over them the "brush" layer, already in the new colour, is uncovered from
 *   cuticle to tip in 500 ms by a mask with one thick stroke (`data-brush`).
 *   At rest the mask is empty. The motion is in `app/globals.css`.
 * - Light and shade (`nailLight`) lie over the polish and the brush, the shadow
 *   under them. Soft edges are stacks of a few see-through shapes, never an SVG
 *   filter: filters inside `<use>` are fragile and slow in WebKit.
 * - Two frames, each as large as the box allows: 607 × 400 from 768 px, left
 *   aligned, where the photo runs on to the box's right edge; below 768 px
 *   140 × 220, fingers up, widened to 172 so that the thumb and the little
 *   finger are inside it and a 320 px phone shrinks the hand instead of cutting
 *   a nail. The photo's files are cropped to these frames, so photo and nails
 *   share one box (`scripts/optimize-images.mjs`).
 * - From 768 px a mask on the box fades the wrist out before its right edge.
 *   Below 1024 px the box stops at 552 px, the photo's width at that height.
 *
 * Hooks: `data-hand`, `data-nail`, `data-nail-shape`, `data-nail-layer`,
 * `data-coat`, `data-brush`, and `data-photo` on the photo.
 */

/**
 * Cuticle position (in the 1024 × 1536 photo), finger angle and size. Index,
 * ring and little are moved 2 to 3 px across the finger from the mock-up, so the
 * skin on both sides is even (DS §3.3).
 */
const NAILS = [
  { finger: "thumb", x: 832, y: 675.4, angle: 15.5, scale: "3.85 3.5" },
  { finger: "index", x: 661.1, y: 241.4, angle: 3, scale: "3.5 3.35" },
  { finger: "middle", x: 500.5, y: 170.5, angle: 0, scale: "3.62 3.4" },
  { finger: "ring", x: 351.8, y: 242, angle: -1, scale: "3.16 3.1" },
  { finger: "little", x: 188, y: 427.4, angle: -3, scale: "2.62 2.65" },
] as const;

/**
 * From the photo's pixels to each frame. They mirror the crops in
 * `scripts/optimize-images.mjs`: 820 px across the fingers fill the 400 units,
 * 978 px along them the 220.
 */
const LYING = `scale(${400 / 820}) translate(-12 941) rotate(-90)`;
const UPRIGHT = `scale(${220 / 978}) translate(-146 9)`;

/** The y of each outline's tip that the recipes measure from (DS §3.3). */
const TIP_Y: Record<ShapeId, number> = { almond: 5, coffin: 7, square: 9 };
const CUTICLE = NAIL_FRAME.cuticle;

const round = (value: number, digits: number) => Number(value.toFixed(digits));

/** End points of the cat-eye gradient: across the band's thickness (DS §3.3). */
function bandLine(shape: ShapeId) {
  const { bandLength, bandAngleDeg, restFromTip } = handFinishes["cat-eye"];
  const length = CUTICLE.y - TIP_Y[shape];
  const centre = TIP_Y[shape] + restFromTip * length;
  const half = (bandLength * length) / 2;
  const angle = (bandAngleDeg * Math.PI) / 180;
  const dx = half * Math.sin(angle);
  const dy = half * Math.cos(angle);
  return {
    x1: round(CUTICLE.x - dx, 2),
    y1: round(centre - dy, 2),
    x2: round(CUTICLE.x + dx, 2),
    y2: round(centre + dy, 2),
  };
}

/** The French tip's clip: everything above the smile curve (DS §3.3). */
function smileClip(shape: ShapeId) {
  const length = CUTICLE.y - TIP_Y[shape];
  const centre = CUTICLE.y - handFinishes.french.smileFromCuticle * length;
  const wing = round(centre + 5.5, 1);
  return `M12 0H36V${wing}Q24 ${round(centre - 5.5, 1)} 12 ${wing}Z`;
}

const CHROME_COLOURS = {
  highlight: "var(--nail-highlight)",
  hex: "var(--nail-color)",
  shadow: "var(--nail-shadow)",
} as const;

const INK = "var(--color-ink-900)";
const LIGHT = nailLight.light;

/** Share of a blurred edge's colour left `distance` past the edge. */
const fade = (distance: number, softness: number) =>
  1 / (1 + Math.exp((1.7 * distance) / softness));

/**
 * A soft edge without a filter: shapes that reach `at` units past the edge (a
 * negative `at` stops short of it), widest first, and the opacity that makes
 * them add up to the shape blurred by `softness`. `half` is half the shape's
 * width, `paint` the usual opacity of its own paint.
 */
function softLayers(
  { opacity = 1, softness }: { opacity?: number; softness: number },
  half: number,
  reach: readonly number[],
  paint = 1,
) {
  let below = 0;
  return reach.map((at, i) => {
    const next = reach[i + 1] ?? 2 * at - reach[i - 1];
    const middle = (at + Math.max(next, -half)) / 2;
    const sum =
      paint *
      opacity *
      (fade(middle, softness) - fade(middle + 2 * half, softness));
    const own = (1 - (1 - sum) / (1 - below)) / paint;
    below = sum;
    return { at: round(at, 2), opacity: round(own, 3) };
  });
}

/** Under the nail: the outline, moved and grown by scaling it. */
const SHADOW = softLayers(
  nailLight.shadow,
  NAIL_FRAME.width / 2,
  [1.9, 1.3, 0.7, 0.1, -0.5],
);
function shadowPlace(shape: ShapeId, at: number) {
  const { x } = CUTICLE;
  const length = CUTICLE.y - TIP_Y[shape];
  const y = CUTICLE.y - length / 2;
  const across = round(1 + (2 * at) / NAIL_FRAME.width, 3);
  const along = round(1 + (2 * at) / length, 3);
  const { shadow } = nailLight;
  return `translate(${x + shadow.x} ${y + shadow.y}) scale(${across} ${along}) translate(-${x} -${y})`;
}

/** The reflection (DS §3.3), `at` units wider on every side, its ends rounded. */
const REFLECTION = softLayers(
  nailLight.reflection,
  1,
  [0.9, 0.5, 0.1, -0.3, -0.75],
  0.65,
);
function reflection(at: number) {
  const left = (x: number) => round(x - at, 2);
  const right = (x: number) => round(x + at, 2);
  const top = round(12.85 - 2 * at, 2);
  const foot = round(36.9 + 2 * at, 2);
  return `M${left(18.6)} 35.5C${left(18)} 29 ${left(18.4)} 21 ${left(21.4)} 14Q22.5 ${top} ${right(23)} 14.7C${right(20.9)} 21.5 ${right(20.6)} 29 ${right(21)} 35.9Q19.8 ${foot} ${left(18.6)} 35.5Z`;
}

/** Soft lines: one path, stroked at each width. */
const GLOW = {
  d: "M29.6 35C30 29 29.4 22 27.6 16",
  half: nailLight.glow.width / 2,
  layers: softLayers(
    nailLight.glow,
    nailLight.glow.width / 2,
    [2.2, 1.3, 0.5, -0.2],
  ),
};
const CUTICLE_LIGHT = {
  d: "M15.6 37.8C16 40.7 19.4 42.4 24 42.4C28.6 42.4 32 40.7 32.4 37.8",
  half: nailLight.cuticle.width / 2,
  layers: softLayers(
    nailLight.cuticle,
    nailLight.cuticle.width / 2,
    [0.9, 0.5, 0.15],
  ),
};
const softLine = ({ d, half, layers }: typeof GLOW) =>
  layers.map(({ at, opacity }) => (
    <path
      key={at}
      d={d}
      fill="none"
      stroke={LIGHT}
      strokeWidth={round(2 * (half + at), 2)}
      strokeOpacity={opacity}
      strokeLinecap="round"
    />
  ));

const inkStops = (stops: readonly LightStop[]) =>
  stops.map(({ offset, opacity }) => (
    <stop
      key={offset}
      offset={offset}
      stopOpacity={opacity}
      style={{ stopColor: INK }}
    />
  ));

/** A gradient's ends on the nail: wall to wall, or cuticle to `y2`. */
const ACROSS = {
  gradientUnits: "userSpaceOnUse",
  x1: CUTICLE.x - NAIL_FRAME.width / 2,
  y1: 0,
  x2: CUTICLE.x + NAIL_FRAME.width / 2,
  y2: 0,
} as const;
const along = (y1: number, y2: number) =>
  ({ gradientUnits: "userSpaceOnUse", x1: 0, y1, x2: 0, y2 }) as const;

/**
 * Every colour of the shade is a gradient, also the flat French tip, because
 * browsers animate a gradient's stops everywhere but not a fill inside a
 * <use>. Each exists twice: "coat" changes over 400 ms, "brush" at once.
 */
const COATS = ["coat", "brush"] as const;

/**
 * The brush stroke, in the nail's frame: 26 units wide with a round end, along
 * the nail. It starts with its end on the cuticle and stops when the corners
 * of the widest tip are covered.
 */
const BRUSH = { d: "M24 56V8", width: 26 } as const;

type HandArtProps = {
  /** Prefix of the SVG ids, so they stay unique on the page. */
  idPrefix: string;
  className?: string;
};

export function HandArt({ idPrefix, className }: HandArtProps) {
  const id = (name: string) => `${idPrefix}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;

  return (
    <div
      aria-hidden="true"
      data-hand=""
      className={[
        "relative overflow-hidden",
        "[container-type:size] md:max-lg:max-w-[552px]",
        "md:mask-[linear-gradient(to_right,var(--color-cream-100)_89.5%,transparent)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Always rendered: gradients inside display: none do not paint. */}
      <svg width="0" height="0" className="absolute">
        <defs>
          {COATS.map((coat) => (
            <Fragment key={coat}>
              <linearGradient
                id={id(`${coat}-polish`)}
                data-coat={coat}
                {...along(CUTICLE.y, TIP_Y.almond)}
              >
                <stop
                  style={{ stopColor: "var(--nail-from, var(--nail-color))" }}
                />
                <stop offset="1" style={{ stopColor: "var(--nail-color)" }} />
              </linearGradient>
              <linearGradient id={id(`${coat}-tip`)} data-coat={coat}>
                <stop style={{ stopColor: "var(--nail-color)" }} />
              </linearGradient>
              <linearGradient
                id={id(`${coat}-chrome`)}
                data-coat={coat}
                {...ACROSS}
              >
                {handFinishes.chrome.stops.map(({ offset, colour }) => (
                  <stop
                    key={offset}
                    offset={offset}
                    style={{ stopColor: CHROME_COLOURS[colour] }}
                  />
                ))}
              </linearGradient>
            </Fragment>
          ))}
          <mask
            id={id("brush")}
            maskUnits="userSpaceOnUse"
            x="12"
            y="0"
            width="24"
            height="48"
            style={{ maskType: "alpha" }}
          >
            <path
              data-brush=""
              d={BRUSH.d}
              pathLength={1}
              fill="none"
              stroke="currentColor"
              strokeWidth={BRUSH.width}
              strokeLinecap="round"
              strokeDasharray="1 2"
              strokeDashoffset="1.001"
            />
          </mask>
          {shapes.map((shape) => (
            <linearGradient
              key={shape.id}
              id={id(`band-${shape.id}`)}
              data-coat="coat"
              gradientUnits="userSpaceOnUse"
              {...bandLine(shape.id)}
            >
              {handFinishes["cat-eye"].bandStops.map(({ offset, opacity }) => (
                <stop
                  key={offset}
                  offset={round(offset, 3)}
                  stopOpacity={opacity}
                  style={{ stopColor: "var(--nail-band)" }}
                />
              ))}
            </linearGradient>
          ))}
          {shapes.map((shape) => (
            <Fragment key={shape.id}>
              <clipPath id={id(`tip-${shape.id}`)}>
                <path d={smileClip(shape.id)} />
              </clipPath>
              <clipPath id={id(`outline-${shape.id}`)}>
                <path d={NAIL_SHAPES[shape.id]} />
              </clipPath>
            </Fragment>
          ))}
          <linearGradient id={id("across")} {...ACROSS}>
            {inkStops(nailLight.shading.across)}
          </linearGradient>
          <linearGradient id={id("along")} {...along(CUTICLE.y, 6)}>
            {inkStops(nailLight.shading.along)}
          </linearGradient>
          <linearGradient id={id("reflection")} {...along(38, 9)}>
            {nailLight.reflection.stops.map(({ offset, opacity }) => (
              <stop
                key={offset}
                offset={offset}
                stopColor={LIGHT}
                stopOpacity={opacity}
              />
            ))}
          </linearGradient>
          <linearGradient id={id("metal-across")} {...ACROSS}>
            {nailLight.metal.map(({ offset, colour, opacity }) => (
              <stop
                key={offset}
                offset={offset}
                stopOpacity={opacity}
                style={{ stopColor: colour === "ink" ? INK : LIGHT }}
              />
            ))}
          </linearGradient>
          {/*
           * Safari draws a steep gradient at a small angle in steps, seen as
           * streaks across the metal. A pattern is painted upright first and
           * turned with the finger as a picture, so it stays smooth.
           */}
          <pattern
            id={id("metal")}
            patternUnits="userSpaceOnUse"
            width="48"
            height="48"
          >
            <rect width="48" height="48" fill={url("metal-across")} />
          </pattern>
          <linearGradient id={id("base")} {...along(CUTICLE.y, 22)}>
            {nailLight.frenchBase.map(({ offset, colour, opacity }) => (
              <stop
                key={offset}
                offset={offset}
                stopColor={colour}
                stopOpacity={opacity}
              />
            ))}
          </linearGradient>

          <g id={id("nail")}>
            {shapes.map((shape) => {
              const d = NAIL_SHAPES[shape.id];
              return (
                <g key={shape.id} data-nail-shape={shape.id}>
                  <g data-nail-layer="drop" style={{ fill: INK }}>
                    {SHADOW.map(({ at, opacity }) => (
                      <path
                        key={at}
                        fillOpacity={opacity}
                        transform={shadowPlace(shape.id, at)}
                        d={d}
                      />
                    ))}
                  </g>
                  <path
                    data-nail-layer="polish"
                    fill={url("coat-polish")}
                    d={d}
                  />
                  <path
                    data-nail-layer="chrome"
                    fill={url("coat-chrome")}
                    d={d}
                  />
                  <g data-nail-layer="french">
                    <path fill={url("base")} d={d} />
                    <path
                      fill={url("coat-tip")}
                      clipPath={url(`tip-${shape.id}`)}
                      d={d}
                    />
                  </g>
                  <g data-nail-layer="brush" mask={url("brush")}>
                    <path
                      data-nail-layer="polish"
                      fill={url("brush-polish")}
                      d={d}
                    />
                    <path
                      data-nail-layer="chrome"
                      fill={url("brush-chrome")}
                      d={d}
                    />
                    <path
                      data-nail-layer="french"
                      fill={url("brush-tip")}
                      clipPath={url(`tip-${shape.id}`)}
                      d={d}
                    />
                  </g>
                  <path
                    data-nail-layer="cat-eye"
                    fill={url(`band-${shape.id}`)}
                    d={d}
                  />
                  <g data-nail-layer="shading">
                    <path fill={url("across")} d={d} />
                    <path fill={url("along")} d={d} />
                  </g>
                  <path data-nail-layer="chrome" fill={url("metal")} d={d} />
                  <g clipPath={url(`outline-${shape.id}`)}>
                    <g data-nail-layer="shine" fill={url("reflection")}>
                      {REFLECTION.map(({ at, opacity }) => (
                        <path
                          key={at}
                          fillOpacity={opacity}
                          d={reflection(at)}
                        />
                      ))}
                    </g>
                    <g data-nail-layer="gloss">{softLine(GLOW)}</g>
                    {softLine(CUTICLE_LIGHT)}
                  </g>
                </g>
              );
            })}
          </g>

          <g id={id("hand")}>
            {NAILS.map(({ finger, x, y, angle, scale }) => (
              <use
                key={finger}
                data-nail={finger}
                href={`#${id("nail")}`}
                transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale}) translate(-${CUTICLE.x} -${CUTICLE.y})`}
              />
            ))}
          </g>
        </defs>
      </svg>

      <div
        className={[
          "pointer-events-none absolute",
          "max-md:inset-x-0 max-md:bottom-0 max-md:mx-auto max-md:aspect-172/220 max-md:w-[min(100cqw,calc(100cqh*172/220))]",
          "md:inset-y-0 md:left-0 md:my-auto md:aspect-607/400 md:w-[min(100cqw,calc(100cqh*607/400))]",
        ].join(" ")}
      >
        <HandPhoto />
        <svg
          viewBox="0 0 607 400"
          className="invisible absolute inset-0 size-full overflow-visible peer-data-[photo=wide]:visible max-md:hidden noscript:visible"
        >
          <use href={`#${id("hand")}`} transform={LYING} />
        </svg>
        <svg
          viewBox="0 0 172 220"
          className="invisible absolute inset-0 size-full overflow-visible peer-data-[photo=tall]:visible md:hidden noscript:visible"
        >
          <use href={`#${id("hand")}`} transform={UPRIGHT} />
        </svg>
      </div>
    </div>
  );
}
