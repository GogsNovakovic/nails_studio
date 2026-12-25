/**
 * Open now (F6.1 to F6.4, brief §5.8 status rules), in Europe/Dublin.
 *
 * Pure: `now` is passed in. The logic is `lib/open-hours.ts`, which has no
 * content in it and also runs in the `VisitStatus` island; this file gives it
 * the hours and time zone of `content/studio.ts` and the day names of
 * `content/copy.ts`. Never import it from client code: it pulls in all of
 * `content/copy.ts`. Bank holidays are out of scope (D8g).
 */

import { copy } from "@/content/copy";
import { studio, type ClockTime, type Weekday } from "@/content/studio";

import {
  WEEKDAYS,
  clockIn,
  nextOpenDay,
  openToday,
  statusAt,
  type Clock,
  type StatusDay,
} from "./open-hours";

export type OpenStatus =
  | { readonly open: true; readonly closeTime: ClockTime }
  | { readonly open: false };

export type NextOpening = {
  readonly day: Weekday;
  readonly openTime: ClockTime;
};

/** Key into `copy.visit.status` and the runtime map for `fill` (brief §5.8). */
export type VisitStatus =
  | { readonly key: "open"; readonly runtime: { readonly closeTime: string } }
  | {
      readonly key: "closed";
      readonly runtime: { readonly day: string; readonly openTime: string };
    };

type DayHours = {
  readonly weekday: Weekday;
  readonly open: ClockTime;
  readonly close: ClockTime;
};

const readDublinClock = clockIn(studio.timeZone);

/** The Dublin weekday and time at `now`. */
function dublinClock(now: Date): Clock {
  if (Number.isNaN(now.getTime())) {
    throw new RangeError("Invalid date");
  }
  return readDublinClock(now);
}

const CLOCK = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Throws on anything but a 24-hour "HH:MM", which the comparisons rely on. */
function checked(time: ClockTime): ClockTime {
  if (!CLOCK.test(time)) {
    throw new SyntaxError(`Not a 24-hour time: ${JSON.stringify(time)}`);
  }
  return time;
}

/** Opening and closing time for a day, or `null` when closed all day. */
function hoursAt(day: number): DayHours | null {
  const weekday = WEEKDAYS[day];
  const group = studio.hours.find((candidate) =>
    (candidate.days as readonly Weekday[]).includes(weekday),
  );
  if (group === undefined) {
    throw new Error(`studio.hours has no entry for ${weekday}`);
  }
  return group.closed
    ? null
    : { weekday, open: checked(group.open), close: checked(group.close) };
}

/** F6.1: open, with that day's closing time, or closed. */
export function isOpenNow(now: Date): OpenStatus {
  const today = openToday(dublinClock(now), hoursAt);
  return today === null
    ? { open: false }
    : { open: true, closeTime: today.close };
}

/**
 * F6.2: the first opening after `now`. An opening later the same day still
 * names that day (brief §5.8: "Closed · opens Tuesday 10:00" at 09:59).
 */
export function nextOpening(now: Date): NextOpening {
  const next = nextOpenDay(dublinClock(now), hoursAt);
  if (next === null) {
    throw new Error("studio.hours has no opening day");
  }
  return { day: next.weekday, openTime: next.open };
}

/** A day's hours with its two status lines, or `null` when closed all day. */
function statusDayAt(day: number): StatusDay<VisitStatus> | null {
  const hours = hoursAt(day);
  if (hours === null) return null;
  const { weekday, open, close } = hours;
  const dayNames: Readonly<Partial<Record<Weekday, string>>> =
    copy.visit.status.dayNames;
  const dayName = dayNames[weekday];
  if (dayName === undefined) {
    throw new Error(`copy.visit.status.dayNames has no name for ${weekday}`);
  }
  return {
    open,
    close,
    whileOpen: { key: "open", runtime: { closeTime: close } },
    untilOpen: { key: "closed", runtime: { day: dayName, openTime: open } },
  };
}

/**
 * The whole week, Sunday first, for the `VisitStatus` island: the Visit
 * section renders each day's two lines at build time and the island picks one
 * with `statusAt`, the same function as `visitStatus` below.
 */
export function statusWeek(): (StatusDay<VisitStatus> | null)[] {
  return WEEKDAYS.map((_, day) => statusDayAt(day));
}

/**
 * The status line for Visit: pass it to
 * `fill(copy.visit.status[status.key], status.runtime)`.
 */
export function visitStatus(now: Date): VisitStatus {
  const status = statusAt(dublinClock(now), statusDayAt);
  if (status === null) {
    throw new Error("studio.hours has no opening day");
  }
  return status;
}
