import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Gift (Offers note). Pen order: the lid in one stroke (bow, lid outline, ribbon), then
 * the box, then its ribbon. The box is open at the top, so lifting the lid shows the opening.
 * Micro-motion (T4.1): the lid lifts and tilts 6° on its left hinge corner. Transform
 * lengths on `lid` are viewBox units (1 unit = --icon/48 px), not screen px: the brief's
 * 3 px lift at 24 px is 6 units, so it is `translateY(-6px)` inside the SVG.
 */
export function Gift(props: IconProps) {
  return (
    <IconBase name="gift" {...props}>
      <IconPart name="lid" origin={[9, 23.5]}>
        <IconPath d="M24 17.5C21.5 12.5 15.5 10.5 14.6 13.3C13.8 15.8 18.5 17.5 24 17.5C29.5 17.5 34.2 15.8 33.4 13.3C32.5 10.5 26.5 12.5 24 17.5H39V23.5H9V17.5H24V23.5" />
      </IconPart>
      <IconPath d="M11 23.5V40.5Q11 42 12.5 42H35.5Q37 42 37 40.5V23.5" />
      <IconPath d="M24 23.5V42" />
    </IconBase>
  );
}
