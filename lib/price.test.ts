import { describe, expect, test } from "vitest";

import { priceCategories, priceItems } from "@/content/prices";

import { formatPrice, formatPriceParts, parseDuration } from "./price";

describe("formatPrice", () => {
  test("a fixed price gets the euro sign and no decimals", () => {
    expect(formatPrice(25)).toBe("€25");
    expect(formatPrice(5)).toBe("€5");
    expect(formatPrice(0)).toBe("€0");
  });

  test("a range uses an en dash with no spaces, then the unit (F3.4)", () => {
    expect(formatPrice({ min: 1, max: 5, unit: "per finger" })).toBe(
      "€1–5 per finger",
    );
  });

  test("Nail Art from content reads €1–5 per finger", () => {
    expect(formatPrice(priceItems.get("nails.nail-art")!.price)).toBe(
      "€1–5 per finger",
    );
  });

  test("every price in content formats without throwing", () => {
    for (const category of priceCategories) {
      for (const item of category.items) {
        expect(formatPrice(item.price)).toMatch(/^€\d+(–\d+ .+)?$/);
      }
    }
  });

  test.each([
    ["non-integer", 25.5],
    ["negative", -1],
    ["NaN", Number.NaN],
    ["Infinity", Number.POSITIVE_INFINITY],
  ])("throws on a %s fixed price", (_label, value) => {
    expect(() => formatPrice(value)).toThrow(RangeError);
  });

  test.each([
    ["non-integer min", { min: 1.5, max: 5, unit: "per finger" }],
    ["negative min", { min: -1, max: 5, unit: "per finger" }],
    ["NaN max", { min: 1, max: Number.NaN, unit: "per finger" }],
    ["non-integer max", { min: 1, max: 4.99, unit: "per finger" }],
  ])("throws on a range with a %s", (_label, value) => {
    expect(() => formatPrice(value)).toThrow(RangeError);
  });
});

describe("formatPriceParts", () => {
  test("a fixed price has an amount and no unit key", () => {
    expect(formatPriceParts(43)).toStrictEqual({ amount: "€43" });
  });

  test("a range splits into amount and unit for the price row", () => {
    expect(
      formatPriceParts({ min: 1, max: 5, unit: "per finger" }),
    ).toStrictEqual({ amount: "€1–5", unit: "per finger" });
  });

  test("throws like formatPrice", () => {
    expect(() => formatPriceParts(-5)).toThrow(RangeError);
    expect(() => formatPriceParts(Number.NaN)).toThrow(RangeError);
  });
});

describe("parseDuration", () => {
  test("a standalone time", () => {
    expect(parseDuration("45 min")).toStrictEqual({
      minutes: 45,
      addOn: false,
    });
    expect(parseDuration("150 min")).toStrictEqual({
      minutes: 150,
      addOn: false,
    });
  });

  test("an add-on time starts with +", () => {
    expect(parseDuration("+10 min")).toStrictEqual({
      minutes: 10,
      addOn: true,
    });
    expect(parseDuration("+5 min")).toStrictEqual({ minutes: 5, addOn: true });
  });

  test("every time in content parses", () => {
    for (const category of priceCategories) {
      for (const item of category.items) {
        expect(parseDuration(item.time).minutes).toBeGreaterThan(0);
      }
    }
  });

  test.each([
    "",
    "45",
    "45min",
    "45  min",
    " 45 min",
    "45 min ",
    "45 MIN",
    "45 mins",
    "0 min",
    "05 min",
    "-10 min",
    "++10 min",
    "+ 10 min",
    "4.5 min",
    "1e2 min",
    "45 min\n",
  ])("throws on %j", (text) => {
    expect(() => parseDuration(text)).toThrow(SyntaxError);
  });
});
