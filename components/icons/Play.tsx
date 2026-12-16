import { IconBase, IconPath, type IconProps } from "./Icon";

/**
 * Play (hero video button). No micro-motion of its own: the Play/Pause swap and the
 * button's pressed scale are the feedback (PRD §10, 14 Dec, point 6). Optically centred.
 */
export function Play(props: IconProps) {
  return (
    <IconBase name="play" {...props}>
      <IconPath d="M18.3 13.8Q18.3 12 19.9 12.9L36.7 22.7Q38.3 23.6 36.7 24.5L19.9 34.3Q18.3 35.2 18.3 33.4Z" />
    </IconBase>
  );
}
