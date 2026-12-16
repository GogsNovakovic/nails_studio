import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Lashes (Services). Micro-motion (T4.1): the lash blinks. `eyelid` is the upper lid with
 * its five lashes; it pivots on the line through the eye corners (y 28.5), so a scaleY
 * towards -1 folds the lid down onto the lower lid with the lashes pointing down.
 * Pen order: upper lid, the lashes from the inner corner out, then the lower lid.
 */
export function Lash(props: IconProps) {
  return (
    <IconBase name="lash" {...props}>
      <IconPart name="eyelid" origin={[24, 28.5]}>
        <IconPath d="M6 28.5C13 18.5 35 18.5 42 28.5" />
        <IconPath d="M11.76 23.7Q9.83 20.98 10.07 19.11" />
        <IconPath d="M17.99 21.59Q17.28 18.07 18.51 15.56" />
        <IconPath d="M24.87 21.01Q25.58 17.2 27.98 14.44" />
        <IconPath d="M31.66 21.97Q33.79 18.26 37.35 15.58" />
        <IconPath d="M37.61 24.47Q40.01 21.83 43.8 20.04" />
      </IconPart>
      <IconPath d="M6 28.5C13 35.5 35 35.5 42 28.5" />
    </IconBase>
  );
}
