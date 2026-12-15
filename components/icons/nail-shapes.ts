/**
 * Nail outlines shared by the Almond, Coffin and Square icons (the Shade studio
 * shape buttons, DS §7.9) and by `NailHand` (T2.6). One source, so the hand and
 * the buttons can never drift apart.
 *
 * Frame (48 × 48 viewBox units, nail pointing up):
 * - all three share the same cuticle curve and width (DS §7.9); only the tip changes;
 * - the cuticle's lowest point is `NAIL_FRAME.cuticle` (24, 43), the side walls start
 *   at y 37.5, 18 units apart (x 15 to 33);
 * - every path is closed and starts at the tip centre, then runs down the left side,
 *   round the cuticle and back up the right side, so a `stroke-dashoffset` redraw
 *   starts at the tip ("redraws tip first", DS §7.9).
 *
 * Placing a nail on a finger: `translate(fingertip) rotate(angle) scale(k)
 * translate(-24, -43)` puts the cuticle on the fingertip anchor. A scaled copy also
 * scales its stroke, so NailHand sets `vector-effect="non-scaling-stroke"` on its nail
 * paths. That is safe there because NailHand has no `pathLength` draw-on; the icons
 * themselves never use `vector-effect` (Tech §5).
 * The Hand icon bakes scaled copies of `almond`: regenerate them if it changes.
 *
 * Ids are a literal union until T1.3's shape type lands (Goran, 14 Dec, G8); the
 * module that merges second adds `satisfies Record<ShapeId, string>`.
 */

export type NailShapeId = "almond" | "coffin" | "square";

export const NAIL_SHAPE_IDS = [
  "almond",
  "coffin",
  "square",
] as const satisfies readonly NailShapeId[];

export const NAIL_FRAME = {
  viewBox: "0 0 48 48",
  /** Lowest point of the cuticle curve: the anchor that sits on the fingertip. */
  cuticle: { x: 24, y: 43 },
  /** Side walls start at y 37.5, x 15 to 33. */
  width: 18,
  /** The nail grows towards negative y. */
  axis: "up",
} as const;

/**
 * Fill hook for the shape buttons: the outline is empty unless an ancestor sets
 * `--nail-fill`. ShapePicker sets it to the current shade on the selected button only
 * (DS §7.9), so no hex ever lives in a component. NailHand uses `--nail-color` instead.
 */
export const NAIL_FILL_STYLE = { fill: "var(--nail-fill, none)" } as const;

/** From the left wall (15, 37.5) round the cuticle to the right wall (33, 37.5). Shared verbatim. */
export const NAIL_CUTICLE = "C15 41 19.1 43 24 43C28.9 43 33 41 33 37.5";

export const NAIL_SHAPES: Record<NailShapeId, string> = {
  /** Tapered oval rising to a soft point. */
  almond: `M24 5C19 10.8 15 21 15 32V37.5${NAIL_CUTICLE}V32C33 21 29 10.8 24 5Z`,
  /** Sides taper to a flat, narrower tip with sharp corners. */
  coffin: `M24 7H19.6C18.2 16.4 15 27 15 37.5${NAIL_CUTICLE}C33 27 29.8 16.4 28.4 7Z`,
  /** Straight sides, flat tip, 1.5 unit corner softening. */
  square: `M24 9H16.5Q15 9 15 10.5V37.5${NAIL_CUTICLE}V10.5Q33 9 31.5 9Z`,
};
