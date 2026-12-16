import { afterEach, describe, expect, test, vi } from "vitest";

import { offerCopy, type BundleCategory } from "@/content/offers";

import { getDiscount, type BundleResult } from "./bundle";
import { fill } from "./fill";

/**
 * All eight selections (F4.4) with the text a visitor sees, from brief §5.3,
 * and the exact result, so the template is checked as well as its filled text
 * (the feet and lashes hints fill to the same words from different templates).
 * A discount shows the numeral and its line; a hint shows no numeral.
 */
const cases: readonly {
  readonly selection: readonly BundleCategory[];
  readonly numeral: string | null;
  readonly text: string;
  readonly result: BundleResult;
}[] = [
  {
    selection: [],
    numeral: null,
    text: "Pick two or more to see your discount.",
    result: { kind: "hint", hint: offerCopy.hint.none },
  },
  {
    selection: ["nails"],
    numeral: null,
    text: "Add feet for 10% off, or lashes for 10% off.",
    result: { kind: "hint", hint: offerCopy.hint.nails },
  },
  {
    selection: ["feet"],
    numeral: null,
    text: "Add nails for 10% off.",
    result: { kind: "hint", hint: offerCopy.hint.feet },
  },
  {
    selection: ["lashes"],
    numeral: null,
    text: "Add nails for 10% off.",
    result: { kind: "hint", hint: offerCopy.hint.lashes },
  },
  {
    selection: ["feet", "lashes"],
    numeral: null,
    text: "Feet and lashes have no bundle on their own. Add nails for 15% off all three.",
    result: { kind: "hint", hint: offerCopy.hint.feetLashes },
  },
  {
    selection: ["nails", "feet"],
    numeral: "10%",
    text: "off nails and feet. Add lashes for 15% off all three.",
    result: {
      kind: "discount",
      offerId: "nails-feet",
      value: 10,
      line: offerCopy.result.nailsFeet,
    },
  },
  {
    selection: ["nails", "lashes"],
    numeral: "10%",
    text: "off nails and lashes. Add feet for 15% off all three.",
    result: {
      kind: "discount",
      offerId: "nails-lashes",
      value: 10,
      line: offerCopy.result.nailsLashes,
    },
  },
  {
    selection: ["nails", "feet", "lashes"],
    numeral: "15%",
    text: "off nails, feet and lashes.",
    result: {
      kind: "discount",
      offerId: "all-three",
      value: 15,
      line: offerCopy.result.allThree,
    },
  },
];

describe("getDiscount: all eight selections (F4.4)", () => {
  test("the table covers every subset of nails, feet and lashes once", () => {
    const keys = cases.map(({ selection }) => [...selection].sort().join("+"));
    expect(new Set(keys).size).toBe(8);
  });

  test.each(cases)(
    "$selection → $numeral $text",
    ({ selection, numeral, text }) => {
      const result = getDiscount(selection);
      if (numeral === null) {
        expect(result.kind).toBe("hint");
        if (result.kind !== "hint") return;
        expect(fill(result.hint)).toBe(text);
      } else {
        expect(result.kind).toBe("discount");
        if (result.kind !== "discount") return;
        expect(fill(offerCopy.numeral, { value: result.value })).toBe(numeral);
        expect(fill(result.line)).toBe(text);
      }
    },
  );

  test.each(cases)(
    "$selection → the exact template from offerCopy",
    ({ selection, result }) => {
      expect(getDiscount(selection)).toStrictEqual(result);
    },
  );
});

describe("getDiscount: offers and values", () => {
  test("Nails + Feet is the nails-feet offer at 10 (F4.1)", () => {
    expect(getDiscount(["nails", "feet"])).toStrictEqual({
      kind: "discount",
      offerId: "nails-feet",
      value: 10,
      line: offerCopy.result.nailsFeet,
    });
  });

  test("Nails + Lashes is the nails-lashes offer at 10 (F4.1)", () => {
    expect(getDiscount(["nails", "lashes"])).toStrictEqual({
      kind: "discount",
      offerId: "nails-lashes",
      value: 10,
      line: offerCopy.result.nailsLashes,
    });
  });

  test("all three is the all-three offer at 15 (F4.2)", () => {
    expect(getDiscount(["nails", "feet", "lashes"])).toStrictEqual({
      kind: "discount",
      offerId: "all-three",
      value: 15,
      line: offerCopy.result.allThree,
    });
  });

  test("a hint never carries a value, so 0% cannot be shown (F4.3)", () => {
    for (const { selection, numeral } of cases) {
      const result = getDiscount(selection);
      if (numeral === null) {
        expect(result).not.toHaveProperty("value");
      } else {
        expect(result).toHaveProperty("value");
        if (result.kind === "discount") expect(result.value).toBeGreaterThan(0);
      }
    }
  });
});

describe("getDiscount: input handling", () => {
  test("order does not matter", () => {
    expect(getDiscount(["lashes", "feet", "nails"])).toStrictEqual(
      getDiscount(["nails", "feet", "lashes"]),
    );
    expect(getDiscount(["feet", "nails"])).toStrictEqual(
      getDiscount(["nails", "feet"]),
    );
  });

  test("duplicates are ignored", () => {
    expect(getDiscount(["nails", "nails", "feet"])).toStrictEqual(
      getDiscount(["nails", "feet"]),
    );
    expect(getDiscount(["feet", "feet"])).toStrictEqual(getDiscount(["feet"]));
  });

  test("accepts any iterable, such as a Set", () => {
    expect(getDiscount(new Set<BundleCategory>(["nails", "lashes"]))).toEqual(
      getDiscount(["nails", "lashes"]),
    );
  });

  test("throws on a category with no bundle", () => {
    expect(() => getDiscount(["nails", "waxing" as BundleCategory])).toThrow(
      new TypeError("Not a bundle category: waxing"),
    );
  });
});

describe("getDiscount: content guard (offers mocked)", () => {
  afterEach(() => {
    vi.doUnmock("@/content/offers");
    vi.resetModules();
  });

  test("a selection with neither an offer nor a hint throws, naming it", async () => {
    // Drop the nails-feet offer: Nails + Feet then has no offer, and no hint
    // exists for it, so hintKey must refuse rather than show a wrong line.
    vi.resetModules();
    vi.doMock("@/content/offers", async (importOriginal) => {
      const actual = await importOriginal<typeof import("@/content/offers")>();
      return {
        ...actual,
        offers: actual.offers.filter((offer) => offer.id !== "nails-feet"),
      };
    });
    const { getDiscount: mocked } = await import("./bundle");
    expect(() => mocked(["nails", "feet"])).toThrow(
      new Error("No offer and no hint for the selection nails + feet"),
    );
    // The other selections are unaffected.
    expect(mocked(["nails", "lashes"])).toMatchObject({
      offerId: "nails-lashes",
    });
  });
});
