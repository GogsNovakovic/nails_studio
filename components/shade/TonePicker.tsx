import { tones } from "@/content/shades";

import { LookButton, SelectedLabel } from "./LookButton";

/**
 * Skin tone picker (F10.11; DS §7.10a; brief §4.7; PRD §10, 30 Dec, J24): six
 * circles right under the hand. The targets are 44 px and touch, so the
 * circles are 16 px apart; 8 px of every target is empty.
 *
 * - From 768 px one line: label, circles, the selected name. Below, the label
 *   and the name share a line and the circles span the module under them, the
 *   first and the last flush with its edges, at any text size: the row moves
 *   out by those 8 px, not by a rem step.
 * - The name beside the row is `aria-hidden`: the pressed button says it.
 * - Without JS the row is hidden and takes no space, as the console is (J9).
 *
 * Motion hook: `data-swatch` on the circle, as on the shades (hover lift).
 */

/** `idPrefix` makes the label's id, `{idPrefix}-tone`. */
type TonePickerProps = { label: string; idPrefix: string };

export function TonePicker({ label, idPrefix }: TonePickerProps) {
  const labelId = `${idPrefix}-tone`;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 md:mt-5 noscript:hidden">
      <p id={labelId} className="text-meta text-fg-muted uppercase">
        {label}
      </p>
      <div
        role="group"
        aria-labelledby={labelId}
        data-look-group="tone"
        className="-ml-[8px] flex max-md:order-last max-md:-mr-[8px] max-md:grow max-md:basis-full max-md:justify-between"
      >
        {tones.map((tone) => (
          <LookButton
            key={tone.id}
            group="tone"
            value={tone.id}
            className="group relative grid size-[44px] place-items-center rounded-xs"
          >
            <span className="sr-only">{tone.name}</span>
            <span
              aria-hidden="true"
              data-swatch=""
              className={[
                "size-[28px] rounded-full border border-contour",
                "outline-offset-3 outline-accent group-active:scale-96 group-aria-pressed:outline-2",
                "forced-color-adjust-none forced-colors:border-[CanvasText] forced-colors:outline-[Highlight]",
              ].join(" ")}
              style={{ background: tone.hex }}
            />
          </LookButton>
        ))}
      </div>
      <p aria-hidden="true" data-tone-name="" className="text-small">
        <SelectedLabel group="tone" />
      </p>
    </div>
  );
}
