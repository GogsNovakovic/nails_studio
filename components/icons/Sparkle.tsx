import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Sparkle (Shade studio, "Your look"). It draws on. Micro-motion after launch (J20): the
 * main star twinkles once per look change (scale 0.85 to 1 and a 15° turn about its centre).
 */
export function Sparkle(props: IconProps) {
  return (
    <IconBase name="sparkle" {...props}>
      <IconPart name="star" origin={[21, 26]}>
        <IconPath d="M21 9Q22.6 24.4 34 26Q22.6 27.6 21 43Q19.4 27.6 8 26Q19.4 24.4 21 9Z" />
      </IconPart>
      <IconPath d="M37 6Q37.6 10.4 42 11Q37.6 11.6 37 16Q36.4 11.6 32 11Q36.4 10.4 37 6Z" />
    </IconBase>
  );
}
