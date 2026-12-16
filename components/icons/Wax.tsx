import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Waxing (Services): a wax strip peeling off the skin, three hairs where it has lifted.
 * Pen order: skin, the hairs (rooted on the skin line), then the strip.
 * Micro-motion (T4.1): the strip pulls; `strip` pivots on its stuck end.
 */
export function Wax(props: IconProps) {
  return (
    <IconBase name="wax" {...props}>
      <IconPath d="M5 39.5C15 38 33 38 43 39.5" />
      <IconPath d="M28.5 38.43L29.14 35.37" />
      <IconPath d="M33.5 38.61L34.6 34.9" />
      <IconPath d="M38.5 38.97L39.9 35.5" />
      <IconPart name="strip" origin={[8, 34.75]}>
        <IconPath d="M8 29.25H19C26 29.25 30.02 25.32 35.02 14.82L39.98 17.18C34.98 27.68 26 34.75 19 34.75H8Z" />
      </IconPart>
    </IconBase>
  );
}
