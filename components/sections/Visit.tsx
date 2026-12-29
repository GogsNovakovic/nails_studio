import type { ReactNode } from "react";

import { Clock } from "@/components/icons/Clock";
import { Phone } from "@/components/icons/Phone";
import { Pin } from "@/components/icons/Pin";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { MetaLine } from "@/components/ui/MetaLine";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { copy, sections } from "@/content/copy";
import { studio } from "@/content/studio";
import { fill } from "@/lib/fill";
import { statusWeek, type VisitStatus as Status } from "@/lib/hours";
import { telHref } from "@/lib/links";

import { VisitMap } from "./VisitMap";
import { VisitStatus } from "./VisitStatus";

/**
 * Visit, 09 (F6.1 to F6.3; brief §4.11, §5.8; DS §2 P2, §7.4, §7.7, §7.14;
 * PRD §10, 24 Dec, J15).
 *
 * A Server Component around one island, `VisitStatus`, which gets both status
 * lines of every day as rendered props. The static HTML holds the hours table
 * and an empty 24 px line for the status (F6.3).
 *
 * The hours are a `<dl>`: day group, dot leader (the price rows' leader),
 * hours. With enlarged text, where the list is under 13rem wide, the hours go
 * under the day without a leader (15rem at 320 px in the default text size).
 * The phone number is the magenta `tel:` link; the primary Call shows
 * from 768 px only, because the bottom bar carries it below (P2).
 *
 * Layout: information in columns 1 to 5 and the map in 7 to 12 from 1024 px;
 * 1 to 4 and 5 to 8 from 768 px; below, the information beside the hanging
 * number column, then the map at the full content width.
 */

const SECTION = sections.find((section) => section.id === "visit")!;

/** One status line (DS §7.14): a filled dot when open, a ring when closed. */
function StatusLine({ status }: { status: Status }) {
  return (
    <span data-status={status.key} className="flex items-start gap-2">
      <span
        aria-hidden="true"
        className={[
          "mt-[calc(0.5lh-4px)] size-2 shrink-0 rounded-full",
          status.key === "open"
            ? "bg-open"
            : "border-[1.5px] border-closed bg-transparent",
        ].join(" ")}
      />
      <MetaLine
        text={fill(copy.visit.status[status.key], status.runtime)}
        className="lining-nums tabular-nums"
      />
    </span>
  );
}

const week = statusWeek().map(
  (day) =>
    day && {
      ...day,
      whileOpen: <StatusLine status={day.whileOpen} />,
      untilOpen: <StatusLine status={day.untilOpen} />,
    },
);

function Block({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div data-micro="" className="mt-8">
      <h3 className="flex items-center gap-2 text-title">
        {icon}
        {label}
      </h3>
      {children}
    </div>
  );
}

export function Visit() {
  const { visit } = copy;

  return (
    <section
      id={SECTION.id}
      aria-labelledby="visit-title"
      className="scroll-mt-2 py-section wrap-anywhere"
    >
      <Container className="md:grid md:grid-cols-8 md:items-start md:gap-x-gutter lg:grid-cols-12">
        <div className="md:col-span-4 lg:col-span-5">
          <SectionHeading
            titleId="visit-title"
            number={SECTION.number}
            eyebrow={visit.eyebrow}
            heading={visit.heading}
          />

          <div className="max-md:pl-(--hang)">
            <div className="mt-6">
              <VisitStatus timeZone={studio.timeZone} week={week} />
            </div>

            <Block
              icon={<Clock className="shrink-0" />}
              label={visit.hoursLabel}
            >
              <dl className="@container mt-2">
                {studio.hours.map((group) => (
                  <div
                    key={group.id}
                    className="grid items-baseline-last gap-x-2 py-1 text-body @min-[13rem]:grid-cols-[1fr_auto]"
                  >
                    <dt className="leader-host @max-[13rem]:pr-0">
                      {visit.hours[group.id]}
                      <span
                        aria-hidden="true"
                        className="leader @max-[13rem]:hidden"
                      />
                    </dt>
                    <dd className="lining-nums tabular-nums @min-[13rem]:whitespace-nowrap">
                      {group.closed
                        ? visit.hours.closed
                        : `${group.open}–${group.close}`}
                    </dd>
                  </div>
                ))}
              </dl>
            </Block>

            <Block
              icon={<Pin className="shrink-0" />}
              label={visit.addressLabel}
            >
              <address className="mt-2 text-body not-italic">
                {studio.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </Block>

            <Block
              icon={<Phone className="shrink-0" />}
              label={visit.phoneLabel}
            >
              <a
                href={telHref()}
                className="inline-flex min-h-11 items-center rounded-xs text-title text-accent lining-nums tabular-nums underline decoration-1 underline-offset-4 hover:text-accent-hover active:text-accent-pressed"
              >
                {studio.phoneDisplay}
              </a>
              <p className="text-small text-fg-muted">{visit.note}</p>
            </Block>

            <ButtonLink
              href={telHref()}
              icon={<Phone className="[--icon:20]" />}
              className="mt-6 max-md:hidden"
              data-visit-call=""
            >
              {visit.call}
            </ButtonLink>
          </div>
        </div>

        <VisitMap className="max-md:mt-12 md:col-span-4 md:col-start-5 lg:col-span-6 lg:col-start-7" />
      </Container>
    </section>
  );
}
