import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Clock (Visit hours, bottom bar). Pen order: face, hour hand, minute hand.
 * Micro-motion (T4.1): the minute hand moves about the centre.
 */
export function Clock(props: IconProps) {
  return (
    <IconBase name="clock" {...props}>
      <IconPath d="M24 7A17 17 0 0 1 24 41A17 17 0 0 1 24 7Z" />
      <IconPath d="M24 24L30.5 27.75" />
      <IconPart name="minute" origin={[24, 24]}>
        <IconPath d="M24 24V12.5" />
      </IconPart>
    </IconBase>
  );
}
