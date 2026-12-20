import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Chevron (lightbox previous and next). One stroke, from the top arm through the point.
 * Arms at 45°, like the Close diagonals and the Arrow head, 24 units tall, so it sits level
 * with Close (20) and Pause (22) in the lightbox row. Optically centred: the box runs 19 to
 * 31, halfway between centring the box and centring the triangle the arms enclose.
 * `direction="left"` draws the mirrored path (x → 48 − x) and renders `data-variant="left"`,
 * not a CSS flip, so the T4.1 nudge keeps its sign (PRD §10, 20 Dec, D).
 * Micro-motion (T4.1): a 2 px nudge in the direction it points (4 units at 24 px), 320 ms.
 * `chevron` pivots on the point.
 */
type ChevronProps = IconProps & {
  /** The way it points. Defaults to "right". */
  direction?: "left" | "right";
};

const RIGHT = { d: "M19 12L31 24L19 36", origin: [31, 24] } as const;

/** RIGHT mirrored about x = 24. */
const LEFT = { d: "M29 12L17 24L29 36", origin: [17, 24] } as const;

export function Chevron({ direction = "right", ...props }: ChevronProps) {
  const pose = direction === "left" ? LEFT : RIGHT;
  return (
    <IconBase
      name="chevron"
      variant={direction === "left" ? "left" : undefined}
      {...props}
    >
      <IconPart name="chevron" origin={pose.origin}>
        <IconPath d={pose.d} />
      </IconPart>
    </IconBase>
  );
}
