import { describe, expect, test } from "vitest";

import { priceCategories, priceItems } from "@/content/prices";

import { formatPrice, formatPriceParts, parseDuration } from "./price";

// Vitest's toThrow(errorInstance) checks the class and the exact message.
// The `got …` part is written out literally, not rebuilt the way price.ts
// builds it, so a change to how the bad value is printed also fails here.
const priceError = (got: string) =>
  new RangeError(
    `Price must be a non-negative whole number of euros, got ${got}`,
  );

const durationError = (got: string) =>
  new SyntaxError(`Duration must look like "45 min" or "+10 min", got ${got}`);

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
    ["non-integer", 25.5, "25.5"],
    ["negative", -1, "-1"],
    ["NaN", Number.NaN, "NaN"],
    ["Infinity", Number.POSITIVE_INFINITY, "Infinity"],
  ])("throws on a %s fixed price", (_label, value, got) => {
    expect(() => formatPrice(value)).toThrow(priceError(got));
  });

  test.each([
    ["non-integer min", { min: 1.5, max: 5, unit: "per finger" }, "1.5"],
    ["negative min", { min: -1, max: 5, unit: "per finger" }, "-1"],
    ["NaN max", { min: 1, max: Number.NaN, unit: "per finger" }, "NaN"],
    ["non-integer max", { min: 1, max: 4.99, unit: "per finger" }, "4.99"],
  ])("throws on a range with a %s", (_label, value, got) => {
    expect(() => formatPrice(value)).toThrow(priceError(got));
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
    expect(() => formatPriceParts(-5)).toThrow(priceError("-5"));
    expect(() => formatPriceParts(Number.NaN)).toThrow(priceError("NaN"));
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
    ["", '""'],
    ["45", '"45"'],
    ["45min", '"45min"'],
    ["45  min", '"45  min"'],
    [" 45 min", '" 45 min"'],
    ["45 min ", '"45 min "'],
    ["45 MIN", '"45 MIN"'],
    ["45 mins", '"45 mins"'],
    ["0 min", '"0 min"'],
    ["05 min", '"05 min"'],
    ["-10 min", '"-10 min"'],
    ["++10 min", '"++10 min"'],
    ["+ 10 min", '"+ 10 min"'],
    ["4.5 min", '"4.5 min"'],
    ["1e2 min", '"1e2 min"'],
    ["45 min\n", '"45 min\\n"'],
  ])("throws on %j", (text, got) => {
    expect(() => parseDuration(text)).toThrow(durationError(got));
  });
});
