/**
 * Structured data (PRD F13.2, N4; brief §5.9; Tech §2). `FAQPage` only for
 * now; `NailSalon` comes with the metadata in T5.2.
 *
 * The FAQ section renders `faqEntries()` and passes the same array to
 * `faqPageSchema`, so the JSON-LD always says what the page says.
 */

import { faqs, type FaqId } from "@/content/faq";

import { fill } from "./fill";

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

/**
 * JSON for a `<script type="application/ld+json">`. Every "<" is escaped, so
 * no string can close the script element or open a comment in it.
 */
export function toJsonLd(schema: object): string {
  return JSON.stringify(schema).replace(/</g, "\\u003c");
}
