import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Gift (Offers note). Micro-motion (T4.1): the lid lifts 3 px and tilts 6° on its left
 * hinge corner; the box is open at the top, so the lift shows the opening.
 */
export function Gift(props: IconProps) {
  return (
    <IconBase name="gift" {...props}>
      <IconPart name="lid" origin={[9, 23.5]}>
        <IconPath d="M24 17.5C21.5 12.5 15.5 10.5 14.6 13.3C13.8 15.8 18.5 17.5 24 17.5C29.5 17.5 34.2 15.8 33.4 13.3C32.5 10.5 26.5 12.5 24 17.5ZM9 17.5H39V23.5H9ZM24 17.5V23.5" />
      </IconPart>
      <IconPath d="M11 23.5V40.5Q11 42 12.5 42H35.5Q37 42 37 40.5V23.5M24 23.5V42" />
    </IconBase>
  );
}
