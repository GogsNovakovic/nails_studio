import { Heart } from "@/components/icons/Heart";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { copy, sections } from "@/content/copy";
import { testimonials, type Testimonial } from "@/content/testimonials";

/**
 * Reviews, 08 (PRD §6 item 10; PRD §10, J22; brief §4.10, §5.6, §5.8). A
 * Server Component: fictional sample reviews, disclosed under the heading. No
 * cards, no stars.
 *
 * Layout:
 * - 1024 and up: the featured quote in columns 1 to 7, the three short ones
 *   stacked in 9 to 12, each under a hairline.
 * - 768 to 1023: the featured quote at full width, the short ones in a row of
 *   three.
 * - Below 768: the featured quote at the full content width; the short ones
 *   stacked beside the hanging number column, 32 px apart, no hairlines.
 *
 * Motion hooks: `data-reveal-group` on the list, `data-reveal` on each quote
 * (`OnView`), `data-micro` on the featured quote, whose Heart beats on hover.
 */

const SECTION = sections.find((section) => section.id === "reviews")!;

function Attribution({ name, service }: Testimonial) {
  return (
    <>
      <span className="block text-title">{name}</span>
      <span className="mt-1 block text-meta text-fg-muted uppercase">
        {service}
      </span>
    </>
  );
}

export function Reviews() {
  const { reviews } = copy;
  const [featured, ...others] = testimonials;

  return (
    <section
      id={SECTION.id}
      aria-labelledby="reviews-title"
      className="scroll-mt-2 py-section wrap-anywhere"
    >
      <Container className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-gutter">
        <div className="lg:col-span-4">
          <SectionHeading
            titleId="reviews-title"
            number={SECTION.number}
            eyebrow={reviews.eyebrow}
            heading={reviews.heading}
          />
          <p className="mt-4 text-caption text-fg-muted max-md:pl-(--hang)">
            {reviews.disclosure}
          </p>
        </div>

        <figure
          data-reveal=""
          data-micro=""
          className="mt-10 lg:col-span-7 lg:col-start-1 lg:mt-16"
        >
          <blockquote className="relative font-display text-h3 text-pretty md:pl-10">
            <span
              aria-hidden="true"
              className="block font-display text-h2 text-fg-muted max-md:-mb-3 md:absolute md:top-0 md:left-0"
            >
              &ldquo;
            </span>
            <p>{featured.quote}</p>
          </blockquote>
          <figcaption className="mt-6 flex items-start gap-3 md:pl-10">
            <Heart className="mt-[calc(var(--text-title)*0.725-12px)] shrink-0" />
            <span>
              <Attribution {...featured} />
            </span>
          </figcaption>
        </figure>

        <div className="mt-10 max-md:pl-(--hang) lg:col-span-4 lg:col-start-9 lg:mt-16">
          <ul
            role="list"
            data-reveal-group=""
            className="grid gap-x-gutter gap-y-8 md:grid-cols-3 lg:grid-cols-1"
          >
            {others.map((review) => (
              <li
                key={review.id}
                data-reveal=""
                className="md:border-t md:border-hairline md:pt-6"
              >
                <blockquote>
                  <p className="text-body text-pretty">{review.quote}</p>
                </blockquote>
                <p className="mt-4">
                  <Attribution {...review} />
                </p>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
