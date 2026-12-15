import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Pin (Visit address, the map pin). Pen order: pin outline, inner ring, ground.
 * The tip stands 4.5 units above the bottom of the ground arc, so it clears it at 24 px.
 * Micro-motion (T4.1): the pin hops; `pin` pivots on its tip and `ground` narrows about
 * its centre. Transform lengths on these groups are viewBox units (1 unit = --icon/48 px).
 */
export function Pin(props: IconProps) {
  return (
    <IconBase name="pin" {...props}>
      <IconPart name="pin" origin={[24, 37.5]}>
        <IconPath d="M24 37.5C20.2 32.5 13.5 25.9 13.5 17A10.5 10.5 0 0 1 34.5 17C34.5 25.9 27.8 32.5 24 37.5Z" />
        <IconPath d="M24 13A4 4 0 0 1 24 21A4 4 0 0 1 24 13Z" />
      </IconPart>
      <IconPart name="ground" origin={[24, 39]}>
        <IconPath d="M16 39A8 3 0 0 0 32 39" />
      </IconPart>
    </IconBase>
  );
}
