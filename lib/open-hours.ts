/**
 * The opening-hours logic behind Open now (F6.1, F6.2), without any content:
 * the hours and the time zone are passed in and this file imports nothing, so
 * the `VisitStatus` island can use it without pulling `content/` into client
 * JS. `lib/hours.ts` runs the same functions on `content/studio.ts`, and its
 * tests (F6.4) cover both.
 *
 * Times are 24-hour "HH:MM" strings with both zeros, so they compare in clock
 * order as plain text (`lib/hours.ts` checks the format).
 */

/** Weekdays in `Date#getDay` order; a day index counts from Sunday = 0. */
export const WEEKDAYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

/** A moment on the studio's clock. */
export type Clock = { readonly day: number; readonly time: string };

export type OpenDay = { readonly open: string; readonly close: string };

/** The hours of a day by its index, or `null` when closed all day. */
export type DayLookup<Day> = (day: number) => Day | null;

/** Reads the weekday and time in `timeZone`, wherever the code runs. */
export function clockIn(timeZone: string): (now: Date) => Clock {
  const format = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hourCycle: "h23",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
  return (now) => {
    const parts: Partial<Record<Intl.DateTimeFormatPartTypes, string>> = {};
    for (const { type, value } of format.formatToParts(now)) {
      parts[type] = value;
    }
    const weekday = parts.weekday?.toLowerCase();
    return {
      day: WEEKDAYS.findIndex((name) => name === weekday),
      time: `${parts.hour}:${parts.minute}`,
    };
  };
}

/** Today's hours while open: from `open` up to, but not including, `close`. */
export function openToday<Day extends OpenDay>(
  { day, time }: Clock,
  dayAt: DayLookup<Day>,
): Day | null {
  const today = dayAt(day);
  return today && today.open <= time && time < today.close ? today : null;
}

/** The first day that opens after the clock: today, if it has not opened yet. */
export function nextOpenDay<Day extends OpenDay>(
  { day, time }: Clock,
  dayAt: DayLookup<Day>,
): Day | null {
  for (let offset = 0; offset <= 7; offset += 1) {
    const next = dayAt((day + offset) % 7);
    if (next && (offset > 0 || time < next.open)) return next;
  }
  return null;
}

/** A day with what to show while it is open, and what to show until it opens. */
export type StatusDay<Line> = OpenDay & {
  readonly whileOpen: Line;
  readonly untilOpen: Line;
};

/** The status at the clock's moment; `null` only if no day ever opens. */
export function statusAt<Line>(
  clock: Clock,
  dayAt: DayLookup<StatusDay<Line>>,
): Line | null {
  const today = openToday(clock, dayAt);
  return today
    ? today.whileOpen
    : (nextOpenDay(clock, dayAt)?.untilOpen ?? null);
}
