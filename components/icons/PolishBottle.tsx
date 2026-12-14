import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Polish bottle (Services, bottom bar, 404), the hero bottle in one line: square body with
 * rounded corners, short neck, tall cap, one glass highlight.
 * Micro-motion (T4.1): the bottle tilts on its base corner and drips. `drip` is hidden at
 * rest when upright and shown at rest when `tipped` (the 404, Goran, 14 Dec, G5).
 */
type PolishBottleProps = IconProps & {
  /** Lying on its side with one drop under the cap (404). */
  tipped?: boolean;
};

const UPRIGHT = {
  bottle:
    "M20.5 5H27.5A2 2 0 0 1 29.5 7V18H18.5V7A2 2 0 0 1 20.5 5ZM19.5 18V23M28.5 18V23M19 23H29A4 4 0 0 1 33 27V39A4 4 0 0 1 29 43H19A4 4 0 0 1 15 39V27A4 4 0 0 1 19 23ZM19.5 28V37",
  bottleOrigin: [33, 43],
  drip: "M38.5 25C39.6 27.2 41 29 41 31.4A2.5 2.5 0 0 1 36 31.4C36 29 37.4 27.2 38.5 25Z",
  dripOrigin: [38.5, 25],
} as const;

const TIPPED = {
  bottle:
    "M43 17.5V24.5A2 2 0 0 1 41 26.5H30V15.5H41A2 2 0 0 1 43 17.5ZM30 16.5H25M30 25.5H25M25 16V26A4 4 0 0 1 21 30H9A4 4 0 0 1 5 26V16A4 4 0 0 1 9 12H21A4 4 0 0 1 25 16ZM20 16.5H11",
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
        <IconPath d={pose.bottle} />
      </IconPart>
      <IconPart name="drip" origin={pose.dripOrigin} hidden={!tipped}>
        <IconPath d={pose.drip} />
      </IconPart>
    </IconBase>
  );
}
