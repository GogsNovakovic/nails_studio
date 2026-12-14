import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Pin (Visit address, the map pin). Micro-motion (T4.1): the pin hops; `ground` narrows
 * about its centre under the tip while `pin` rises.
 */
export function Pin(props: IconProps) {
  return (
    <IconBase name="pin" {...props}>
      <IconPart name="pin" origin={[24, 39]}>
        <IconPath d="M24 39C20.2 34 13.5 27.4 13.5 18.5A10.5 10.5 0 0 1 34.5 18.5C34.5 27.4 27.8 34 24 39ZM24 14.5A4 4 0 0 1 24 22.5A4 4 0 0 1 24 14.5Z" />
      </IconPart>
      <IconPart name="ground" origin={[24, 39]}>
        <IconPath d="M16 39A8 3 0 0 0 32 39" />
      </IconPart>
    </IconBase>
  );
}
