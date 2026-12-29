import type { ComponentType } from "react";

import { Almond } from "@/components/icons/Almond";
import { Coffin } from "@/components/icons/Coffin";
import type { IconProps } from "@/components/icons/Icon";
import { Square } from "@/components/icons/Square";
import { shapes, type ShapeId } from "@/content/shades";

import { LookButton } from "./LookButton";

/**
 * Shape picker (F10.2, F10.4; DS §7.9): three nail outlines, 48 px, each with
 * its word under it, in boxes of at least 80 × 96 px. 24 px apart, 16 px below
 * 360 px (J11), so the row fits 320 px; it wraps only with larger text.
 *
 * Selected: the outline fills with the current shade. `--nail-fill` is the
 * icons' fill hook, `--nail-color` comes from the `NailHand` wrapper.
 *
 * Motion: the outlines draw on in view and again, tip first, on hover
 * (`app/globals.css`).
 */
const OUTLINES: Record<ShapeId, ComponentType<IconProps>> = {
  almond: Almond,
  coffin: Coffin,
  square: Square,
};

/** `idPrefix` makes the label's id, `{idPrefix}-shape`. */
type ShapePickerProps = { label: string; idPrefix: string };

export function ShapePicker({ label, idPrefix }: ShapePickerProps) {
  const labelId = `${idPrefix}-shape`;
  return (
    <div>
      <p id={labelId} className="text-meta text-fg-muted uppercase">
        {label}
      </p>
      <div
        role="group"
        aria-labelledby={labelId}
        data-look-group="shape"
        className="mt-4 flex flex-wrap gap-x-6 gap-y-4 max-[22.5rem]:gap-x-4"
      >
        {shapes.map((shape) => {
          const Outline = OUTLINES[shape.id];
          return (
            <LookButton
              key={shape.id}
              group="shape"
              value={shape.id}
              className={[
                "group flex min-h-[96px] min-w-[80px] flex-col items-center justify-center gap-2 rounded-xs",
                "text-fg-muted hover:text-fg active:scale-96 aria-pressed:text-fg",
                "aria-pressed:[--nail-fill:var(--nail-color)]",
              ].join(" ")}
            >
              <Outline className="[--icon:48]" />
              <span className="relative text-small">
                {shape.label}
                <span
                  aria-hidden="true"
                  data-look-underline=""
                  className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-accent opacity-0 group-aria-pressed:opacity-100 forced-colors:bg-[Highlight]"
                />
              </span>
            </LookButton>
          );
        })}
      </div>
    </div>
  );
}
