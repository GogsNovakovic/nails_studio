import { describe, expect, test } from "vitest";

import { faqs } from "@/content/faq";

import { fill } from "./fill";
import { faqEntries, faqPageSchema, toJsonLd } from "./schema";

describe("faqEntries (F13.1, F13.2)", () => {
  test("every question of content/faq.ts, in order, with its tokens filled", () => {
    const entries = faqEntries();
    expect(entries).toStrictEqual(
      faqs.map(({ id, question, answer }) => ({
        id,
        question: fill(question),
        answer: fill(answer),
      })),
    );
    expect(entries.length).toBeGreaterThanOrEqual(6);
    expect(entries.length).toBeLessThanOrEqual(8);
    expect(JSON.stringify(entries)).not.toMatch(/[{}]\w+:/);
  });
});

describe("faqPageSchema", () => {
  test("one Question with its accepted Answer per entry, nothing else", () => {
    expect(
      faqPageSchema([
        { question: "One?", answer: "Yes." },
        { question: "Two?", answer: "No." },
      ]),
    ).toStrictEqual({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "One?",
          acceptedAnswer: { "@type": "Answer", text: "Yes." },
        },
        {
          "@type": "Question",
          name: "Two?",
          acceptedAnswer: { "@type": "Answer", text: "No." },
        },
      ],
    });
  });
});

describe("toJsonLd", () => {
  test("no '<' survives, and the JSON still says the same", () => {
    const schema = faqPageSchema([
      { question: "</script><script>x()", answer: "a <!-- b < c" },
    ]);
    const json = toJsonLd(schema);
    expect(json).not.toContain("<");
    expect(json).toContain("\\u003c/script>");
    expect(JSON.parse(json)).toStrictEqual(schema);
  });
});
