import { afterEach, describe, expect, test, vi } from "vitest";

import { copy } from "@/content/copy";
import type { HoursGroup } from "@/content/studio";

import { fill } from "./fill";
import { isOpenNow, nextOpening, visitStatus } from "./hours";

/** The visitor-facing status line, as the Visit section will render it. */
function label(now: Date): string {
  const status = visitStatus(now);
  return fill(copy.visit.status[status.key], status.runtime);
}

describe("test setup", () => {
  test("runs in a far-off zone, so local-time getters would fail (Tech §9)", () => {
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(
      "Pacific/Kiritimati",
    );
    // 09:59 in Dublin (GMT) is 23:59 local here: a getHours() bug cannot pass.
    expect(new Date("2027-01-05T09:59:00Z").getHours()).toBe(23);
  });
});

/**
 * F6.4, brief §5.8 status rules, with a Tuesday for the weekday times.
 * GMT week: Sun 3 to Thu 7 Jan 2027 (Dublin = UTC).
 * IST week: Sun 5 to Thu 9 Jul 2026 (Dublin = UTC+1).
 */
const f64 = [
  {
    name: "Sunday 14:00",
    gmt: "2027-01-03T14:00:00Z",
    ist: "2026-07-05T13:00:00Z",
    text: "Closed · opens Monday 10:00",
  },
  {
    name: "Tuesday 09:59",
    gmt: "2027-01-05T09:59:00Z",
    ist: "2026-07-07T08:59:00Z",
    text: "Closed · opens Tuesday 10:00",
  },
  {
    name: "Tuesday 10:00",
    gmt: "2027-01-05T10:00:00Z",
    ist: "2026-07-07T09:00:00Z",
    text: "Open now · until 18:00",
  },
  {
    name: "Tuesday 17:59",
    gmt: "2027-01-05T17:59:00Z",
    ist: "2026-07-07T16:59:00Z",
    text: "Open now · until 18:00",
  },
  {
    name: "Tuesday 18:00",
    gmt: "2027-01-05T18:00:00Z",
    ist: "2026-07-07T17:00:00Z",
    text: "Closed · opens Wednesday 10:00",
  },
  {
    name: "Thursday 18:30",
    gmt: "2027-01-07T18:30:00Z",
    ist: "2026-07-09T17:30:00Z",
    text: "Open now · until 19:00",
  },
] as const;

describe("F6.4 cases in GMT (winter)", () => {
  test.each(f64)("$name → $text", ({ gmt, text }) => {
    expect(label(new Date(gmt))).toBe(text);
  });
});

describe("F6.4 cases in IST (summer)", () => {
  test.each(f64)("$name → $text", ({ ist, text }) => {
    expect(label(new Date(ist))).toBe(text);
  });
});

describe("isOpenNow", () => {
  test("open is inclusive, close is exclusive", () => {
    expect(isOpenNow(new Date("2027-01-05T10:00:00Z"))).toStrictEqual({
      open: true,
      closeTime: "18:00",
    });
    expect(isOpenNow(new Date("2027-01-05T17:59:59.999Z"))).toStrictEqual({
      open: true,
      closeTime: "18:00",
    });
    expect(isOpenNow(new Date("2027-01-05T18:00:00Z"))).toStrictEqual({
      open: false,
    });
    expect(isOpenNow(new Date("2027-01-05T09:59:59.999Z"))).toStrictEqual({
      open: false,
    });
  });

  test("each day group closes at its own time", () => {
    // Mon, Wed 18:00; Fri 19:00; Sat 18:00 (PRD §2), at 12:00 GMT.
    expect(isOpenNow(new Date("2027-01-04T12:00:00Z"))).toMatchObject({
      closeTime: "18:00",
    });
    expect(isOpenNow(new Date("2027-01-06T12:00:00Z"))).toMatchObject({
      closeTime: "18:00",
    });
    expect(isOpenNow(new Date("2027-01-08T12:00:00Z"))).toMatchObject({
      closeTime: "19:00",
    });
    expect(isOpenNow(new Date("2027-01-09T12:00:00Z"))).toMatchObject({
      closeTime: "18:00",
    });
  });

  test("Friday 18:59 is open, 19:00 is closed", () => {
    expect(isOpenNow(new Date("2027-01-08T18:59:00Z")).open).toBe(true);
    expect(isOpenNow(new Date("2027-01-08T19:00:00Z")).open).toBe(false);
  });

  test("Sunday is closed all day", () => {
    for (const hour of ["00", "10", "12", "17", "23"]) {
      expect(isOpenNow(new Date(`2027-01-03T${hour}:30:00Z`)).open).toBe(false);
    }
  });

  test("throws on an invalid date", () => {
    expect(() => isOpenNow(new Date("not a date"))).toThrow(
      new RangeError("Invalid date"),
    );
    expect(() => nextOpening(new Date(Number.NaN))).toThrow(
      new RangeError("Invalid date"),
    );
    expect(() => visitStatus(new Date("not a date"))).toThrow(
      new RangeError("Invalid date"),
    );
  });
});

describe("nextOpening", () => {
  test("before opening, it is the same day", () => {
    expect(nextOpening(new Date("2027-01-05T07:00:00Z"))).toStrictEqual({
      day: "tuesday",
      openTime: "10:00",
    });
  });

  test("while open, it is the next opening day", () => {
    expect(nextOpening(new Date("2027-01-05T12:00:00Z"))).toStrictEqual({
      day: "wednesday",
      openTime: "10:00",
    });
  });

  test("Saturday 18:00 rolls over Sunday to Monday", () => {
    expect(nextOpening(new Date("2027-01-09T18:00:00Z"))).toStrictEqual({
      day: "monday",
      openTime: "10:00",
    });
    expect(label(new Date("2027-01-09T18:00:00Z"))).toBe(
      "Closed · opens Monday 10:00",
    );
    // Same in IST.
    expect(label(new Date("2026-07-11T17:00:00Z"))).toBe(
      "Closed · opens Monday 10:00",
    );
  });

  test("just after midnight Dublin time names the new day", () => {
    // Wed 00:05 GMT; still Tue 23:05 an hour earlier.
    expect(label(new Date("2027-01-06T00:05:00Z"))).toBe(
      "Closed · opens Wednesday 10:00",
    );
    expect(label(new Date("2027-01-05T23:05:00Z"))).toBe(
      "Closed · opens Wednesday 10:00",
    );
    // Wed 00:05 IST is Tue 23:05 UTC.
    expect(label(new Date("2026-07-07T23:05:00Z"))).toBe(
      "Closed · opens Wednesday 10:00",
    );
  });
});

describe("DST weekend, IST to GMT (Sun 25 Oct 2026)", () => {
  test("Saturday 24 Oct is still IST: opens 09:00Z, closes 17:00Z", () => {
    expect(label(new Date("2026-10-24T08:59:00Z"))).toBe(
      "Closed · opens Saturday 10:00",
    );
    expect(label(new Date("2026-10-24T09:00:00Z"))).toBe(
      "Open now · until 18:00",
    );
    expect(label(new Date("2026-10-24T16:59:00Z"))).toBe(
      "Open now · until 18:00",
    );
    expect(label(new Date("2026-10-24T17:00:00Z"))).toBe(
      "Closed · opens Monday 10:00",
    );
  });

  test("the changeover Sunday is closed all day and opens Monday 10:00", () => {
    for (const utc of [
      "2026-10-24T23:30:00Z",
      "2026-10-25T00:30:00Z",
      "2026-10-25T01:30:00Z",
      "2026-10-25T10:00:00Z",
      "2026-10-25T23:59:00Z",
    ]) {
      expect(label(new Date(utc))).toBe("Closed · opens Monday 10:00");
    }
  });

  test("Monday 26 Oct is GMT: opens 10:00Z, closes 18:00Z", () => {
    expect(label(new Date("2026-10-26T09:59:00Z"))).toBe(
      "Closed · opens Monday 10:00",
    );
    expect(label(new Date("2026-10-26T10:00:00Z"))).toBe(
      "Open now · until 18:00",
    );
    expect(label(new Date("2026-10-26T17:59:00Z"))).toBe(
      "Open now · until 18:00",
    );
    expect(label(new Date("2026-10-26T18:00:00Z"))).toBe(
      "Closed · opens Tuesday 10:00",
    );
  });
});

describe("DST weekend, GMT to IST (Sun 28 Mar 2027)", () => {
  test("Saturday 27 Mar is still GMT: opens 10:00Z, closes 18:00Z", () => {
    expect(label(new Date("2027-03-27T09:59:00Z"))).toBe(
      "Closed · opens Saturday 10:00",
    );
    expect(label(new Date("2027-03-27T10:00:00Z"))).toBe(
      "Open now · until 18:00",
    );
    expect(label(new Date("2027-03-27T17:59:00Z"))).toBe(
      "Open now · until 18:00",
    );
    expect(label(new Date("2027-03-27T18:00:00Z"))).toBe(
      "Closed · opens Monday 10:00",
    );
  });

  test("the changeover Sunday is closed all day and opens Monday 10:00", () => {
    for (const utc of [
      "2027-03-28T00:30:00Z",
      "2027-03-28T01:30:00Z",
      "2027-03-28T10:00:00Z",
      "2027-03-28T22:59:00Z",
    ]) {
      expect(label(new Date(utc))).toBe("Closed · opens Monday 10:00");
    }
  });

  test("Monday 29 Mar is IST: 08:59Z closed, 09:00Z open, 17:00Z closed", () => {
    expect(label(new Date("2027-03-29T08:59:00Z"))).toBe(
      "Closed · opens Monday 10:00",
    );
    expect(label(new Date("2027-03-29T09:00:00Z"))).toBe(
      "Open now · until 18:00",
    );
    expect(label(new Date("2027-03-29T16:59:00Z"))).toBe(
      "Open now · until 18:00",
    );
    expect(label(new Date("2027-03-29T17:00:00Z"))).toBe(
      "Closed · opens Tuesday 10:00",
    );
  });
});

describe("visitStatus", () => {
  test("open returns the open key and the closing time", () => {
    expect(visitStatus(new Date("2027-01-07T18:30:00Z"))).toStrictEqual({
      key: "open",
      runtime: { closeTime: "19:00" },
    });
  });

  test("closed returns the weekday name from copy, never 'today' or 'tomorrow'", () => {
    expect(visitStatus(new Date("2027-01-05T09:59:00Z"))).toStrictEqual({
      key: "closed",
      runtime: { day: "Tuesday", openTime: "10:00" },
    });
    expect(visitStatus(new Date("2027-01-05T18:00:00Z"))).toStrictEqual({
      key: "closed",
      runtime: { day: "Wednesday", openTime: "10:00" },
    });
  });

  test.each([
    ["GMT", "2027-01-03T00:00:00Z"],
    ["IST", "2026-07-04T23:00:00Z"],
  ])(
    "every minute of a %s week gives a status line, open 50 hours in total",
    (_zone, start) => {
      const line =
        /^(Open now · until 1[89]:00|Closed · opens (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday) 10:00)$/;
      const from = new Date(start).getTime();
      let openMinutes = 0;
      for (let minute = 0; minute < 7 * 24 * 60; minute += 1) {
        const now = new Date(from + minute * 60_000);
        const text = label(now);
        if (!line.test(text)) expect(text).toMatch(line);
        if (isOpenNow(now).open) openMinutes += 1;
      }
      // PRD §2: 3 × 8 h + 2 × 9 h + 8 h = 50 h.
      expect(openMinutes).toBe(50 * 60);
    },
  );
});

/**
 * Content guards: each defensive throw, reached by mocking `content/` so the
 * module under test is loaded fresh against broken data. The real content
 * never reaches them (the tests above).
 */
describe("content guards (content mocked)", () => {
  afterEach(() => {
    vi.doUnmock("@/content/studio");
    vi.doUnmock("@/content/copy");
    vi.resetModules();
  });

  /** Loads `./hours` against `studio.hours` rewritten by `edit`. */
  async function hoursWith(
    edit: (hours: readonly HoursGroup[]) => readonly HoursGroup[],
  ): Promise<typeof import("./hours")> {
    vi.resetModules();
    vi.doMock("@/content/studio", async (importOriginal) => {
      const actual = await importOriginal<typeof import("@/content/studio")>();
      return {
        ...actual,
        studio: { ...actual.studio, hours: edit(actual.studio.hours) },
      };
    });
    return import("./hours");
  }

  test("hoursFor throws when a weekday has no studio.hours entry", async () => {
    const hours = await hoursWith((groups) =>
      groups.filter((group) => group.id !== "sun"),
    );
    // Sunday 3 Jan 2027, 14:00 Dublin.
    const sunday = new Date("2027-01-03T14:00:00Z");
    expect(() => hours.isOpenNow(sunday)).toThrow(
      new Error("studio.hours has no entry for sunday"),
    );
    // Other days still work.
    expect(hours.isOpenNow(new Date("2027-01-05T12:00:00Z")).open).toBe(true);
  });

  test("nextOpening throws when every day is closed", async () => {
    const hours = await hoursWith((groups) =>
      groups.map((group): HoursGroup => ({
        id: group.id,
        days: group.days,
        closed: true,
      })),
    );
    const tuesday = new Date("2027-01-05T12:00:00Z");
    expect(hours.isOpenNow(tuesday)).toStrictEqual({ open: false });
    expect(() => hours.nextOpening(tuesday)).toThrow(
      new Error("studio.hours has no opening day"),
    );
    expect(() => hours.visitStatus(tuesday)).toThrow(
      new Error("studio.hours has no opening day"),
    );
  });

  test("toMinutes throws on a time that is not 24-hour HH:MM", async () => {
    const hours = await hoursWith((groups) =>
      // "9:00" is a valid `ClockTime` to the type checker, so only toMinutes catches it.
      groups.map((group): HoursGroup =>
        group.id === "monWed" && !group.closed
          ? { ...group, open: "9:00" }
          : group,
      ),
    );
    expect(() => hours.isOpenNow(new Date("2027-01-05T12:00:00Z"))).toThrow(
      new SyntaxError('Not a 24-hour time: "9:00"'),
    );
  });

  test("visitStatus throws when copy has no name for the next opening day", async () => {
    vi.resetModules();
    vi.doMock("@/content/copy", async (importOriginal) => {
      const actual = await importOriginal<typeof import("@/content/copy")>();
      const dayNames = Object.fromEntries(
        Object.entries(actual.copy.visit.status.dayNames).filter(
          ([day]) => day !== "wednesday",
        ),
      );
      return {
        ...actual,
        copy: {
          ...actual.copy,
          visit: {
            ...actual.copy.visit,
            status: { ...actual.copy.visit.status, dayNames },
          },
        },
      };
    });
    const hours = await import("./hours");
    // Tuesday 18:00: closed, next opening is Wednesday 10:00.
    const tuesdayClose = new Date("2027-01-05T18:00:00Z");
    expect(hours.nextOpening(tuesdayClose)).toStrictEqual({
      day: "wednesday",
      openTime: "10:00",
    });
    expect(() => hours.visitStatus(tuesdayClose)).toThrow(
      new Error("copy.visit.status.dayNames has no name for wednesday"),
    );
  });
});
