import { readFileSync } from "node:fs";

import { describe, expect, test } from "vitest";

import {
  LOOK_KEYS,
  readLook,
  readTone,
  writeLook,
  type LookOptions,
} from "./look-url";

const options: LookOptions = {
  shade: [{ id: "red" }, { id: "blue" }],
  shape: [{ id: "round" }, { id: "flat" }],
  finish: [{ id: "matt" }, { id: "wet" }],
};
const fallback = { shade: "red", shape: "round", finish: "matt" };

test("the module imports nothing, so it stays out of content/ (J3)", () => {
  const source = readFileSync(
    new URL("./look-url.ts", import.meta.url),
    "utf8",
  );
  expect(source).not.toMatch(/^\s*(import|export .* from)\b/m);
  expect(source).not.toMatch(/\b(import|require)\s*\(/);
});

describe("readLook (F10.8)", () => {
  test("reads the three params against the lists it is given", () => {
    expect(
      readLook("?finish=wet&shape=flat&shade=blue", options, fallback),
    ).toStrictEqual({ shade: "blue", shape: "flat", finish: "wet" });
  });

  test("an empty string, the server snapshot, gives the fallback (J4)", () => {
    expect(readLook("", options, fallback)).toStrictEqual(fallback);
  });

  test.each(LOOK_KEYS)(
    "an unknown %s falls back for that field only",
    (key) => {
      const search = new URLSearchParams({
        shade: "blue",
        shape: "flat",
        finish: "wet",
        [key]: "constructor",
      });
      expect(readLook(search, options, fallback)).toStrictEqual({
        shade: "blue",
        shape: "flat",
        finish: "wet",
        [key]: fallback[key],
      });
    },
  );

  test("a repeated param uses its first value", () => {
    expect(readLook("shade=blue&shade=red", options, fallback).shade).toBe(
      "blue",
    );
    expect(readLook("shade=nope&shade=blue", options, fallback).shade).toBe(
      "red",
    );
  });

  test("does not change the fallback it is given", () => {
    const frozen = Object.freeze({ ...fallback });
    expect(readLook("shade=blue", options, frozen).shade).toBe("blue");
    expect(frozen).toStrictEqual(fallback);
  });
});

describe("writeLook (F10.7, J5)", () => {
  const look = { shade: "blue", shape: "flat", finish: "wet" };
  const query = "shade=blue&shape=flat&finish=wet";

  test("writes all three params in order, with no '?'", () => {
    expect(writeLook(look)).toBe(query);
    expect(writeLook(look, "?")).toBe(query);
  });

  test("keeps other params and their values, repeated ones included", () => {
    expect(writeLook(look, "?utm_source=insta&tag=a&tag=b")).toBe(
      `utm_source=insta&tag=a&tag=b&${query}`,
    );
    const kept = new URLSearchParams(
      writeLook(look, "?q=nails%20%26%20lashes&city=D%C3%BAn&empty="),
    );
    expect(kept.get("q")).toBe("nails & lashes");
    expect(kept.get("city")).toBe("Dún");
    expect(kept.get("empty")).toBe("");
  });

  test("replaces an old look in place, invalid and repeated values included", () => {
    expect(
      writeLook(look, "?shade=nope&ref=x&shade=red&finish=matt&shape=round"),
    ).toBe("shade=blue&ref=x&finish=wet&shape=flat");
  });

  test("round trip through readLook", () => {
    expect(
      readLook(writeLook(look, "?ref=x"), options, fallback),
    ).toStrictEqual(look);
  });
});

describe("the skin tone (F10.7, F10.8, F10.11, J24)", () => {
  const tones = [{ id: "pale" }, { id: "dark" }];
  const look = { shade: "blue", shape: "flat", finish: "wet" };
  const query = "shade=blue&shape=flat&finish=wet";

  test("reads a tone that is in the list, the first of a repeated one", () => {
    expect(readTone("?tone=dark&shade=blue", tones)).toBe("dark");
    expect(readTone("tone=dark&tone=pale", tones)).toBe("dark");
  });

  test.each(["", "?shade=blue", "tone=", "tone=Dark", "tone=nope&tone=dark"])(
    "%j has no valid tone",
    (search) => {
      expect(readTone(search, tones)).toBeUndefined();
    },
  );

  test("a tone is no part of the look", () => {
    expect(readLook(`${query}&tone=dark`, options, fallback)).toStrictEqual(
      look,
    );
  });

  test("is written after the look only when there is one; the URL without it is exactly the old one", () => {
    expect(writeLook(look)).toBe(query);
    expect(writeLook({ ...look, tone: undefined }, "?ref=x")).toBe(
      `ref=x&${query}`,
    );
    expect(writeLook({ ...look, tone: "dark" }, "?ref=x")).toBe(
      `ref=x&${query}&tone=dark`,
    );
  });

  test("replaces a tone in place; an invalid one is dropped", () => {
    expect(
      writeLook({ ...look, tone: "pale" }, "?tone=dark&ref=x&tone=nope"),
    ).toBe(`tone=pale&ref=x&${query}`);
    expect(writeLook(look, "?tone=nope&ref=x")).toBe(`ref=x&${query}`);
  });
});
