import type { CSSProperties } from "react";

import { Pin } from "@/components/icons/Pin";
import { copy } from "@/content/copy";

/**
 * The Visit map (brief §4.11; PRD §10, 24 Dec, J15), a Server Component.
 *
 * Contains information from OpenStreetMap, available under the Open Database
 * Licence (https://www.openstreetmap.org/copyright): simplified and redrawn,
 * streets selected. North up, 900 × 900 m, 1 unit = 1.53 m. The drawing was
 * approved by Goran; do not move a path, a label or the pin without asking.
 * The address is fictional, so the pin stands on open ground.
 *
 * - The plate is a size container. `--unit` is one screen pixel in viewBox
 *   units: `tan(atan2(a, b))` is the plain ratio of two lengths, so the lines
 *   stay 1.25 and 1 px at every plate width without `vector-effect`, which
 *   breaks a `pathLength` draw-on (Tech §5).
 * - Plates under 32.5rem wide (520 px, more with enlarged text) leave out six
 *   minor streets, take a larger pin for their size and use the label
 *   positions drawn for them.
 * - Names are HTML in Caption style, so they stay 13 px and grow with the
 *   visitor's text size. The pin is the `Pin` icon, its tip on `PIN_TIP`.
 * - For assistive technology the plate is one image with a label; everything
 *   inside is hidden.
 *
 * Motion hooks: `data-micro` on the plate, whose pin hops on hover. The ink
 * lines carry `data-part` and `pathLength="1"` but stay still.
 */

const PLATE = 588;

/** Minor streets on every plate. */
const MINOR_STREETS = [
  "M295 341.1C264.4 369 236.5 396.3 205.1 423.2C185.8 439.7 157.3 461.9 147.3 470.7C142.3 475.1 137.9 479.6 132.7 483.8C122.5 492.2 81.7 510.9 55.6 525.2C21.6 543.7 -9.9 562 -43.6 580.9",
  "M206.2 49.9C182.5 60.3 159.5 68.8 136.3 80.4C89.9 103.5 32.7 150.1 -20.7 186",
  "M249.2 335.6C242.7 328.1 236.4 321.3 230.2 313.5C221.4 302.3 214.4 290.8 206.2 279.1C185.3 292.5 159.8 305.4 144.7 318.5C137.2 325.1 130.8 332.1 123.7 339.1",
  "M422.8 433.1C429.1 423.8 436.2 415.6 441.4 405.6C445.4 398 448 390.3 451.3 382.4C446.5 374 443.1 365.4 437.1 357.7C431.7 350.9 425.1 345.9 418.9 339.8C407.8 345.5 396.4 349.4 386.3 356.7C377.8 362.9 371.4 370.6 363.8 377.8",
  "M163.4 374.3L230.2 313.5",
  "M295 341.1C294 337.1 293.9 333.1 292 329.5C289.1 324.1 283.1 321.5 278.5 317.4C268.5 323.6 258.8 328.9 249.2 335.6C243.1 339.8 237.5 343.9 231.8 348.6C220.4 357.9 201.9 380.8 186.4 397.4",
] as const;

/** Minor streets that only a wide plate has room for. */
const MINOR_STREETS_WIDE = [
  "M298.5 409.8C298.6 415.4 298.8 420.6 298.7 426.1C298.5 437.2 283.5 498.3 275.7 535.5",
  "M324.4 561.3L409.7 449.1",
  "M55.6 525.2L10.2 425.6",
  "M105.3 410L147.3 470.7",
  "M369.7 588.9C380.3 575.2 396 550.5 400.9 548.5C403.4 547.4 405.7 546.1 408.4 546C411.2 545.8 413.7 547.1 416.4 547.9C421.7 549.4 443.6 571.4 460.1 579.3C478.5 588.2 502.5 585.1 518.2 594.3C526.1 598.9 532.3 605.1 539.6 610.6",
  "M230.2 520.1L219 520C215.6 525.4 212.4 530.4 209.1 535.8C202.7 546.8 183 592.4 169.6 621.5",
] as const;

/** Main streets. */
const MAIN_STREETS = [
  "M213.7 608.5C218.9 580.9 228.5 532.5 229.2 527.5C229.5 524.9 229.9 522.6 230.2 520.1C230.7 516 231.3 512.1 231.5 507.9C231.8 499.6 223.1 471.1 216.7 452.7C213.1 442.5 210.2 432.7 205.1 423.2C199.9 413.7 193.4 405.6 186.4 397.4C179.2 388.9 171.4 381.9 163.4 374.3C154.4 365.7 144.8 357.1 136.3 349.7C132 346.1 127.9 342.7 123.7 339.1C115.1 331.8 55.6 285.2 26.7 251.4C8.9 230.5 -4.5 208.2 -20.7 186",
  "M-25.1 439.6C-13.1 434.9 -1.6 430.8 10.2 425.6C33.8 415.3 66.5 397.7 93.7 380.1C108.6 370.4 121.8 360 136.3 349.7",
  "M216.7 452.7C238.6 440.2 269.5 420.5 281.2 416C287 413.7 292.5 411.4 298.5 409.8C310.6 406.6 329.8 412.6 344.6 407.5C355.1 403.8 368.3 391.1 372.9 390.7C375.1 390.4 377.3 390.5 379.5 390.5C382.8 393.7 408.1 418.6 422.8 433.1C452.1 462.2 526.1 538 579.3 592.1",
  "M229.2 527.5C245 530.2 260.5 530.4 275.7 535.5C293.5 541.3 308.1 552.1 324.4 561.3C340.1 570.3 354.4 579.3 369.7 588.9C380.8 595.9 391.2 602.6 402.2 609.7",
] as const;

/** Coast, harbour, railway with its sleepers, and three waves. */
const INK = [
  {
    part: "railway",
    d: "M73.1 -20.6L77.4 -13.2L73.5 -11L81.3 -15.5L77.4 -13.2C80.2 -8.3 83.1 -3.4 85.9 1.6L82 3.8L89.8 -0.7L85.9 1.6C88.7 6.5 91.5 11.4 94.3 16.4L90.4 18.6L98.2 14.2L94.3 16.4L102.6 31.3L98.7 33.5L106.6 29.1L102.6 31.3L111 46.1L107 48.3L114.9 43.9L111 46.1L119.3 61L115.4 63.2L123.2 58.8L119.3 61L127.7 75.9L123.7 78.1L131.6 73.7L127.7 75.9C130.5 80.8 133.3 85.8 136.1 90.7L132.2 92.9L140 88.4L136.1 90.7C138.9 95.6 141.8 100.5 144.7 105.4L140.8 107.7L148.5 103.2L144.7 105.4C147.5 110.3 150.4 115.2 153.3 120.1L149.5 122.4L157.2 117.8L153.3 120.1C156.3 125 159.2 129.8 162.2 134.7L158.3 137L166 132.3L162.2 134.7C165.2 139.5 168.2 144.4 171.2 149.1L167.4 151.6L175 146.7L171.2 149.1C174.3 153.9 177.3 158.7 180.5 163.5L176.7 165.9L184.2 161L180.5 163.5C183.6 168.2 186.7 173 189.9 177.7L186.1 180.2L193.6 175.2L189.9 177.7C193 182.4 196.2 187.2 199.3 191.9L195.6 194.4L203.1 189.4L199.3 191.9C202.5 196.6 205.7 201.3 208.9 206L205.2 208.5L212.6 203.4L208.9 206C212.1 210.7 215.4 215.3 218.6 220L214.9 222.6L222.3 217.4L218.6 220C221.9 224.7 225.2 229.3 228.5 233.9L224.9 236.5L232.2 231.2L228.5 233.9C231.9 238.5 235.2 243.1 238.6 247.6L235 250.3L242.2 244.9L238.6 247.6C242 252.2 245.5 256.7 249 261.2L245.4 263.9L252.5 258.4L249 261.2C252.5 265.7 256 270.1 259.6 274.5L256.1 277.4L263.1 271.7L259.6 274.5C263.2 278.9 266.8 283.3 270.5 287.6L267 290.6L273.9 284.7L270.5 287.6C274.1 292 277.9 296.3 281.6 300.5L278.3 303.5L285 297.6L281.6 300.5C285.4 304.8 289.2 309 293 313.2L289.7 316.3L296.3 310.2L293 313.2C296.8 317.4 300.7 321.6 304.5 325.8L301.2 328.9L307.8 322.7L304.5 325.8C308.4 330 312.3 334.1 316.1 338.3L312.9 341.4L319.4 335.2L316.1 338.3L327.8 350.7L324.5 353.8L331.1 347.7L327.8 350.7L339.4 363.2L336.1 366.3L342.7 360.1L339.4 363.2L351 375.7L347.7 378.8L354.3 372.7L351 375.7C354.9 379.9 358.7 384.1 362.6 388.2L359.3 391.3L365.9 385.1L362.6 388.2C366.5 392.4 370.4 396.5 374.3 400.6L371 403.7L377.6 397.5L374.3 400.6C378.2 404.8 382.1 408.9 386 413L382.8 416.1L389.3 409.9L386 413C390 417.1 393.9 421.2 397.9 425.3L394.6 428.4L401.1 422.2L397.9 425.3L409.7 437.5L406.5 440.7L412.9 434.4L409.7 437.5L421.6 449.8L418.4 452.9L424.8 446.6L421.6 449.8L433.5 462L430.3 465.1L436.7 458.8L433.5 462L445.4 474.1L442.2 477.3L448.7 471L445.4 474.1L457.4 486.3L454.2 489.5L460.6 483.1L457.4 486.3L469.4 498.4L466.2 501.6L472.6 495.3L469.4 498.4L481.4 510.6L478.2 513.7L484.6 507.4L481.4 510.6L493.4 522.7L490.2 525.8L496.6 519.5L493.4 522.7L505.4 534.8L502.2 538L508.6 531.6L505.4 534.8L517.4 546.9L514.2 550.1L520.5 543.7L517.4 546.9L529.3 559L526.1 562.2L532.5 555.9L529.3 559L541.3 571.2L538.1 574.3L544.5 568L541.3 571.2L553.3 583.3L550.1 586.5L556.5 580.1L553.3 583.3L565.3 595.4L562.1 598.6L568.5 592.3L565.3 595.4L577.2 607.6L574 610.8L580.4 604.5L577.2 607.6L589.1 619.8L585.9 622.9L592.4 616.7L589.1 619.8L595.1 625.9",
  },
  {
    part: "coast",
    d: "M632.2 514.6C610.4 503.6 588.9 495.1 568.2 482.2C526.8 456.5 463.3 391.1 457.2 381.6C454.2 376.8 451.6 372.1 448.7 367.3L426.7 344.9L424.1 331.9C428.4 324 460.7 277.3 462.1 261.9C462.8 254.2 463.2 246.7 461.7 239.1C458.8 224.5 443.4 204.5 439.3 201.4C437.2 199.9 435.4 198 433 197.3C428 195.8 419.2 203.8 416.5 205.1L418.9 208.7C421.4 207.4 423.4 204.9 426.2 204.8C429.7 204.6 432.4 207.6 435.3 209.6C441 213.6 451.1 228.1 453.9 239.9C455.7 247.4 455.5 254.9 454.6 262.5C453 277.9 430.7 307.5 426.1 316.1L412.3 312.6L399.6 341.5L363.2 372.3L339.5 347.6L413.3 290.6L426.7 290.8L430.2 284.1L409.2 282.2L424.8 230.9L421.2 229.3L418.3 232.2L402.8 289.3L396.8 294.1C391.7 293 364 288.9 348.9 284.2C341.3 281.9 334.2 279.6 327.1 276.3C312.7 269.8 295.9 257.4 282 244.9C265.8 230.5 245.5 206.3 240.7 196.2C238.2 191.1 235.9 186.2 234.5 180.8C233 174.6 230.2 167.8 233 162.1C235 158.2 239.7 156.8 242.6 153.5C248.4 147 253.7 131.1 257 118.6C261 103.3 257.7 85.1 261 72C262.7 65.5 267 60 267.3 53.2C267.8 40.7 253.3 32.8 249 21C246.2 13.4 244.2 5.9 243.3 -2.1C242.2 -12.4 244.4 -22.1 245 -32.3",
  },
  {
    part: "sea",
    d: "M424 74C436 66 448 66 460 72C472 78 484 78 496 70",
  },
  {
    part: "sea",
    d: "M352 134C361 128 370 128 379 132.5C388 137 397 137 406 131",
  },
  {
    part: "sea",
    d: "M488 172C498 165.5 508 165.5 518 170.5C528 175.5 538 175.5 548 169",
  },
] as const;

/** The point the pin's tip touches, and the tip in the icon's 48-unit box. */
const PIN_TIP = { x: 347.6, y: 476.9 };
const ICON_TIP = { x: 24 / 48, y: 37.5 / 48 };

/** Centre and baseline of each name: on a wide plate, then on a small one. */
const NAMES = {
  town: { wide: [109.8, 230], small: [109.8, 231.4] },
  sea: { wide: [457.3, 49], small: [457.3, 47.2] },
  harbour: { wide: [488.7, 314.9], small: [505.7, 326.8] },
  railway: { wide: [151.6, 38.5], small: [171.2, 32.2] },
  studio: { wide: [346.9, 432.2], small: [346.9, 515] },
} as const satisfies Record<
  keyof typeof copy.visit.mapNames,
  Record<"wide" | "small", readonly [number, number]>
>;

const percent = (share: number) => `${share * 100}%`;
const onPlate = (units: number) => percent(units / PLATE);

const names = Object.entries(NAMES).map(([key, { wide, small }]) => ({
  name: copy.visit.mapNames[key as keyof typeof NAMES],
  style: {
    "--x": onPlate(wide[0]),
    "--y": onPlate(wide[1]),
    "--small-x": onPlate(small[0]),
    "--small-y": onPlate(small[1]),
  } as CSSProperties,
}));

/** The credit around its linked word. */
function creditParts() {
  const { text, link } = copy.visit.mapCredit;
  const at = text.indexOf(link);
  if (at === -1) throw new Error(`VisitMap: "${link}" is not in "${text}"`);
  return [text.slice(0, at), text.slice(at + link.length)] as const;
}

function Lines({ paths }: { paths: readonly string[] }) {
  return paths.map((d) => <path key={d} d={d} pathLength={1} />);
}

export function VisitMap({ className }: { className?: string }) {
  const { visit } = copy;
  const [creditStart, creditEnd] = creditParts();

  return (
    <figure className={className}>
      <div
        role="img"
        aria-label={visit.mapLabel}
        data-visit-map=""
        data-micro=""
        className="@container relative aspect-square overflow-hidden rounded-xs bg-surface"
      >
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${PLATE} ${PLATE}`}
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute inset-0 size-full [--unit:calc(1px*tan(atan2(588px,100cqw)))]"
        >
          <g className="stroke-[length:var(--unit)] text-map-minor forced-colors:text-[CanvasText]">
            <Lines paths={MINOR_STREETS} />
            <g className="hidden @min-[32.5rem]:block">
              <Lines paths={MINOR_STREETS_WIDE} />
            </g>
          </g>
          <g className="stroke-[length:calc(1.25*var(--unit))] text-fg-muted forced-colors:text-[CanvasText]">
            <Lines paths={MAIN_STREETS} />
          </g>
          <g className="stroke-[length:calc(1.25*var(--unit))] text-fg forced-colors:text-[CanvasText]">
            {INK.map(({ part, d }) => (
              <path key={d} data-part={part} d={d} pathLength={1} />
            ))}
          </g>
        </svg>

        <div
          aria-hidden="true"
          data-map-pin=""
          className="absolute [--icon:calc(77.2*tan(atan2(100cqw,588px)))] @min-[32.5rem]:[--icon:calc(56*tan(atan2(100cqw,588px)))]"
          style={{
            left: onPlate(PIN_TIP.x),
            top: onPlate(PIN_TIP.y),
            translate: `${percent(-ICON_TIP.x)} ${percent(-ICON_TIP.y)}`,
          }}
        >
          <Pin className="block" />
        </div>

        {/* Caption's baseline is three quarters down its line box. */}
        {names.map(({ name, style }) => (
          <span
            key={name}
            aria-hidden="true"
            style={style}
            className="absolute top-(--small-y) left-(--small-x) -translate-x-1/2 -translate-y-3/4 text-caption [font-size:min(var(--text-caption),4.65cqw)] whitespace-nowrap text-fg-muted @min-[32.5rem]:top-(--y) @min-[32.5rem]:left-(--x)"
          >
            {name}
          </span>
        ))}
      </div>

      <figcaption className="mt-2 text-caption text-fg-muted">
        {visit.mapCaption} {creditStart}
        <a
          href={visit.mapCredit.href}
          className="relative rounded-xs text-accent underline decoration-1 underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-4 hover:text-accent-hover active:text-accent-pressed"
        >
          {visit.mapCredit.link}
        </a>
        {creditEnd}
      </figcaption>
    </figure>
  );
}
