import { afterEach, describe, expect, test, vi } from "vitest";

import robots from "@/app/robots";
import { copy } from "@/content/copy";
import { studio } from "@/content/studio";

import { isIndexable, shareCard, siteUrl } from "./site";

describe("siteUrl (Tech §3)", () => {
  test("is localhost when the variable is missing or empty", () => {
    expect(siteUrl("/", undefined)).toBe("http://localhost:3000/");
    expect(siteUrl("/", "")).toBe("http://localhost:3000/");
  });

  test("joins the path to the origin, with or without its slash", () => {
    expect(siteUrl("/", "https://example.com")).toBe("https://example.com/");
    expect(siteUrl("/og.jpg", "https://example.com/")).toBe(
      "https://example.com/og.jpg",
    );
  });

  test("throws on an address without a scheme, so the build fails", () => {
    expect(() => siteUrl("/", "example.com")).toThrow();
  });
});

describe("isIndexable (AGENTS hard rule 6)", () => {
  test('only the exact string "true" allows indexing', () => {
    expect(isIndexable("true")).toBe(true);
  });

  test.each([undefined, "", "false", "TRUE", " true", "true ", "1", "yes"])(
    "%j keeps noindex",
    (flag) => {
      expect(isIndexable(flag)).toBe(false);
    },
  );
});

describe("robots.txt (PRD §10, J18)", () => {
  afterEach(() => vi.unstubAllEnvs());

  test.each(["", "false", "TRUE", "true"])(
    'NEXT_PUBLIC_INDEXABLE=%j: crawling is allowed; the sitemap is named only for "true"',
    (flag) => {
      vi.stubEnv("NEXT_PUBLIC_INDEXABLE", flag);
      const { rules, sitemap } = robots();
      expect(rules).toStrictEqual({ userAgent: "*", allow: "/" });
      expect(sitemap).toBe(
        flag === "true" ? siteUrl("/sitemap.xml") : undefined,
      );
    },
  );
});

describe("shareCard (N4)", () => {
  test("one 1200 × 630 image with the alt from content, locale en_IE", () => {
    expect(shareCard).toStrictEqual({
      type: "website",
      siteName: studio.name,
      locale: "en_IE",
      images: {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: copy.meta.ogAlt,
      },
    });
  });
});
