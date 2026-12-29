import { finishes } from "@/content/shades";

import { LookButton } from "./LookButton";

/**
 * Finish picker (F10.3, F10.4; DS §7.10): four words in one row, 24 px apart,
 * 16 px below 360 px. Every target is at least 44 × 44 px ("Gloss" is
 * narrower than that at 375 px, J11), the text left-aligned and the 2 px
 * underline the word's width, on `data-look-underline`; it does not slide
 * (PRD §10, 28 Dec, J20).
 */

/** `idPrefix` makes the label's id, `{idPrefix}-finish`. */
type FinishPickerProps = { label: string; idPrefix: string };

export function FinishPicker({ label, idPrefix }: FinishPickerProps) {
  const labelId = `${idPrefix}-finish`;
  return (
    <div>
      <p id={labelId} className="text-meta text-fg-muted uppercase">
        {label}
      </p>
      <div
        role="group"
        aria-labelledby={labelId}
        data-look-group="finish"
        className="mt-4 flex flex-wrap gap-x-6 gap-y-4 max-[22.5rem]:gap-x-4"
      >
        {finishes.map((finish) => (
          <LookButton
            key={finish.id}
            group="finish"
            value={finish.id}
            className={[
              "group flex min-h-[44px] min-w-[44px] items-center rounded-xs text-title",
              "text-fg-muted hover:text-fg active:text-fg active:opacity-80 aria-pressed:text-fg",
            ].join(" ")}
          >
            <span className="relative">
              {finish.label}
              <span
                aria-hidden="true"
                data-look-underline=""
                className="absolute inset-x-0 bottom-0 h-0.5 bg-accent opacity-0 group-aria-pressed:opacity-100 forced-colors:bg-[Highlight]"
              />
            </span>
          </LookButton>
        ))}
      </div>
    </div>
  );
}
