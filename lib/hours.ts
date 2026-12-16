/**
 * Open now (F6.1 to F6.4, brief §5.8 status rules), in Europe/Dublin.
 *
 * Pure: `now` is passed in, and the Dublin weekday and time come from
 * `Intl.DateTimeFormat` with `studio.timeZone`, never from local-time getters,
 * so GMT and IST both work wherever the code runs. Open from the opening time
 * up to, but not including, the closing time. Bank holidays are out of scope
 * (D8g).
 */

import { copy } from "@/content/copy";
import { studio, type ClockTime, type Weekday } from "@/content/studio";

/** Weekdays in `Date#getDay` order, as `studio.hours` names them. */
const WEEKDAYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const satisfies readonly Weekday[];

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

type DayHours = { readonly open: ClockTime; readonly close: ClockTime } | null;

const dublin = new Intl.DateTimeFormat("en-GB", {
  timeZone: studio.timeZone,
  hourCycle: "h23",
  weekday: "long",
  hour: "2-digit",
  minute: "2-digit",
});

/** Weekday index (0 = Sunday) and minutes since midnight in Dublin at `now`. */
function dublinClock(now: Date): { day: number; minutes: number } {
  if (Number.isNaN(now.getTime())) {
    throw new RangeError("Invalid date");
  }
  let weekday = "";
  let hour = Number.NaN;
  let minute = Number.NaN;
  for (const part of dublin.formatToParts(now)) {
    if (part.type === "weekday") weekday = part.value.toLowerCase();
    else if (part.type === "hour") hour = Number(part.value);
    else if (part.type === "minute") minute = Number(part.value);
  }
  const day = (WEEKDAYS as readonly string[]).indexOf(weekday);
  if (day === -1 || Number.isNaN(hour) || Number.isNaN(minute)) {
    throw new Error(`Could not read the Dublin time from ${now.toISOString()}`);
  }
  return { day, minutes: hour * 60 + minute };
}

const CLOCK = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** "10:00" → 600. Throws on anything but a 24-hour "HH:MM". */
function toMinutes(time: ClockTime): number {
  const match = CLOCK.exec(time);
  if (match === null) {
    throw new SyntaxError(`Not a 24-hour time: ${JSON.stringify(time)}`);
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

/** Opening and closing time for a weekday, or `null` when closed all day. */
function hoursFor(day: Weekday): DayHours {
  const group = studio.hours.find((candidate) =>
    (candidate.days as readonly Weekday[]).includes(day),
  );
  if (group === undefined) {
    throw new Error(`studio.hours has no entry for ${day}`);
  }
  return group.closed ? null : { open: group.open, close: group.close };
}

/** F6.1: open, with that day's closing time, or closed. */
export function isOpenNow(now: Date): OpenStatus {
  const { day, minutes } = dublinClock(now);
  const hours = hoursFor(WEEKDAYS[day]);
  if (
    hours !== null &&
    minutes >= toMinutes(hours.open) &&
    minutes < toMinutes(hours.close)
  ) {
    return { open: true, closeTime: hours.close };
  }
  return { open: false };
}

/**
 * F6.2: the first opening after `now`. An opening later the same day still
 * names that day (brief §5.8: "Closed · opens Tuesday 10:00" at 09:59).
 */
export function nextOpening(now: Date): NextOpening {
  const { day, minutes } = dublinClock(now);
  for (let offset = 0; offset <= 7; offset += 1) {
    const weekday = WEEKDAYS[(day + offset) % 7];
    const hours = hoursFor(weekday);
    if (hours === null) continue;
    if (offset > 0 || minutes < toMinutes(hours.open)) {
      return { day: weekday, openTime: hours.open };
    }
  }
  throw new Error("studio.hours has no opening day");
}

/**
 * The status line for Visit: pass it to
 * `fill(copy.visit.status[status.key], status.runtime)`.
 */
export function visitStatus(now: Date): VisitStatus {
  const status = isOpenNow(now);
  if (status.open) {
    return { key: "open", runtime: { closeTime: status.closeTime } };
  }
  const next = nextOpening(now);
  const dayNames: Readonly<Partial<Record<Weekday, string>>> =
    copy.visit.status.dayNames;
  const dayName = dayNames[next.day];
  if (dayName === undefined) {
    throw new Error(`copy.visit.status.dayNames has no name for ${next.day}`);
  }
  return { key: "closed", runtime: { day: dayName, openTime: next.openTime } };
}
