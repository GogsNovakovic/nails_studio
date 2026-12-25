import type { GalleryImage, ImageSource } from "@/content/gallery";

const NARROW = "(width < 48rem)";

/** URL of the widest WebP of a source. */
export function largestWebp(source: ImageSource): string {
  const url = source.srcSet.webp
    .split(", ")
    .find((entry) => entry.endsWith(` ${source.width}w`))
    ?.split(" ")[0];
  if (url === undefined) throw new Error("Photo: no file at source.width");
  return url;
}

type PhotoProps = {
  photo: Pick<GalleryImage, "alt" | "image" | "mobile">;
  /** `sizes` of the `-mobile` source. */
  mobileSizes: string;
  /** Goes before `sizes`; only a photo with no `-mobile` source needs it. */
  narrowSizes?: string;
  sizes: string;
  className: string;
  draggable?: false;
};

/**
 * A photo of `content/gallery.ts` as a `<picture>` (Tech §7): the gallery
 * plates, the lightbox slides and the studio plate.
 * AVIF, then WebP; the art-directed `-mobile` files first, below 768 px.
 * `loading` comes before the sources, so no browser starts an eager fetch.
 */
export function Photo({
  photo,
  mobileSizes,
  narrowSizes,
  sizes,
  className,
  draggable,
}: PhotoProps) {
  const { image, mobile, alt } = photo;
  const all =
    mobile === undefined && narrowSizes !== undefined
      ? `${narrowSizes}, ${sizes}`
      : sizes;
  return (
    <picture>
      {mobile === undefined
        ? null
        : (["avif", "webp"] as const).map((format) => (
            <source
              key={format}
              media={NARROW}
              type={`image/${format}`}
              srcSet={mobile.srcSet[format]}
              sizes={mobileSizes}
              width={mobile.width}
              height={mobile.height}
            />
          ))}
      <source type="image/avif" srcSet={image.srcSet.avif} sizes={all} />
      <img
        alt={alt}
        loading="lazy"
        decoding="async"
        width={image.width}
        height={image.height}
        sizes={all}
        srcSet={image.srcSet.webp}
        src={largestWebp(image)}
        draggable={draggable}
        className={className}
      />
    </picture>
  );
}
