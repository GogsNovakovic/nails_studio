import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Heart (Reviews). Micro-motion (T4.1): one small beat, scaled about its centre.
 */
export function Heart(props: IconProps) {
  return (
    <IconBase name="heart" {...props}>
      <IconPart name="heart" origin={[24, 25]}>
        <IconPath d="M24 15.5C21 10.5 13 9.5 9.5 15C6 20.5 10 27.5 24 38C38 27.5 42 20.5 38.5 15C35 9.5 27 10.5 24 15.5Z" />
      </IconPart>
    </IconBase>
  );
}
