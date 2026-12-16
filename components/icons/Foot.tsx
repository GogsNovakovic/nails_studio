import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Foot (Services), side view, toes to the right, a soft arch in the sole.
 * Pen order: front of the leg and instep, back of the leg, heel and sole, then the toes.
 * Micro-motion (T4.1): the foot flexes; `toes` pivots on the ball of the foot.
 */
export function Foot(props: IconProps) {
  return (
    <IconBase name="foot" {...props}>
      <IconPath d="M22 5C22 12 22.5 18 24.5 23C27 28.5 31 30.5 35.5 32" />
      <IconPath d="M14 5C14.5 13 14 20 13 25C12 29 10.5 33 11.5 37C12.5 40.5 16 41.5 20 41.5C23.5 41.5 26.5 40.6 30.5 41.2" />
      <IconPart name="toes" origin={[31, 39.5]}>
        <IconPath d="M30.5 41.2C34.5 41.8 39 41.6 41.5 40C43.6 38.6 43.1 35.4 40.5 34.4C38.8 33.7 37 32.7 35.5 32" />
      </IconPart>
    </IconBase>
  );
}
