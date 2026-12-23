import { Chevron } from "@/components/icons/Chevron";
import { Close } from "@/components/icons/Close";
import { Container } from "@/components/ui/Container";
import { Lightbox, type LightboxItem } from "@/components/ui/Lightbox";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { copy, sections } from "@/content/copy";
import {
  gallery,
  type GalleryId,
  type GalleryImage,
  type ImageRatio,
  type ImageSource,
} from "@/content/gallery";
import { fill } from "@/lib/fill";

/**
 * Gallery, 04 (PRD §6; F5.1 to F5.4; brief §4.6, §5.7; DS §5.2, §7.18;
 * Tech §7; PRD §10, 22 Dec, Z2, Z9; 23 Dec, E1 to E11).
 *
 * A Server Component around the one client island, `Lightbox`, which gets
 * the rendered slides, captions, filled counters, labels and icons as props.
 *
 * Each plate is an `<a>` to its largest desktop WebP: the lightbox takes over
 * a plain click, a modified click or a page without JS opens the file (E2).
 * Its name is the photo's alt text; the Caption is outside the link. No hover
 * state (E8). The 1 px frame (DS §6) is drawn over the photo by `::after`.
 *
 * Layout, one DOM in G1 to G8 order: three stacks (G1 to G3, G4 to G6, G7
 * and G8).
 * - 1024 and up: heading in columns 1 to 4, intro in 5 to 9 on the H2's last
 *   baseline; 64 px; the stacks are the three columns.
 * - 768 to 1023: two columns. The third stack's box dissolves
 *   (`display: contents`), so G7 lands under the first stack, G8 under the
 *   second.
 * - Below 768: every stack dissolves into a two-column grid, 16 px apart:
 *   G1 and G4 span it, G2 + G3, G5 + G6 and G7 + G8 are pairs (Z2).
 * - Plate to Caption 8 px, Caption to the next plate 24 px.
 *
 * T4.1 hooks: `data-reveal-group` on the grid, `data-reveal` on each figure.
 */

const SECTION = sections.find((section) => section.id === "gallery")!;

const STACKS: readonly (readonly GalleryImage[])[] = [
  gallery.slice(0, 3),
  gallery.slice(3, 6),
  gallery.slice(6),
];

/** Plates that span the content width below 768 px; the others are pairs. */
const LARGE: ReadonlySet<GalleryId> = new Set(["g1", "g4"]);

const NARROW = "(width < 48rem)";

/** `sizes`, verbatim from Tech §7 (Z9, E7); a test compares them. */
const PLATE_SIZES =
  "(width >= 87rem) 384px, (width >= 64rem) calc((100vw - 232px) / 3), calc(50vw - 50px)";
const LARGE_PLATE_SIZES = "calc(100vw - 40px)";
const PAIR_PLATE_SIZES = "calc(50vw - 28px)";
const LIGHTBOX_NARROW_SIZES =
  "(width < 48rem) and (orientation: portrait) min(calc(100vw - 40px), calc(80vh - 136px)), (width < 48rem) min(calc(100vw - 160px), calc(80vh - 73px))";
const LIGHTBOX_SIZES = {
  "4:5":
    "(width >= 64rem) min(calc(100vw - 328px), calc(80vh - 108px)), min(calc(100vw - 200px), calc(80vh - 82px))",
  "3:2":
    "(width >= 64rem) min(calc(100vw - 328px), calc(150vh - 204px)), min(calc(100vw - 200px), calc(150vh - 154px))",
} as const satisfies Record<ImageRatio, string>;

/** URL of the widest WebP of a source. */
function largestWebp(source: ImageSource): string {
  const url = source.srcSet.webp
    .split(", ")
    .find((entry) => entry.endsWith(` ${source.width}w`))
    ?.split(" ")[0];
  if (url === undefined) throw new Error("Gallery: no file at source.width");
  return url;
}

type PhotoProps = {
  photo: GalleryImage;
  /** `sizes` of the `-mobile` source. */
  mobileSizes: string;
  /** Goes before `sizes` when the photo has no `-mobile` source. */
  narrowSizes: string;
  sizes: string;
  className: string;
  draggable?: false;
};

/**
 * AVIF, then WebP; the art-directed `-mobile` files first, below 768 px.
 * `loading` comes before the sources, so no browser starts an eager fetch.
 */
function Photo({
  photo,
  mobileSizes,
  narrowSizes,
  sizes,
  className,
  draggable,
}: PhotoProps) {
  const { image, mobile, alt } = photo;
  const all = mobile === undefined ? `${narrowSizes}, ${sizes}` : sizes;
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

function Plate({ photo, index }: { photo: GalleryImage; index: number }) {
  const large = LARGE.has(photo.id);
  const mobileSizes = large ? LARGE_PLATE_SIZES : PAIR_PLATE_SIZES;
  return (
    <figure data-reveal="" className={large ? "max-md:col-span-2" : undefined}>
      <a
        href={largestWebp(photo.image)}
        aria-haspopup="dialog"
        data-lightbox-open={index}
        className="relative block rounded-xs after:pointer-events-none after:absolute after:inset-0 after:rounded-xs after:border after:border-hairline"
      >
        <Photo
          photo={photo}
          mobileSizes={mobileSizes}
          narrowSizes={`${NARROW} ${mobileSizes}`}
          sizes={PLATE_SIZES}
          className={[
            "block aspect-4/5 w-full rounded-xs object-cover",
            photo.image.ratio === "3:2" ? "md:aspect-3/2" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        />
      </a>
      <figcaption className="mt-2 text-caption">{photo.caption}</figcaption>
    </figure>
  );
}

export function Gallery() {
  const { gallery: text, lightbox } = copy;

  const items: readonly LightboxItem[] = gallery.map(
    (photo: GalleryImage, index) => ({
      slide: (
        <Photo
          photo={photo}
          mobileSizes={LIGHTBOX_NARROW_SIZES}
          narrowSizes={LIGHTBOX_NARROW_SIZES}
          sizes={LIGHTBOX_SIZES[photo.image.ratio]}
          className="block size-full object-cover"
          draggable={false}
        />
      ),
      caption: photo.caption,
      counter: fill(lightbox.counter, { n: index + 1, total: gallery.length }),
      ratio: photo.image.ratio.replace(":", " / "),
      maxWidth: photo.image.width,
    }),
  );

  return (
    <section
      id={SECTION.id}
      aria-labelledby="gallery-title"
      className="scroll-mt-2 py-section"
    >
      <Container>
        <div className="lg:grid lg:grid-cols-12 lg:items-baseline-last lg:gap-x-gutter">
          <SectionHeading
            titleId="gallery-title"
            number={SECTION.number}
            eyebrow={text.eyebrow}
            heading={text.heading}
            className="lg:col-span-4"
          />
          <div className="mt-6 max-md:pl-10 lg:col-span-5 lg:mt-0">
            <p className="max-w-[46ch] text-lead text-pretty">{text.intro}</p>
          </div>
        </div>

        <div
          data-reveal-group=""
          className="mt-12 grid grid-cols-2 gap-x-4 gap-y-6 md:gap-x-gutter lg:mt-16 lg:grid-cols-3 lg:items-start"
        >
          {STACKS.map((stack, column) => (
            <div
              key={stack[0].id}
              className={
                column === 2
                  ? "contents lg:grid lg:gap-y-6"
                  : "contents md:grid md:content-start md:gap-y-6"
              }
            >
              {stack.map((photo) => (
                <Plate
                  key={photo.id}
                  photo={photo}
                  index={gallery.findIndex(({ id }) => id === photo.id)}
                />
              ))}
            </div>
          ))}
        </div>
      </Container>

      <Lightbox
        items={items}
        linkAttribute="data-lightbox-open"
        label={lightbox.label}
        closeLabel={lightbox.close}
        previousLabel={lightbox.previous}
        nextLabel={lightbox.next}
        closeIcon={<Close />}
        previousIcon={<Chevron direction="left" />}
        nextIcon={<Chevron />}
      />
    </section>
  );
}
