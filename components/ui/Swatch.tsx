import type { Shade } from "@/content/shades";

/**
 * Swatch: the content of one shade card cell (DS §7.8, §3.4), shared
 * by Shade studio and `/styleguide` (Tech §6). It goes inside a
 * `<button aria-pressed>` with the `group` class; its accessible name is the
 * display name, so the number and the hex are `aria-hidden`.
 *
 * - Circle 40 px, 48 px from 768 px, with the 1 px contour ring inside its
 *   edge. An ombre shade shows its gradient, cuticle colour on top.
 * - Selected: a 2 px accent ring 3 px off the circle, and the name underlined.
 * - The hex shows from 768 px, 4 px under the name (J11). From 1024 to
 *   1279 px the name may run 2 px past the cell on each side, so "Midnight
 *   black" stays on one line at 1024 px, also beside a classic scrollbar.
 *   Enlarged text wraps inside the cell.
 * - Forced colours: the circle keeps its shade, which is the content here; its
 *   contour and selected ring take system colours.
 *
 * Motion hook (`app/globals.css`): `data-swatch` on the circle (hover lift).
 */
type SwatchProps = {
  shade: Shade;
  /** The filled card number, "No. 04". */
  number: string;
};

export function Swatch({ shade, number }: SwatchProps) {
  const { hex, gradientFrom } = shade;
  return (
    <>
      <span
        aria-hidden="true"
        className="text-meta text-fg-muted uppercase lining-nums tabular-nums"
      >
        {number}
      </span>
      <span
        aria-hidden="true"
        data-swatch=""
        className={[
          "mt-2 size-[40px] shrink-0 rounded-full border border-contour md:size-[48px]",
          "outline-offset-3 outline-accent group-active:scale-96 group-aria-pressed:outline-2",
          "forced-color-adjust-none forced-colors:border-[CanvasText] forced-colors:outline-[Highlight]",
        ].join(" ")}
        style={{
          background: gradientFrom
            ? `linear-gradient(${gradientFrom}, ${hex}) border-box`
            : hex,
        }}
      />
      <span
        className={[
          "mt-2 text-small text-balance wrap-anywhere lg:max-xl:-mx-0.5",
          "decoration-accent decoration-1 underline-offset-4 group-aria-pressed:underline",
        ].join(" ")}
      >
        {shade.name}
      </span>
      <span
        aria-hidden="true"
        className="mt-1 max-w-full text-caption wrap-anywhere text-fg-muted uppercase lining-nums tabular-nums max-md:hidden"
      >
        {hex}
      </span>
    </>
  );
}
