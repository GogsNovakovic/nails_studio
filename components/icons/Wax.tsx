import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Waxing (Services): a wax strip peeling off the skin, three hairs where it has lifted.
 * Micro-motion (T4.1): the strip pulls; `strip` pivots on its stuck end.
 */
export function Wax(props: IconProps) {
  return (
    <IconBase name="wax" {...props}>
      <IconPath d="M5 39.5C15 38 33 38 43 39.5M28.5 38.2L29.3 34.4M33.5 38.3L34.6 34.6M38.5 38.7L39.9 35.2" />
      <IconPart name="strip" origin={[8, 35.25]}>
        <IconPath d="M8 29.75H19C26 29.75 30.02 25.82 35.02 15.32L39.98 17.68C34.98 28.18 26 35.25 19 35.25H8Z" />
      </IconPart>
    </IconBase>
  );
}
