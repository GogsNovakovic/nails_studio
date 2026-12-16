import { IconBase, IconPath, type IconProps } from "./Icon";

/**
 * Pause (hero video button). No micro-motion of its own (PRD §10, 14 Dec, point 6).
 * Pen order: left bar, right bar.
 */
export function Pause(props: IconProps) {
  return (
    <IconBase name="pause" {...props}>
      <IconPath d="M16.5 13H19.5Q21 13 21 14.5V33.5Q21 35 19.5 35H16.5Q15 35 15 33.5V14.5Q15 13 16.5 13Z" />
      <IconPath d="M28.5 13H31.5Q33 13 33 14.5V33.5Q33 35 31.5 35H28.5Q27 35 27 33.5V14.5Q27 13 28.5 13Z" />
    </IconBase>
  );
}
