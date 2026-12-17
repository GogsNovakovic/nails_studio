import { describe, expect, test } from "vitest";

import { sections } from "@/content/copy";
import { studio } from "@/content/studio";

import { portfolioHref, sectionHref, telHref } from "./links";

// The phone number is never typed here: every expectation is built from
// content/studio.ts, so the F8.1 scan keeps the number in one file.

describe("telHref (F2.1)", () => {
  test("is tel: plus the E.164 number from content/studio.ts", () => {
    expect(telHref()).toBe(`tel:${studio.phoneE164}`);
  });

  test("is a valid E.164 tel: URI: a plus, then digits only, no spaces", () => {
    expect(telHref()).toMatch(/^tel:\+[1-9]\d{6,14}$/);
  });

  test("dials the displayed number (Irish trunk 0 dropped after +353)", () => {
    const displayDigits = studio.phoneDisplay.replace(/\D/g, "");
    expect(displayDigits.startsWith("0")).toBe(true);
    expect(telHref()).toBe(`tel:+353${displayDigits.slice(1)}`);
  });
});

describe("portfolioHref (D10)", () => {
  // Deliberate tripwire: fails once Goran supplies the URL, so the footer
  // link and this test are revisited together (D10).
  test("is null for the current content value (not an https URL yet)", () => {
    expect(portfolioHref()).toBeNull();
    expect(portfolioHref(studio.portfolioUrl)).toBeNull();
  });

  test("returns an absolute https URL unchanged", () => {
    expect(portfolioHref("https://example.com")).toBe("https://example.com");
    expect(portfolioHref("https://example.com/work/")).toBe(
      "https://example.com/work/",
    );
  });

  test("trims surrounding whitespace before parsing", () => {
    expect(portfolioHref(" https://example.com ")).toBe("https://example.com");
    expect(portfolioHref("\thttps://example.com/work/\n")).toBe(
      "https://example.com/work/",
    );
  });

  test.each([
    ["an empty string", ""],
    ["only whitespace", "   "],
    ["https with no host", "https://"],
    ["a placeholder", "TODO(link)"],
    ["a relative path", "/portfolio"],
    ["a protocol-relative URL", "//example.com"],
    ["plain http", "http://example.com"],
    ["a javascript: URL", "javascript:alert(1)"],
    ["a mailto: URL", "mailto:someone@example.com"],
    ["a data: URL", "data:text/html,hi"],
  ])("is null for %s", (_, url) => {
    expect(portfolioHref(url)).toBeNull();
  });
});

describe("sectionHref (D19)", () => {
  test.each(sections.map((s) => s.id))(
    "%s: #id on the home page, /#id elsewhere",
    (id) => {
      expect(sectionHref(id, { onHome: true })).toBe(`#${id}`);
      expect(sectionHref(id, { onHome: false })).toBe(`/#${id}`);
    },
  );
});
