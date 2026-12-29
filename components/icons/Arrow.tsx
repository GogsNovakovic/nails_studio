import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Arrow (Services rows, the hero "See prices" leader), 24 px everywhere (PRD §10, 20 Dec,
 * B). Points right only. Pen order: the shaft left to right, then the head from its top
 * arm through the tip. The shaft ends on the tip, so cap and join meet in one point.
 * Micro-motion: the arrow slides 4 px right (8 units at 24 px), 240 ms (DS §7.4).
 * The slide leaves the 48-unit box, so `app/globals.css` sets `overflow: visible` on this svg (Tech §5).
 * `arrow` pivots on the tip.
 */
export function Arrow(props: IconProps) {
  return (
    <IconBase name="arrow" {...props}>
      <IconPart name="arrow" origin={[42, 24]}>
        <IconPath d="M6 24H42" />
        <IconPath d="M33 15L42 24L33 33" />
      </IconPart>
    </IconBase>
  );
}
