/**
 * Structured data (PRD F13.2, N4; brief §5.9; Tech §2): `FAQPage` in the FAQ
 * section and `NailSalon` on the home page.
 *
 * The FAQ section renders `faqEntries()` and passes the same array to
 * `faqPageSchema`, so the JSON-LD always says what the page says.
 */

import { faqs, type FaqId } from "@/content/faq";
import { studio, type Studio } from "@/content/studio";

import { fill } from "./fill";
import { siteUrl } from "./site";

export type FaqEntry = {
  readonly id: FaqId;
  readonly question: string;
  readonly answer: string;
};

/** The questions and answers with every price, time and offer filled in. */
export function faqEntries(): FaqEntry[] {
  return faqs.map(({ id, question, answer }) => ({
    id,
    question: fill(question),
    answer: fill(answer),
  }));
}

/** schema.org `FAQPage` with one `Question` per entry, in page order. */
export function faqPageSchema(
  entries: readonly Pick<FaqEntry, "question" | "answer">[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entries.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

/** schema.org names its days with a capital: "monday" is "Monday". */
const dayName = (day: string) => day[0].toUpperCase() + day.slice(1);

/**
 * schema.org `NailSalon` from `content/studio.ts` and nothing else. The
 * address is fictional, so there is no postal code and no geo point; the
 * reviews are samples, so there is no rating (brief §5.9). A closed day has no
 * entry in the opening hours.
 */
export function nailSalonSchema(salon: Studio = studio) {
  const [streetAddress, townLine] = salon.addressLines;
  const [addressLocality, addressRegion] = townLine.split(", ");
  return {
    "@context": "https://schema.org",
    "@type": "NailSalon",
    name: salon.name,
    url: siteUrl("/"),
    image: siteUrl("/og.jpg"),
    telephone: salon.phoneE164,
    address: {
      "@type": "PostalAddress",
      streetAddress,
      addressLocality,
      addressRegion,
    },
    openingHoursSpecification: salon.hours.flatMap((group) =>
      group.closed
        ? []
        : {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: group.days.map(dayName),
            opens: group.open,
            closes: group.close,
          },
    ),
  };
}

/**
 * JSON for a `<script type="application/ld+json">`. Every "<" is escaped, so
 * no string can close the script element or open a comment in it.
 */
export function toJsonLd(schema: object): string {
  return JSON.stringify(schema).replace(/</g, "\\u003c");
}
