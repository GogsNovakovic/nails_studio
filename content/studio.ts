/**
 * Studio facts: PRD §2, brief §5.1.
 * The name, address and phone number are fictional (PRD §2, brief §8).
 * No Eircode and no geo coordinates, ever: the address is invented, so a
 * postcode or a map point could belong to a real place (PRD §10, 14 Dec).
 */

export type Weekday =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

/** 24-hour clock time with a colon, as in brief §5 ("10:00"). */
export type ClockTime = `${number}:${number}`;

/** Ids match the row labels in `copy.visit.hours` (brief §5.8). */
export type HoursGroupId = "monWed" | "thuFri" | "sat" | "sun";

export type HoursGroup =
  | {
      readonly id: HoursGroupId;
      readonly days: readonly Weekday[];
      readonly closed: false;
      readonly open: ClockTime;
      readonly close: ClockTime;
    }
  | {
      readonly id: HoursGroupId;
      readonly days: readonly Weekday[];
      readonly closed: true;
    };

export type Studio = {
  readonly name: string;
  readonly town: string;
  readonly addressLines: readonly [string, string];
  readonly phoneDisplay: string;
  /** `tel:` target (F2.1). */
  readonly phoneE164: `+${number}`;
  /** Time zone for the Open now label (F6.1). */
  readonly timeZone: "Europe/Dublin";
  /** Opening hours (PRD §2); labels live in `copy.visit.hours`. */
  readonly hours: readonly HoursGroup[];
  /** Goran's portfolio URL, not supplied yet (brief §8). */
  readonly portfolioUrl: string;
};

export const studio = {
  name: "Nails Studio",
  town: "Balbriggan",
  addressLines: ["Unit 5, Hosiery Yard", "Balbriggan, Co. Dublin"],
  phoneDisplay: "089 011 0418",
  phoneE164: "+353890110418",
  timeZone: "Europe/Dublin",
  hours: [
    {
      id: "monWed",
      days: ["monday", "tuesday", "wednesday"],
      closed: false,
      open: "10:00",
      close: "18:00",
    },
    {
      id: "thuFri",
      days: ["thursday", "friday"],
      closed: false,
      open: "10:00",
      close: "19:00",
    },
    {
      id: "sat",
      days: ["saturday"],
      closed: false,
      open: "10:00",
      close: "18:00",
    },
    { id: "sun", days: ["sunday"], closed: true },
  ],
  portfolioUrl: "TODO(link)",
} as const satisfies Studio;
