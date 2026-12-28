import { Gift } from "@/components/icons/Gift";
import {
  BundleCalculator,
  type BundleOutcome,
} from "@/components/ui/BundleCalculator";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { copy, sections } from "@/content/copy";
import { offerCopy, type BundleCategory } from "@/content/offers";
import { getDiscount } from "@/lib/bundle";
import { fill } from "@/lib/fill";
import { telHref } from "@/lib/links";

/**
 * Offers, 03 (PRD §6; F4.1 to F4.5; brief §4.5, §5.3, §5.8; DS §2, §7.11;
 * PRD §10, 21 Dec, S1 to S14).
 *
 * A Server Component around the one client island, `BundleCalculator`. It
 * calls `getDiscount` and `fill` for all 8 selections at build time and
 * passes the filled results, indexed by the selection bitmask (nails 1,
 * feet 2, lashes 4), so no `content/` or `lib/` module enters client JS (S1).
 *
 * Layout (brief §4.5, S9, S10):
 * - Full-bleed blush-200 band (`bg-band`); `::selection` is blush-300 on
 *   every `bg-band` surface (S13, globals.css). Its only button is the
 *   secondary Call (S3, P2).
 * - 1024 and up: heading block in columns 1 to 4, toggles in 5 to 8, the
 *   result, note and Call right-aligned in 9 to 12; the three panes' tops
 *   level with the eyebrow line.
 * - Below 1024: stacked, 48 px from the intro to the group and from the
 *   toggles to the result; toggles in one row from 768 px, 24 px apart.
 * - Result cell to note row 32 px, Gift to note text 8 px, note to Call
 *   24 px (brief §4.5 S10 table).
 * - The Gift (24 px) sits on the note's aligned edge, centred on its first
 *   line box: below 1024 px at the start, the wrapped lines aligned with the
 *   text; from 1024 px the row is mirrored (`row-reverse`, DOM order
 *   unchanged), so the Gift is flush with the Call's right edge and the
 *   right-aligned text ends 8 px before it (S9, DS §7.11).
 *
 * T4.1 hooks (S14): `data-offers-note` (Gift) and `data-offers-call`, so the
 * Gift lid can lift on Call hover via `:has()`.
 */

const SECTION = sections.find((section) => section.id === "offers")!;

/** Bit order of the selection mask: nails 1, feet 2, lashes 4. */
const ORDER = [
  "nails",
  "feet",
  "lashes",
] as const satisfies readonly BundleCategory[];

const outcomes: readonly BundleOutcome[] = Array.from(
  { length: 2 ** ORDER.length },
  (_, mask) => {
    const result = getDiscount(
      ORDER.filter((_, bit) => (mask & (1 << bit)) !== 0),
    );
    return result.kind === "discount"
      ? {
          numeral: fill(offerCopy.numeral, { value: result.value }),
          text: fill(result.line),
        }
      : { numeral: null, text: fill(result.hint) };
  },
);

export function Offers() {
  const { offers } = copy;

  return (
    <section
      id={SECTION.id}
      aria-labelledby="offers-title"
      className="scroll-mt-2 bg-band py-section wrap-anywhere"
    >
      <Container
        className={[
          "grid grid-cols-1 gap-y-12",
          "lg:grid-cols-12 lg:items-start lg:gap-x-gutter",
        ].join(" ")}
      >
        <SectionHeading
          titleId="offers-title"
          number={SECTION.number}
          eyebrow={offers.eyebrow}
          heading={offers.heading}
          intro={offers.intro}
          className="lg:col-span-4"
        />
        <BundleCalculator
          idPrefix={SECTION.id}
          groupLabel={offers.groupLabel}
          labels={ORDER.map((id) => offers.toggles[id])}
          outcomes={outcomes}
        >
          <p
            data-offers-note=""
            className={[
              "mt-8 flex items-start gap-2 text-small text-fg noscript:mt-0",
              "lg:flex-row-reverse",
            ].join(" ")}
          >
            <Gift className="mt-[calc(0.5lh-var(--icon,24)*0.5px)] shrink-0" />
            <span>{offers.note}</span>
          </p>
          <div className="mt-6">
            <ButtonLink
              href={telHref()}
              variant="secondary"
              data-offers-call=""
            >
              {offers.call}
            </ButtonLink>
          </div>
        </BundleCalculator>
      </Container>
    </section>
  );
}
