import { IconBase, IconPath, type IconProps } from "./Icon";
import { NAIL_FILL_STYLE, NAIL_SHAPES } from "./nail-shapes";

/**
 * Almond nail outline (Shade studio shape button, DS §7.9), shared with NailHand.
 * Micro-motion (T4.1): the outline redraws tip first (the path starts at the tip).
 * Selected: ShapePicker sets `--nail-fill` to the current shade.
 */
export function Almond(props: IconProps) {
  return (
    <IconBase name="almond" {...props}>
      <IconPath d={NAIL_SHAPES.almond} style={NAIL_FILL_STYLE} />
    </IconBase>
  );
}
