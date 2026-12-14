import { IconBase, IconPart, IconPath, type IconProps } from "./Icon";

/**
 * Phone (every Call). Micro-motion (T4.1): the handset rocks ±8° about its centre.
 */
export function Phone(props: IconProps) {
  return (
    <IconBase name="phone" {...props}>
      <IconPart name="handset" origin={[24, 24]}>
        <IconPath d="M12.03 12.17C22.12 7.84 40.16 25.88 35.83 35.97L32.65 40.73Q31.43 42.39 30.06 41.02L26.09 37.05Q25.01 35.97 26.09 34.89L28.26 32.73C27.39 27.1 20.9 20.61 15.27 19.74L13.11 21.91Q12.03 22.99 10.95 21.91L6.98 17.94Q5.61 16.57 7.27 15.35Z" />
      </IconPart>
    </IconBase>
  );
}
