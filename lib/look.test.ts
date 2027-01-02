import { describe, expect, test } from "vitest";

import { copy } from "@/content/copy";
import {
  defaultLook,
  defaultTone,
  finishes,
  shades,
  shapes,
  tones,
  type Look,
} from "@/content/shades";

import { fill, splitMeta } from "./fill";
import { lookLabels, parseLook, parseTone, serializeLook } from "./look";

const allLooks: Look[] = shades.flatMap((shade) =>
  shapes.flatMap((shape) =>
    finishes.map((finish) => ({
      shade: shade.id,
      shape: shape.id,
      finish: finish.id,
    })),
  ),
);

describe("parseLook: valid values are restored (F10.8)", () => {
  test("there are 10 × 3 × 4 = 120 looks", () => {
    expect(allLooks).toHaveLength(120);
  });

  test.each(allLooks)("round trip $shade $shape $finish", (look) => {
    const query = serializeLook(look);
    expect(parseLook(query)).toStrictEqual(look);
    expect(parseLook(`?${query}`)).toStrictEqual(look);
    expect(parseLook(new URLSearchParams(query))).toStrictEqual(look);
  });

  test("param order does not matter, other params are ignored", () => {
    expect(
      parseLook("?utm_source=x&finish=french&shape=square&shade=sky-french"),
    ).toStrictEqual({ shade: "sky-french", shape: "square", finish: "french" });
  });

  test("percent-encoded values decode before matching", () => {
    expect(parseLook("shade=teal%2Dcat%2Deye&finish=cat%2Deye")).toStrictEqual({
      shade: "teal-cat-eye",
      shape: "almond",
      finish: "cat-eye",
    });
  });
});

describe("parseLook: invalid values fall back per field, silently (F10.8, D8a)", () => {
  test("no query gives the default look", () => {
    expect(parseLook("")).toStrictEqual(defaultLook);
    expect(parseLook("?")).toStrictEqual(defaultLook);
    expect(parseLook(new URLSearchParams())).toStrictEqual(defaultLook);
  });

  test("an invalid shade falls back for the shade only", () => {
    expect(parseLook("shade=gold&shape=coffin&finish=chrome")).toStrictEqual({
      shade: "magenta",
      shape: "coffin",
      finish: "chrome",
    });
  });

  test("an invalid shape falls back for the shape only", () => {
    expect(
      parseLook("shade=cherry&shape=stiletto&finish=chrome"),
    ).toStrictEqual({ shade: "cherry", shape: "almond", finish: "chrome" });
  });

  test("an invalid finish falls back for the finish only", () => {
    expect(parseLook("shade=cherry&shape=coffin&finish=matte")).toStrictEqual({
      shade: "cherry",
      shape: "coffin",
      finish: "gloss",
    });
  });

  test("matching is exact and case-sensitive", () => {
    for (const query of [
      "shade=Magenta",
      "shade=CHERRY",
      "shade=%20cherry",
      "shade=cherry%20",
      "shade=teal cat-eye",
      "shade=teal_cat_eye",
      "shape=Almond",
      "finish=Cat-eye",
      "finish=cateye",
    ]) {
      const look = parseLook(query);
      expect(look).toStrictEqual(defaultLook);
    }
  });

  test("empty values and object keys fall back", () => {
    expect(parseLook("shade=&shape=&finish=")).toStrictEqual(defaultLook);
    expect(
      parseLook("shade=constructor&shape=__proto__&finish=toString"),
    ).toStrictEqual(defaultLook);
  });

  test("a repeated param uses its first value", () => {
    expect(parseLook("shade=cherry&shade=teal-cat-eye").shade).toBe("cherry");
    expect(parseLook("shade=nope&shade=teal-cat-eye").shade).toBe("magenta");
    expect(parseLook("finish=french&finish=gloss").finish).toBe("french");
  });

  test("never throws on junk", () => {
    for (const query of ["%", "%%%", "&&&", "=x", "shade", "?shade=%E0%A4%A"]) {
      expect(() => parseLook(query)).not.toThrow();
    }
  });
});

describe("serializeLook (F10.7, D8b)", () => {
  test("always writes all three params in order, with no '?'", () => {
    expect(serializeLook(defaultLook)).toBe(
      "shade=magenta&shape=almond&finish=gloss",
    );
    expect(
      serializeLook({
        shade: "teal-cat-eye",
        shape: "coffin",
        finish: "cat-eye",
      }),
    ).toBe("shade=teal-cat-eye&shape=coffin&finish=cat-eye");
  });

  test.each(allLooks)("is plain ASCII for $shade $shape $finish", (look) => {
    expect(serializeLook(look)).toMatch(
      /^shade=[a-z-]+&shape=[a-z-]+&finish=[a-z-]+$/,
    );
  });
});

describe("the skin tone (F10.8, F10.11, J24)", () => {
  test.each(tones)(
    "$id makes the round trip and leaves the look alone",
    ({ id }) => {
      const query = serializeLook(defaultLook, id);
      expect(query).toBe(`${serializeLook(defaultLook)}&tone=${id}`);
      expect(parseTone(query)).toBe(id);
      expect(parseLook(query)).toStrictEqual(defaultLook);
    },
  );

  test("absent or invalid is Medium, silently", () => {
    expect(defaultTone).toBe("medium");
    for (const query of ["", "?shade=cherry", "tone=", "tone=Deep", "tone=x"]) {
      expect(parseTone(query)).toBe("medium");
    }
  });
});

describe("lookLabels", () => {
  test("gives the display labels (DS §3.2)", () => {
    expect(
      lookLabels({ shade: "teal-cat-eye", shape: "almond", finish: "gloss" }),
    ).toStrictEqual({
      shade: "Teal cat-eye",
      shape: "Almond",
      finish: "Gloss",
    });
  });

  test("the default look reads Magenta · Almond · Gloss (brief §5.4)", () => {
    expect(fill(copy.shadeStudio.summary, lookLabels(defaultLook))).toBe(
      "Magenta · Almond · Gloss",
    );
  });

  test.each(allLooks)(
    "summary for $shade $shape $finish splits into three parts",
    (look) => {
      const labels = lookLabels(look);
      expect(splitMeta(fill(copy.shadeStudio.summary, labels))).toStrictEqual([
        labels.shade,
        labels.shape,
        labels.finish,
      ]);
    },
  );

  test("throws on a value that is not in content", () => {
    expect(() =>
      lookLabels({ ...defaultLook, shade: "gold" } as unknown as Look),
    ).toThrow(new Error('Unknown look value "gold"'));
    expect(() =>
      lookLabels({ ...defaultLook, shape: "round" } as unknown as Look),
    ).toThrow(new Error('Unknown look value "round"'));
    expect(() =>
      lookLabels({ ...defaultLook, finish: "matte" } as unknown as Look),
    ).toThrow(new Error('Unknown look value "matte"'));
  });
});
