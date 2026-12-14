import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Clock (Visit hours, bottom bar). Micro-motion (T4.1): the minute hand moves about the centre.
 */
export function Clock(props: IconProps) {
  return (
    <IconBase name="clock" {...props}>
      <IconPath d="M24 7A17 17 0 0 1 24 41A17 17 0 0 1 24 7ZM24 24L30.5 27.75" />
      <IconPart name="minute" origin={[24, 24]}>
        <IconPath d="M24 24V12.5" />
      </IconPart>
    </IconBase>
  );
}
