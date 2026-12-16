import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Polish bottle (Services, bottom bar, 404), the hero bottle: square body with rounded
 * corners, short neck, tall cap, one glass highlight. Pen order: cap, then neck and body
 * in one stroke, then the highlight.
 * Micro-motion (T4.1): the bottle tilts on its base corner and drips. `drip` is hidden at
 * rest when upright and shown at rest when `tipped` (the 404, PRD §10, 14 Dec, point 4). The
 * upright drop sits low and right, so it stays clear of the body at 24 px with the bottle
 * tilted up to 10° (0.42 px clear; 0.6 px at 8°).
 */
type PolishBottleProps = IconProps & {
  /** Lying on its side with one drop under the cap (404). */
  tipped?: boolean;
};

const UPRIGHT = {
  cap: "M20.5 5H27.5A2 2 0 0 1 29.5 7V18H18.5V7A2 2 0 0 1 20.5 5Z",
  body: "M19.5 18V23H19A4 4 0 0 0 15 27V39A4 4 0 0 0 19 43H29A4 4 0 0 0 33 39V27A4 4 0 0 0 29 23H28.5V18",
  glint: "M19.5 28V37",
  bottleOrigin: [33, 43],
  drip: "M40.5 28C41.6 30.2 43 32 43 34.4A2.5 2.5 0 0 1 38 34.4C38 32 39.4 30.2 40.5 28Z",
  dripOrigin: [40.5, 28],
} as const;

const TIPPED = {
  cap: "M43 17.5V24.5A2 2 0 0 1 41 26.5H30V15.5H41A2 2 0 0 1 43 17.5Z",
  body: "M30 16.5H25V16A4 4 0 0 0 21 12H9A4 4 0 0 0 5 16V26A4 4 0 0 0 9 30H21A4 4 0 0 0 25 26V25.5H30",
  glint: "M20 16.5H11",
  bottleOrigin: [5, 30],
  drip: "M36 30C37.1 32.2 38.5 34 38.5 36.4A2.5 2.5 0 0 1 33.5 36.4C33.5 34 34.9 32.2 36 30Z",
  dripOrigin: [36, 30],
} as const;

export function PolishBottle({ tipped = false, ...props }: PolishBottleProps) {
  const pose = tipped ? TIPPED : UPRIGHT;
  return (
    <IconBase
      name="polish-bottle"
      variant={tipped ? "tipped" : undefined}
      {...props}
    >
      <IconPart name="bottle" origin={pose.bottleOrigin}>
        <IconPath d={pose.cap} />
        <IconPath d={pose.body} />
        <IconPath d={pose.glint} />
      </IconPart>
      <IconPart name="drip" origin={pose.dripOrigin} hidden={!tipped}>
        <IconPath d={pose.drip} />
      </IconPart>
    </IconBase>
  );
}
