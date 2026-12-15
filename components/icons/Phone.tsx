import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Phone (every Call). The handset is drawn centred on (24, 24), its bounding-box centre,
 * so the pivot is the handset's real centre.
 * Micro-motion (T4.1): the handset rocks ±8° about its centre.
 */
export function Phone(props: IconProps) {
  return (
    <IconBase name="phone" {...props}>
      <IconPart name="handset" origin={[24, 24]}>
        <IconPath d="M14.6 9.6C24.7 5.27 42.74 23.31 38.41 33.39L35.22 38.16Q34 39.82 32.64 38.45L28.67 34.47Q27.59 33.39 28.67 32.32L30.84 30.15C29.97 24.53 23.48 18.04 17.85 17.17L15.68 19.34Q14.6 20.42 13.52 19.34L9.56 15.37Q8.18 14 9.84 12.78Z" />
      </IconPart>
    </IconBase>
  );
}
