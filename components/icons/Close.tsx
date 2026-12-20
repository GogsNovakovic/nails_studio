import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Close (lightbox). Pen order: top left to bottom right, then top right to bottom left.
 * Micro-motion (T4.1): a quarter turn about the crossing point (24, 24), 320 ms (PRD §10,
 * 20 Dec, A). The cross is square, so the turn ends on the rest pose.
 */
export function Close(props: IconProps) {
  return (
    <IconBase name="close" {...props}>
      <IconPart name="cross" origin={[24, 24]}>
        <IconPath d="M14 14L34 34" />
        <IconPath d="M34 14L14 34" />
      </IconPart>
    </IconBase>
  );
}
