import { Heart } from "@/components/icons/Heart";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { copy, sections } from "@/content/copy";
import { testimonials, type Testimonial } from "@/content/testimonials";

/**
 * Reviews, 08 (PRD §6 item 10; brief §4.10, §5.6, §5.8; DS §7.6 scroller
 * rules). A Server Component: fictional sample reviews, disclosed under the
 * heading. No cards, no stars.
 *
 * Layout:
 * - 1024 and up: the featured quote in columns 1 to 7, the three short ones
 *   stacked in 9 to 12, each under a hairline.
 * - 768 to 1023: the featured quote at full width, the short ones in a row of
 *   three.
 * - Below 768: the featured quote at the full content width; the short ones
 *   in a sideways swipe row beside the hanging number column, no hairlines.
 *
 * The swipe row is a focusable, named region, so the arrow keys scroll it.
 * From 768 px nothing scrolls, so the region is `visibility: hidden` there
 * and its list `visible` again: the quotes look and read the same, but the
 * region is no tab stop and no landmark, without client JS.
 * Its padding is 8 px on all sides, pulled 8 px left, so the first quote
 * lines up with the heading and the row ends at the content edge. A quote is
 * 240 px wide, or 48 px less than the row where that is narrower: the row's
 * content box (`100cqw`) is 8 px narrower than the row, hence the 40 px.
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
          <div
            role="region"
            aria-label={reviews.rowLabel}
            tabIndex={0}
            data-reviews-row=""
            className="@container -ml-2 snap-x snap-proximity scroll-px-2 [scrollbar-width:none] overflow-x-auto rounded-xs p-2 md:invisible md:m-0 md:overflow-visible md:p-0 [&::-webkit-scrollbar]:hidden"
          >
            <ul
              role="list"
              data-reveal-group=""
              className="flex w-max gap-4 md:visible md:grid md:w-auto md:grid-cols-3 md:gap-x-gutter lg:grid-cols-1 lg:gap-y-8"
            >
              {others.map((review) => (
                <li
                  key={review.id}
                  data-reveal=""
                  className="w-[min(240px,100cqw-40px)] shrink-0 snap-start md:w-auto md:border-t md:border-hairline md:pt-6"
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
        </div>
      </Container>
    </section>
  );
}
