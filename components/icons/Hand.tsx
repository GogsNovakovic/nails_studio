import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Hand (The studio, 32 px), drawn like the logo hand: back of the hand from the wrist,
 * three fingers fanned so the nails stay apart at 32 px, the palm edge back to the wrist.
 * Each finger is one stroke: its edge, then its almond nail. The nails are baked from
 * NAIL_SHAPES.almond (scaled, rotated, started at a side wall); regenerate them if it changes.
 * Micro-motion (T4.1): the fingers flex, up to 6° about the knuckles.
 */
export function Hand(props: IconProps) {
  return (
    <IconBase name="hand" {...props}>
      <IconPath d="M38.23 9.39C35.04 9.73 31.46 10.69 27.89 12.36" />
      <IconPart name="fingers" origin={[31.08, 21.2]}>
        <IconPath d="M27.89 12.36L14.6 16.12C15.6 15.86 16.48 16.88 16.85 18.28C17.21 19.69 16.95 21.01 15.95 21.27L14.37 21.68C11.23 22.5 8.01 22.12 5.98 21.12C7.27 19.26 9.88 17.35 13.03 16.53L14.6 16.12" />
        <IconPath d="M30.49 18.3L13.33 25.1C14.29 24.74 15.28 25.66 15.79 27.02C16.3 28.37 16.18 29.71 15.21 30.08L13.69 30.65C10.65 31.8 7.41 31.77 5.28 30.99C6.36 29 8.77 26.83 11.81 25.68L13.33 25.1" />
        <IconPath d="M31.64 24.78L18.12 32.67C19.02 32.17 20.13 32.93 20.83 34.2C21.54 35.46 21.62 36.81 20.72 37.31L19.3 38.11C16.46 39.69 13.25 40.13 11.03 39.68C11.81 37.56 13.86 35.05 16.7 33.46L18.12 32.67" />
        <IconPath d="M20.72 37.31L34.51 29.92" />
      </IconPart>
      <IconPath d="M34.51 29.92C37.39 29.24 40.5 27.13 43.13 24.48" />
    </IconBase>
  );
}
