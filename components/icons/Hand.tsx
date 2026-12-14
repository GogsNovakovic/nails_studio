import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Hand (The studio), drawn like the logo hand: back of the hand from the wrist, three fingers
 * as long lines, each ending in the almond nail from `nail-shapes.ts`.
 * Micro-motion (T4.1): the fingers flex, up to 6° about the knuckles.
 */
export function Hand(props: IconProps) {
  return (
    <IconBase name="hand" {...props}>
      <IconPath d="M38.23 9.89C35.04 10.23 31.46 11.19 27.72 12.91M33.9 30.68C37.39 29.74 40.5 27.63 43.13 24.98" />
      <IconPart name="fingers" origin={[31.08, 21.7]}>
        <IconPath d="M27.5 12.99L16.58 17.76M30.49 18.8L15.62 24.65M31.89 25.16L19.82 30.69M34.26 30.54L22.03 35.7M6.47 24.92C8.62 25.63 11.86 25.56 14.86 24.32L16.36 23.69C17.32 23.29 17.39 21.95 16.84 20.61C16.28 19.27 15.28 18.38 14.32 18.78L12.82 19.4C9.82 20.65 7.48 22.9 6.47 24.92ZM5.28 31.49C7.41 32.26 10.65 32.31 13.69 31.15L15.21 30.58C16.17 30.21 16.3 28.87 15.79 27.51C15.28 26.16 14.3 25.24 13.33 25.6L11.81 26.18C8.76 27.33 6.36 29.51 5.28 31.49ZM9.86 38.06C12.03 38.72 15.27 38.59 18.24 37.28L19.73 36.63C20.68 36.21 20.73 34.87 20.14 33.54C19.56 32.21 18.53 31.35 17.59 31.76L16.1 32.42C13.12 33.72 10.84 36.02 9.86 38.06Z" />
      </IconPart>
    </IconBase>
  );
}
