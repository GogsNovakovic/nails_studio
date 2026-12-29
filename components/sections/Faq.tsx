import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { copy, sections } from "@/content/copy";
import { fillParts } from "@/lib/fill";
import { telHref } from "@/lib/links";
import { faqEntries, faqPageSchema, toJsonLd } from "@/lib/schema";

/**
 * FAQ and aftercare, 07 (F13.1, F13.2; brief §4.9, §5.5, §5.8; DS §7.13).
 *
 * A Server Component: native `<details>`, all closed, each opening on its
 * own, so the section works the same without JS. The `FAQPage` JSON-LD is
 * built from the array the items are rendered from.
 *
 * The plus is two 1.25 px strokes in a 20 px box and turns into a cross while
 * its item is open, in 240 ms (`data-faq-plus` in `app/globals.css`).
 *
 * Layout: from 1024 px the heading block and the phone line in columns 1 to
 * 4 and the items in 5 to 12; below, the items follow, across the 8 columns
 * from 768 px and beside the hanging number column below it.
 */

const SECTION = sections.find((section) => section.id === "faq")!;

export function Faq() {
  const { faq } = copy;
  const entries = faqEntries();

  return (
    <section
      id={SECTION.id}
      aria-labelledby="faq-title"
      className="scroll-mt-2 py-section wrap-anywhere"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(faqPageSchema(entries)) }}
      />
      <Container className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-gutter">
        <div className="lg:col-span-4">
          <SectionHeading
            titleId="faq-title"
            number={SECTION.number}
            eyebrow={faq.eyebrow}
            heading={faq.heading}
            intro={faq.intro}
          />
          <p className="mt-6 text-body max-md:pl-(--hang)">
            {fillParts(faq.more, {}, { keep: ["phone"] }).map((part, index) =>
              part.kind === "token" ? (
                <a
                  key={index}
                  href={telHref()}
                  className="inline-flex min-h-11 items-center rounded-xs text-accent lining-nums tabular-nums underline decoration-1 underline-offset-4 hover:text-accent-hover active:text-accent-pressed"
                >
                  {part.text}
                </a>
              ) : (
                part.text
              ),
            )}
          </p>
        </div>

        <div className="mt-12 max-md:pl-(--hang) lg:col-span-8 lg:mt-0">
          {entries.map(({ id, question, answer }) => (
            <details key={id} className="border-t border-hairline">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 rounded-xs py-5 text-title hover:text-accent-hover [&::-webkit-details-marker]:hidden">
                {question}
                <svg
                  aria-hidden="true"
                  data-faq-plus=""
                  viewBox="0 0 20 20"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  className="mt-[calc(0.5lh-10px)] shrink-0 text-fg in-open:rotate-45 forced-colors:text-[CanvasText]"
                >
                  <path d="M10 3V17" />
                  <path d="M3 10H17" />
                </svg>
              </summary>
              <p className="max-w-[62ch] pb-6 text-body text-pretty">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
