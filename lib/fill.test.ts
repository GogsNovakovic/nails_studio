import { describe, expect, test } from "vitest";

import { copy } from "@/content/copy";
import { faqs } from "@/content/faq";
import { offerCopy } from "@/content/offers";
import {
  priceCategories,
  type CategoryId,
  type PriceItem,
} from "@/content/prices";

import {
  fill,
  fillParts,
  fromItem,
  longestItem,
  shortestItem,
  splitMeta,
  standaloneItems,
  withDerivedIds,
} from "./fill";
import { visitStatus } from "./hours";

function itemsOf(categoryId: CategoryId): readonly PriceItem[] {
  return priceCategories.find((category) => category.id === categoryId)!.items;
}

/** A synthetic item for selector edge cases. */
function item(
  id: string,
  price: PriceItem["price"],
  time: PriceItem["time"],
): PriceItem {
  return { id: `nails.${id}`, name: id, price, time };
}

describe("fill: content tokens (brief §2 item 3)", () => {
  test("{price:id} uses the shared formatter", () => {
    expect(fill("{price:nails.removal}")).toBe("€15");
    expect(fill("{price:nails.nail-art}")).toBe("€1–5 per finger");
  });

  test("{time:id} is the stored minutes, verbatim", () => {
    expect(fill("{time:nails.removal}")).toBe("20 min");
    expect(fill("{time:nails.addon-french-tips}")).toBe("+10 min");
  });

  test("{offer:id} is the percentage", () => {
    expect(fill("{offer:nails-feet}% and {offer:all-three}%")).toBe(
      "10% and 15%",
    );
  });

  test("{phone} is the display number", () => {
    expect(fill("Ring {phone}.")).toBe("Ring 089 011 0418.");
  });

  test("{phone} ignores a runtime value of the same name", () => {
    expect(fill("{phone}", { phone: "000" })).toBe("089 011 0418");
  });

  test("text without tokens is returned as it is", () => {
    expect(fill("")).toBe("");
    expect(fill("Booking is by phone only.")).toBe("Booking is by phone only.");
  });

  test("brief §2 examples", () => {
    expect(fill("{offer:all-three}")).toBe("15");
    expect(fill("{price:nails.removal}")).toBe("€15");
    expect(fill("{time:nails.removal}")).toBe("20 min");
  });

  test("a FAQ answer fills completely", () => {
    const answer = faqs.find((faq) => faq.id === "remove-gel")!.answer;
    expect(fill(answer)).toMatch(
      /Gel \/ Acrylic Removal is €15 and takes 20 min\.$/,
    );
  });
});

describe("fill: runtime tokens", () => {
  test("strings and numbers from the map", () => {
    expect(fill(copy.lightbox.counter, { n: 3, total: 8 })).toBe("3 of 8");
    expect(fill(copy.footer.copyright, { year: 2026 })).toBe("© 2026 Tokuzen");
    expect(fill(offerCopy.numeral, { value: 10 })).toBe("10%");
  });

  test("names may contain dots", () => {
    expect(fill("{cs.lh.performance}/100", { "cs.lh.performance": 98 })).toBe(
      "98/100",
    );
  });

  test("single pass: a filled value is never filled again", () => {
    expect(fill("{day}", { day: "{phone}" })).toBe("{phone}");
    expect(fill("{a}{b}", { a: "{", b: "}" })).toBe("{}");
  });

  test("extra runtime keys are ignored", () => {
    expect(fill("Hi", { day: "Monday" })).toBe("Hi");
  });
});

describe("fill: throw paths", () => {
  test.each([
    "{cost:nails.removal}",
    "{phone:mobile}",
    "{Price:nails.removal}",
    "{:nails.removal}",
  ])("unknown kind %s", (text) => {
    expect(() => fill(text)).toThrow(/Unknown token kind/);
  });

  test.each([
    "{price:nails.nope}",
    "{time:feet.nope}",
    "{price:}",
    "{price:Nails.removal}",
    "{offer:feet-lashes}",
    "{offer:}",
  ])("unknown content id %s", (text) => {
    expect(() => fill(text)).toThrow(/Unknown content id/);
  });

  test.each([
    ["{day}", {}],
    ["{day}", undefined],
    ["{closeTime}", { day: "Monday" }],
    ["{cs.lcp}", { "cs.lh": 1 }],
    ["{constructor}", {}],
    ["{toString}", {}],
    ["{}", {}],
  ] as const)("missing runtime key %s", (text, runtime) => {
    expect(() => fill(text, runtime)).toThrow(/Missing runtime value/);
  });

  test.each(["{price:fromItem}", "{time:shortestItem}", "{time:longestItem}"])(
    "role id left unreplaced %s",
    (text) => {
      expect(() => fill(text)).toThrow(/Role id left/);
    },
  );

  test("services.meta without withDerivedIds throws", () => {
    expect(() => fill(copy.services.meta)).toThrow(/Role id left/);
  });

  test("fillParts throws the same way", () => {
    expect(() => fillParts("{day}", {}, { keep: ["phone"] })).toThrow(
      /Missing runtime value/,
    );
  });
});

describe("fillParts (D4)", () => {
  test("faq.more keeps {phone} as its own segment for the tel: link", () => {
    expect(fillParts(copy.faq.more, {}, { keep: ["phone"] })).toStrictEqual([
      { kind: "text", text: "Something else? Ring " },
      { kind: "token", token: "phone", text: "089 011 0418" },
      { kind: "text", text: "." },
    ]);
  });

  test("without keep, everything is one text segment", () => {
    expect(fillParts(copy.faq.more)).toStrictEqual([
      { kind: "text", text: "Something else? Ring 089 011 0418." },
    ]);
  });

  test("other tokens are merged into the text around a kept one", () => {
    expect(
      fillParts(
        "{day}: ring {phone} from {openTime}",
        {
          day: "Monday",
          openTime: "10:00",
        },
        { keep: ["phone"] },
      ),
    ).toStrictEqual([
      { kind: "text", text: "Monday: ring " },
      { kind: "token", token: "phone", text: "089 011 0418" },
      { kind: "text", text: " from 10:00" },
    ]);
  });

  test("empty text is dropped", () => {
    expect(fillParts("{phone}", {}, { keep: ["phone"] })).toStrictEqual([
      { kind: "token", token: "phone", text: "089 011 0418" },
    ]);
    expect(fillParts("")).toStrictEqual([]);
  });

  test("fill is the join of fillParts, for every FAQ answer and offer line", () => {
    const texts = [
      copy.faq.more,
      ...faqs.map((faq) => faq.answer),
      ...Object.values(offerCopy.hint),
      ...Object.values(offerCopy.result),
    ];
    for (const text of texts) {
      for (const keep of [[], ["phone"]] as const) {
        const joined = fillParts(text, {}, { keep })
          .map((part) => part.text)
          .join("");
        expect(joined).toBe(fill(text));
      }
    }
  });
});

describe("selectors (brief §5.8 services.meta, D8d, D8e)", () => {
  test("standaloneItems drops add-ons (a time with '+')", () => {
    const ids = standaloneItems(itemsOf("nails")).map((entry) => entry.id);
    expect(ids).not.toContain("nails.nail-art");
    expect(ids).not.toContain("nails.addon-french-tips");
    expect(ids).toHaveLength(15);
    expect(
      standaloneItems(itemsOf("feet")).map((entry) => entry.id),
    ).not.toContain("feet.addon-french-tips");
    expect(standaloneItems(itemsOf("lashes"))).toHaveLength(5);
    expect(standaloneItems(itemsOf("waxing"))).toHaveLength(8);
  });

  test.each([
    [
      "nails",
      "nails.removal",
      "nails.file-polish",
      "nails.acrylic-full-set-shellac",
    ],
    [
      "feet",
      "feet.file-polish",
      "feet.file-polish",
      "feet.deluxe-spa-pedicure-shellac",
    ],
    ["lashes", "lashes.classic", "lashes.classic", "lashes.mega-20d"],
    ["waxing", "waxing.eyebrow-wax", "waxing.lip-wax", "waxing.full-leg-wax"],
  ] as const)(
    "%s: from %s, shortest %s, longest %s",
    (categoryId, from, shortest, longest) => {
      const items = itemsOf(categoryId);
      expect(fromItem(items)).toBe(from);
      expect(shortestItem(items)).toBe(shortest);
      expect(longestItem(items)).toBe(longest);
    },
  );

  test("the Waxing price tie goes to the first in menu order", () => {
    // Eyebrow Wax, Lip Wax, Chin Wax and Eyebrow Tint are all €10.
    expect(fromItem(itemsOf("waxing"))).toBe("waxing.eyebrow-wax");
  });

  test("time ties go to the first in menu order", () => {
    const items = [
      item("a", 30, "45 min"),
      item("b", 20, "10 min"),
      item("c", 20, "10 min"),
      item("d", 40, "45 min"),
    ];
    expect(fromItem(items)).toBe("nails.b");
    expect(shortestItem(items)).toBe("nails.b");
    expect(longestItem(items)).toBe("nails.a");
  });

  test("add-ons never win, even when cheapest or shortest", () => {
    const items = [
      item("addon", 1, "+5 min"),
      item("long-addon", 1, "+500 min"),
      item("main", 30, "45 min"),
    ];
    expect(fromItem(items)).toBe("nails.main");
    expect(shortestItem(items)).toBe("nails.main");
    expect(longestItem(items)).toBe("nails.main");
  });

  test("fromItem throws on a standalone range price (D8d)", () => {
    const items = [
      item("main", 30, "45 min"),
      item("range", { min: 1, max: 5, unit: "per finger" }, "30 min"),
    ];
    expect(() => fromItem(items)).toThrow(/range price/);
    // The time selectors do not look at prices.
    expect(shortestItem(items)).toBe("nails.range");
  });

  test("a range price on an add-on is fine (Nail Art)", () => {
    expect(() => fromItem(itemsOf("nails"))).not.toThrow();
  });

  test("throws when there is no standalone item", () => {
    const items = [item("addon", 5, "+10 min")];
    expect(() => fromItem(items)).toThrow(/No standalone item/);
    expect(() => shortestItem(items)).toThrow(/No standalone item/);
    expect(() => longestItem([])).toThrow(/No standalone item/);
  });
});

describe("withDerivedIds", () => {
  test("replaces the three roles with real ids", () => {
    expect(withDerivedIds(copy.services.meta, "nails")).toBe(
      "From {price:nails.removal} · {time:nails.file-polish} to {time:nails.acrylic-full-set-shellac}",
    );
  });

  test("leaves every other token alone", () => {
    const text =
      "{phone} {day} {offer:all-three} {price:feet.spa-pedicure} {offer:fromItem}";
    expect(withDerivedIds(text, "feet")).toBe(text);
  });

  test("only runs the selectors the text uses", () => {
    // A {time:…} role never ranks prices, so it cannot hit the range check.
    expect(withDerivedIds("{time:longestItem}", "nails")).toBe(
      "{time:nails.acrylic-full-set-shellac}",
    );
  });

  test("throws on an unknown category", () => {
    expect(() =>
      withDerivedIds(copy.services.meta, "hair" as CategoryId),
    ).toThrow(/Unknown category/);
  });
});

describe("services.meta per category equals brief §5.8 'Today'", () => {
  test.each([
    ["nails", "From €15 · 20 min to 90 min"],
    ["feet", "From €15 · 20 min to 75 min"],
    ["lashes", "From €50 · 90 min to 150 min"],
    ["waxing", "From €10 · 10 min to 45 min"],
  ] as const)("%s → %s", (categoryId, today) => {
    expect(fill(withDerivedIds(copy.services.meta, categoryId))).toBe(today);
  });
});

describe("splitMeta (brief §2 item 5)", () => {
  test.each([
    ["nails", ["From €15", "20 min to 90 min"]],
    ["feet", ["From €15", "20 min to 75 min"]],
    ["lashes", ["From €50", "90 min to 150 min"]],
    ["waxing", ["From €10", "10 min to 45 min"]],
  ] as const)(
    "services.meta for %s splits into price and time range %j",
    (categoryId, segments) => {
      expect(
        splitMeta(fill(withDerivedIds(copy.services.meta, categoryId))),
      ).toStrictEqual(segments);
    },
  );

  test("visit.status.open and visit.status.closed split in two", () => {
    const open = visitStatus(new Date("2027-01-07T18:30:00Z"));
    expect(
      splitMeta(fill(copy.visit.status[open.key], open.runtime)),
    ).toStrictEqual(["Open now", "until 19:00"]);
    const closed = visitStatus(new Date("2027-01-03T14:00:00Z"));
    expect(
      splitMeta(fill(copy.visit.status[closed.key], closed.runtime)),
    ).toStrictEqual(["Closed", "opens Monday 10:00"]);
  });

  test("shadeStudio.summary splits in three", () => {
    expect(
      splitMeta(
        fill(copy.shadeStudio.summary, {
          shade: "Teal cat-eye",
          shape: "Almond",
          finish: "Gloss",
        }),
      ),
    ).toStrictEqual(["Teal cat-eye", "Almond", "Gloss"]);
  });

  test("a line without a separator is one segment", () => {
    expect(splitMeta("Closed")).toStrictEqual(["Closed"]);
  });

  test("only ' · ' with spaces separates", () => {
    expect(splitMeta("a·b · c")).toStrictEqual(["a·b", "c"]);
  });

  test.each(["", " · Closed", "Closed · ", "a ·  · b", " "])(
    "throws on an empty segment in %j",
    (line) => {
      expect(() => splitMeta(line)).toThrow(/Empty segment/);
    },
  );
});
