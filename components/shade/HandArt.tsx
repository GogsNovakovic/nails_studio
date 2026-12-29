import { Fragment } from "react";

import { NAIL_FRAME, NAIL_SHAPES } from "@/components/icons/nail-shapes";
import {
  frenchBase,
  handFinishes,
  shapes,
  type ShapeId,
} from "@/content/shades";

/**
 * The hand (F10.1 to F10.3; DS §3.3; brief §4.7; Tech §6; PRD §10, 24 Dec, J3,
 * J7, J8): one drawing, ten open strokes and five nails, from the approved
 * sketch, unchanged. Server-rendered and `aria-hidden`: the pickers and the
 * summary carry the meaning.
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
 * - Finger lines stop just inside the nail walls and the nails paint over
 *   them, so every shape joins without a gap: lines first, then nails.
 * - Two frames `<use>` the drawing. From 768 px it lies across the box, scaled
 *   to the box's height and left aligned: a narrower box shows less forearm,
 *   never a smaller hand. Below 768 px it is turned fingers-up in a 140 × 220
 *   frame and cropped at the wrist by the box's bottom edge.
 * - From 768 px a mask on the box fades the forearm out before its right edge.
 *   Its percentage is the box's width, so it stays on this element, which is
 *   as wide as the hand's columns.
 *
 * Hooks: `data-hand`, `data-nail`, `data-nail-shape`, `data-nail-layer`,
 * `data-coat`, `data-brush`.
 */

const LINES = [
  // Thumb, outer side, into the wrist and forearm.
  "M218.9 44.5C233.9 42.1 248.6 37.8 263.7 36.8C277.6 36 291.5 38 305.2 40.1C329 43.8 352.9 48 374.9 58C403.2 70.8 427.2 92.9 457.6 99.9C479.8 105 502.7 101.4 525.3 98.4C656.1 80.9 788.7 83.3 918.7 105.4",
  // Thumb, inner side, ends on the index line.
  "M221.2 71.3C235.2 71.1 249.2 70.7 263.1 71.3C274.7 71.9 286.4 73.3 297.3 77.4C308.6 81.7 318.6 88.7 327.5 97",
  // Index, upper side, runs on into the hand.
  "M64.3 137C79.5 131.8 94.7 126.5 110.3 122.7C129.9 117.9 150.1 115.5 170.3 115.3C198.7 115.1 227.2 119.2 255.5 116.2C288.6 112.7 319.7 99.7 351 88.4",
  // Index, lower side, runs on into the hand.
  "M72.3 167C87.1 164.1 101.5 159.6 116.4 157.2C134.5 154.2 152.9 154.2 171.3 154.5C202.1 154.9 233 156 263.4 161.3",
  // Middle, upper side, ends on the index line.
  "M41.4 213.5C56.4 206.2 71.3 198.7 86.9 192.7C108.2 184.5 130.4 179 152.7 173.9C178.8 167.9 205 162.3 231.4 157.1",
  // Middle, lower side, runs on into the hand.
  "M53 242.2C68.1 237.3 82.7 231.2 97.8 226.5C118.1 220.2 139 216.3 160 213.4C194.7 208.6 229.7 206.4 264.7 204",
  // Ring, upper side, ends on the middle line.
  "M75.7 270C89.7 261.6 103.8 253.4 118.5 246.3C137.8 237 157.9 229.8 178.3 223.3C198 216.9 217.9 211.1 237.9 205.8",
  // Ring, lower side, runs on into the hand.
  "M89.8 297.6C104.1 291.6 117.7 284.1 132 278.1C150.3 270.3 169.6 265 189.1 260.9C230 252.2 271.9 248.5 312.6 238.4",
  // Little finger, upper side, ends on the ring line.
  "M159 319.4C170 310.5 181 301.4 192.7 293.2C205.2 284.5 218.3 276.7 231.8 269.5C248.6 260.4 265.8 252.2 283.4 244.7",
  // Little finger, lower side, into the wrist and forearm.
  "M174.2 341.2C186 334.2 197.3 326.4 209 319.4C221.4 312.2 234.2 305.7 247.4 300.2C274.5 289 303 281.7 331.5 274.8C355.1 269.1 378.8 263.6 401.1 254.2C426.1 243.6 448.8 228.2 474.5 219.3C496.9 211.5 520.8 208.9 544.4 206.9C676.2 195.9 808.8 201 939.3 222",
];

/** Cuticle position, finger angle and size; the outline's cuticle is the origin. */
const NAILS = [
  {
    finger: "thumb",
    place:
      "translate(239.8 56.2) rotate(-95) scale(1.566 1.802) translate(-24 -43)",
  },
  {
    finger: "index",
    place: "translate(87.5 146.9) rotate(-105) scale(1.802) translate(-24 -43)",
  },
  {
    finger: "middle",
    place: "translate(65.6 220.4) rotate(-112) scale(1.802) translate(-24 -43)",
  },
  {
    finger: "ring",
    place:
      "translate(100.5 274.8) rotate(-117) scale(1.802) translate(-24 -43)",
  },
  {
    finger: "little",
    place:
      "translate(181.5 319.9) rotate(-125) scale(1.545 1.648) translate(-24 -43)",
  },
] as const;

/** Turns the lying hand fingers-up in the 140 × 220 frame. */
const UPRIGHT =
  "translate(64.4 220) rotate(100) scale(0.4466) translate(-479 -162)";

const HIGHLIGHT = "M29.4 35.5C29.8 29 28.7 21.5 26.3 15.5";

/** The y of each outline's tip in the nail's frame (`nail-shapes.ts`). */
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
        "md:mask-[linear-gradient(to_right,var(--color-cream-100)_calc(58%+143px),transparent)]",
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
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1={CUTICLE.y}
                x2="0"
                y2={TIP_Y.almond}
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
                gradientUnits="userSpaceOnUse"
                x1={CUTICLE.x - NAIL_FRAME.width / 2}
                y1="0"
                x2={CUTICLE.x + NAIL_FRAME.width / 2}
                y2="0"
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
            <clipPath key={shape.id} id={id(`tip-${shape.id}`)}>
              <path d={smileClip(shape.id)} />
            </clipPath>
          ))}

          <g id={id("nail")}>
            {shapes.map((shape) => {
              const d = NAIL_SHAPES[shape.id];
              return (
                <g key={shape.id} data-nail-shape={shape.id}>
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
                    <path fill={frenchBase} d={d} />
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
                  <path
                    data-nail-layer="gloss"
                    fill="none"
                    strokeWidth="1.75"
                    strokeOpacity={handFinishes.gloss.highlightOpacity}
                    vectorEffect="non-scaling-stroke"
                    style={{ stroke: "var(--color-cream-100)" }}
                    d={HIGHLIGHT}
                  />
                  <path
                    fill="none"
                    stroke="currentColor"
                    vectorEffect="non-scaling-stroke"
                    d={d}
                  />
                </g>
              );
            })}
          </g>

          <g
            id={id("hand")}
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {LINES.map((d) => (
              <path
                key={d}
                fill="none"
                stroke="currentColor"
                vectorEffect="non-scaling-stroke"
                d={d}
              />
            ))}
            {NAILS.map(({ finger, place }) => (
              <use
                key={finger}
                data-nail={finger}
                href={`#${id("nail")}`}
                transform={place}
              />
            ))}
          </g>
        </defs>
      </svg>

      <svg
        viewBox="0 0 690 400"
        className="absolute inset-y-0 left-0 h-full w-auto overflow-visible max-md:hidden"
      >
        <use href={`#${id("hand")}`} />
      </svg>
      <svg
        viewBox="0 0 140 220"
        preserveAspectRatio="xMidYMax meet"
        className="absolute inset-0 size-full md:hidden"
      >
        <use href={`#${id("hand")}`} transform={UPRIGHT} />
      </svg>
    </div>
  );
}
