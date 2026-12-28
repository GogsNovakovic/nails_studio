import { describe, expect, test } from "vitest";

import { faqs } from "@/content/faq";
import { studio } from "@/content/studio";

import { fill } from "./fill";
import { faqEntries, faqPageSchema, nailSalonSchema, toJsonLd } from "./schema";
import { siteUrl } from "./site";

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

describe("nailSalonSchema (N4; brief §5.9)", () => {
  const schema = nailSalonSchema();

  test("holds these fields and no other: no postcode, geo or rating", () => {
    expect(Object.keys(schema)).toStrictEqual([
      "@context",
      "@type",
      "name",
      "url",
      "image",
      "telephone",
      "address",
      "openingHoursSpecification",
    ]);
    expect(Object.keys(schema.address)).toStrictEqual([
      "@type",
      "streetAddress",
      "addressLocality",
      "addressRegion",
    ]);
  });

  test("name, phone, address and links come from content and the site URL", () => {
    expect(schema).toMatchObject({
      "@context": "https://schema.org",
      "@type": "NailSalon",
      name: studio.name,
      telephone: studio.phoneE164,
      url: siteUrl("/"),
      image: siteUrl("/og.jpg"),
    });
    const { streetAddress, addressLocality, addressRegion } = schema.address;
    expect(streetAddress).toBe(studio.addressLines[0]);
    expect(addressLocality).toBe(studio.town);
    expect(`${addressLocality}, ${addressRegion}`).toBe(studio.addressLines[1]);
  });

  test("every open day once, with its hours; closed days are left out", () => {
    const open = schema.openingHoursSpecification.flatMap((spec) =>
      spec.dayOfWeek.map((day) => [day, spec.opens, spec.closes]),
    );
    expect(open).toStrictEqual([
      ["Monday", "10:00", "18:00"],
      ["Tuesday", "10:00", "18:00"],
      ["Wednesday", "10:00", "18:00"],
      ["Thursday", "10:00", "19:00"],
      ["Friday", "10:00", "19:00"],
      ["Saturday", "10:00", "18:00"],
    ]);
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
