import { Container } from "@/components/ui/Container";
import { Photo } from "@/components/ui/Photo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { copy, sections } from "@/content/copy";
import { studioPlate } from "@/content/gallery";
import { fill } from "@/lib/fill";

/**
 * The studio, 06 (PRD §6; brief §4.8, §5.8, §6; DS §6; Tech §7; PRD §10,
 * 22 Dec, Z1, Z4, Z9). The quiet page of the menu: no link and no client JS.
 *
 * `data-marble` paints the marble watermark over the whole section
 * (`app/globals.css`), the same rule as the footer's.
 *
 * Layout, one DOM order: heading block, plate, paragraphs.
 * - 1024 and up: text in columns 1 to 5, the 4:5 plate in 7 to 12, both
 *   starting at the section's top padding, the plate's top level with the
 *   eyebrow line.
 * - 768 to 1023: the same with columns 1 to 4 and 5 to 8.
 * - Below 768: heading block and paragraphs beside the hanging number
 *   column; the plate between them at the full content width, cropped 3:2.
 *
 * Motion hooks (`OnView`): `data-reveal` on the text and on the plate.
 */

const SECTION = sections.find((section) => section.id === "studio")!;

/** `sizes`, verbatim from Tech §7 (Z9); a test compares them. */
const MOBILE_SIZES = "calc(100vw - 40px)";
const SIZES =
  "(width >= 87rem) 588px, (width >= 64rem) calc(50vw - 106px), calc(50vw - 50px)";

export function Studio() {
  const { studio } = copy;

  return (
    <section
      id={SECTION.id}
      aria-labelledby="studio-title"
      data-marble=""
      className="scroll-mt-2 py-section wrap-anywhere"
    >
      <Container
        className={[
          "md:grid md:grid-cols-8 md:grid-rows-[auto_1fr] md:gap-x-gutter",
          "lg:grid-cols-12",
        ].join(" ")}
      >
        <SectionHeading
          titleId="studio-title"
          number={SECTION.number}
          eyebrow={studio.eyebrow}
          heading={studio.heading}
          className="md:col-span-4 lg:col-span-5"
        />

        <figure
          data-reveal=""
          className={[
            "max-md:mt-8",
            "md:col-span-4 md:col-start-5 md:row-span-2 md:row-start-1",
            "lg:col-span-6 lg:col-start-7",
          ].join(" ")}
        >
          <div className="relative after:pointer-events-none after:absolute after:inset-0 after:rounded-xs after:border after:border-hairline">
            <Photo
              photo={{ ...studioPlate, alt: studio.imageAlt }}
              mobileSizes={MOBILE_SIZES}
              sizes={SIZES}
              className="block aspect-3/2 w-full rounded-xs object-cover md:aspect-4/5"
            />
          </div>
          <figcaption className="mt-2 text-caption">
            {studio.imageCaption}
          </figcaption>
        </figure>

        <div
          data-reveal=""
          className={[
            "max-w-[62ch] space-y-6 text-body text-pretty max-md:mt-8 max-md:pl-(--hang)",
            "md:col-span-4 md:mt-6 lg:col-span-5",
          ].join(" ")}
        >
          <p>{fill(studio.p1)}</p>
          <p>{fill(studio.p2)}</p>
          <p>{fill(studio.p3)}</p>
        </div>
      </Container>
    </section>
  );
}
