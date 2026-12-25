import { readFileSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { copy } from "@/content/copy";
import { studio } from "@/content/studio";

import { fill } from "./fill";
import { isOpenNow, statusWeek, visitStatus } from "./hours";
import {
  clockIn,
  nextOpenDay,
  openToday,
  statusAt,
  type StatusDay,
} from "./open-hours";

/**
 * The data-free core of Open now, tested with made-up hours, plus the exact
 * path of the `VisitStatus` island against `visitStatus` (F6.1, F6.2). The
 * F6.4 cases on the real hours are in `lib/hours.test.ts`, which runs this
 * same code.
 */

test("the module imports nothing, so content/ stays out of client JS (Tech §2)", () => {
  const source = readFileSync(
    new URL("./open-hours.ts", import.meta.url),
    "utf8",
  );
  expect(source).not.toMatch(/^\s*(import|export .* from)\b/m);
  expect(source).not.toMatch(/\b(import|require)\s*\(/);
});

describe("clockIn", () => {
  test("reads the zone it is given, whatever zone the code runs in", () => {
    const now = new Date("2026-07-07T23:05:00Z");
    expect(clockIn("Europe/Dublin")(now)).toStrictEqual({
      day: 3,
      time: "00:05",
    });
    expect(clockIn("UTC")(now)).toStrictEqual({ day: 2, time: "23:05" });
  });

  test("every weekday has its Date#getUTCDay index", () => {
    const read = clockIn("UTC");
    for (let date = 3; date < 10; date += 1) {
      const now = new Date(Date.UTC(2027, 0, date, 9, 7));
      expect(read(now)).toStrictEqual({ day: now.getUTCDay(), time: "09:07" });
    }
  });
});

const day = (name: string, open: string, close: string): StatusDay<string> => ({
  open,
  close,
  whileOpen: `${name} open`,
  untilOpen: `${name} closed`,
});

/** Open on Monday and Thursday only. */
const week = [
  null,
  day("mon", "09:30", "12:00"),
  null,
  null,
  day("thu", "10:00", "20:00"),
  null,
  null,
];
const dayAt = (index: number) => week[index];

describe("openToday, nextOpenDay and statusAt", () => {
  test.each([
    { at: { day: 1, time: "09:29" }, open: null, next: 1, line: "mon closed" },
    { at: { day: 1, time: "09:30" }, open: 1, next: 4, line: "mon open" },
    { at: { day: 1, time: "11:59" }, open: 1, next: 4, line: "mon open" },
    { at: { day: 1, time: "12:00" }, open: null, next: 4, line: "thu closed" },
    { at: { day: 2, time: "10:00" }, open: null, next: 4, line: "thu closed" },
    { at: { day: 4, time: "20:00" }, open: null, next: 1, line: "mon closed" },
    { at: { day: 6, time: "00:00" }, open: null, next: 1, line: "mon closed" },
  ])("day $at.day at $at.time: $line", ({ at, open, next, line }) => {
    expect(openToday(at, dayAt)).toBe(open === null ? null : week[open]);
    expect(nextOpenDay(at, dayAt)).toBe(week[next]);
    expect(statusAt(at, dayAt)).toBe(line);
  });

  test("with a single opening day, after closing it is that day next week", () => {
    const only = (index: number) => (index === 1 ? week[1] : null);
    expect(statusAt({ day: 1, time: "12:00" }, only)).toBe("mon closed");
  });

  test("null when no day ever opens", () => {
    expect(nextOpenDay({ day: 1, time: "12:00" }, () => null)).toBeNull();
    expect(statusAt({ day: 1, time: "12:00" }, () => null)).toBeNull();
  });

  test("the same line object comes back until the status changes, so React has nothing to do", () => {
    const line = { text: "open" };
    const always = () => ({
      open: "00:00",
      close: "23:59",
      whileOpen: line,
      untilOpen: { text: "closed" },
    });
    expect(statusAt({ day: 2, time: "10:00" }, always)).toBe(line);
    expect(statusAt({ day: 2, time: "10:01" }, always)).toBe(line);
  });
});

describe("the week the VisitStatus island gets (F6.1, F6.2)", () => {
  /** What `Visit` does at build time: every line filled, then sent as data. */
  const props = JSON.parse(
    JSON.stringify(
      statusWeek().map(
        (entry) =>
          entry && {
            ...entry,
            whileOpen: fill(
              copy.visit.status[entry.whileOpen.key],
              entry.whileOpen.runtime,
            ),
            untilOpen: fill(
              copy.visit.status[entry.untilOpen.key],
              entry.untilOpen.runtime,
            ),
          },
      ),
    ),
  ) as (StatusDay<string> | null)[];

  test("seven days, Sunday first and closed", () => {
    expect(props).toHaveLength(7);
    expect(props.map((entry) => entry === null)).toStrictEqual([
      true,
      ...Array<boolean>(6).fill(false),
    ]);
  });

  test("minute by minute over a week in GMT and one in IST, the island shows what visitStatus says", () => {
    const read = clockIn(studio.timeZone);
    for (const start of ["2027-01-03T00:00:00Z", "2026-07-04T23:00:00Z"]) {
      const from = new Date(start).getTime();
      let open = 0;
      for (let minute = 0; minute < 7 * 24 * 60; minute += 1) {
        const now = new Date(from + minute * 60_000);
        const status = visitStatus(now);
        const shown = statusAt(read(now), (index) => props[index]);
        const want = fill(copy.visit.status[status.key], status.runtime);
        if (shown !== want) expect(shown, now.toISOString()).toBe(want);
        if (isOpenNow(now).open) open += 1;
      }
      expect(open).toBe(50 * 60);
    }
  });
});
