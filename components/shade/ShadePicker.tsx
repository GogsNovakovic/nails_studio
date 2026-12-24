import { Swatch } from "@/components/ui/Swatch";
import { shadeNumber, shades } from "@/content/shades";
import { fill } from "@/lib/fill";

import { LookButton } from "./LookButton";

/**
 * The shade card (F10.1, F10.4; DS §7.8; brief §4.7): ten swatches, 5 × 2 at
 * every width, on the raised plum panel. The cells share the panel's full
 * width, so there is no side padding. "Shade" is only the group's accessible
 * name: the numbered swatches name themselves (J11).
 */
type ShadePickerProps = { label: string; className?: string };

export function ShadePicker({ label, className }: ShadePickerProps) {
  return (
    <div
      role="group"
      aria-label={label}
      data-look-group="shade"
      className={[
        "grid grid-cols-5 gap-y-2 rounded-xs bg-surface py-4",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {shades.map((shade) => (
        <LookButton
          key={shade.id}
          group="shade"
          value={shade.id}
          className="group flex min-w-0 flex-col items-center rounded-xs text-center"
        >
          <Swatch shade={shade} number={fill(shadeNumber, { nn: shade.no })} />
        </LookButton>
      ))}
    </div>
  );
}
