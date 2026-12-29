import type { ReactNode } from "react";

import { Arrow } from "@/components/icons/Arrow";
import { Foot } from "@/components/icons/Foot";
import { Lash } from "@/components/icons/Lash";
import { PolishBottle } from "@/components/icons/PolishBottle";
import { Wax } from "@/components/icons/Wax";
import { Container } from "@/components/ui/Container";
import { MetaLine } from "@/components/ui/MetaLine";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { copy, sections } from "@/content/copy";
import { priceCategories, type CategoryId } from "@/content/prices";
import { fill, withDerivedIds } from "@/lib/fill";
import { sectionHref } from "@/lib/links";

/**
 * Services, 01 (PRD §6 item 3; F3.3 markup half; brief §4.3, §7.1;
 * PRD §10, 20 Dec, G1 to G6).
 *
 * A Server Component with no client JS. The four rows are a `<ul>` of links to
 * `#prices`; each carries `data-prices-tab="{categoryId}"`, which T2.3's
 * `Tabs` reads with one delegated listener to select the matching tab (G1).
 * Without JS the link still scrolls to Prices.
 *
 * Link name and description (brief §4.3): `aria-labelledby` = the name plus
 * the visually hidden `services.rowSuffix` ("Nails prices"); `aria-describedby`
 * = the description and the meta. The service name is a `<span>` in H3 style,
 * not a heading (G6). Icons and the arrow are `aria-hidden`; the row number
 * is `aria-hidden` and shown from 768 px only (G3).
 *
 * Layout:
 * - Below 768 px: beside the hanging number column; icon 32 px, 16 px, a
 *   215 px text column (name, meta, 4 px, description in Small), 8 px, the
 *   24 px arrow; 16 px padding top and bottom.
 * - 768 to 1023 (8 columns): number and 48 px icon stacked in column 1, name
 *   in 2 to 3, description and meta in 4 to 7, arrow in column 8.
 * - 1024 and up (12 columns): number and icon side by side in 1 to 2, name in
 *   3 to 4, description and meta in 5 to 10, arrow in column 12.
 * - From 768 px: 32 px padding top and bottom, meta 8 px under the description.
 * - With enlarged text (J1), where the list is under 13rem wide (15rem at
 *   320 px in the default text size): icon and arrow on one line, then name,
 *   meta and description at the full width. From 768 px, where it is under
 *   38rem (43rem at 768 px): description and meta go under the name.
 *
 * Hover, focus-visible and active fill the row with `bg-surface` at once,
 * inside the content box (G4). Motion hooks (`OnView`): the list is
 * `data-reveal-group`, each row `data-reveal`. The icon and the arrow move with
 * the row link as in any link (`app/globals.css`); its `data-services-row` is a
 * test hook.
 */

const ICONS = {
  nails: PolishBottle,
  feet: Foot,
  lashes: Lash,
  waxing: Wax,
} as const satisfies Record<
  CategoryId,
  (props: { className?: string }) => ReactNode
>;

const SECTION = sections.find((section) => section.id === "services")!;

export function Services() {
  const { services } = copy;

  return (
    <section
      id={SECTION.id}
      aria-labelledby="services-title"
      className="scroll-mt-2 py-section"
    >
      <Container className="lg:grid lg:grid-cols-12 lg:gap-x-gutter">
        <SectionHeading
          titleId="services-title"
          number={SECTION.number}
          eyebrow={services.eyebrow}
          heading={services.heading}
          intro={services.intro}
          className="lg:col-span-6"
        />

        <ul
          role="list"
          data-reveal-group=""
          className="@container mt-12 max-md:ml-(--hang) lg:col-span-full"
        >
          {priceCategories.map((category, index) => {
            const id = category.id;
            const Icon = ICONS[id];
            const row = services[id];
            const ids = {
              name: `services-${id}-name`,
              suffix: `services-${id}-suffix`,
              line: `services-${id}-line`,
              meta: `services-${id}-meta`,
            };
            return (
              <li key={id} data-reveal="" className="border-t border-hairline">
                <a
                  href={sectionHref("prices", { onHome: true })}
                  data-prices-tab={id}
                  data-services-row=""
                  aria-labelledby={`${ids.name} ${ids.suffix}`}
                  aria-describedby={`${ids.line} ${ids.meta}`}
                  className="grid grid-cols-[3rem_minmax(0,1fr)_2rem] rounded-xs py-4 hover:bg-surface focus-visible:bg-surface active:bg-surface md:grid-cols-8 md:items-center md:gap-x-gutter md:py-8 lg:grid-cols-12 md:@max-[38rem]:grid-cols-[auto_minmax(0,1fr)_auto] @max-[13rem]:grid-cols-[minmax(0,1fr)_auto]"
                >
                  <span className="flex max-md:row-span-2 max-md:self-start md:flex-col md:gap-4 lg:col-span-2 lg:flex-row lg:items-center md:@max-[38rem]:col-span-1 md:@max-[38rem]:row-span-2 @max-[13rem]:row-span-1">
                    <span
                      aria-hidden="true"
                      className="hidden text-meta text-fg-muted uppercase lining-nums tabular-nums md:block"
                    >
                      {fill(services.number, {
                        nn: String(index + 1).padStart(2, "0"),
                      })}
                    </span>
                    <Icon className="[--icon:32] md:[--icon:48]" />
                  </span>

                  <span className="font-display text-h3 max-md:col-start-2 max-md:row-start-1 md:col-span-2 md:@max-[38rem]:col-span-1 md:@max-[38rem]:col-start-2 md:@max-[38rem]:row-start-1 @max-[13rem]:col-span-full @max-[13rem]:col-start-1 @max-[13rem]:row-start-2 @max-[13rem]:mt-2">
                    <span id={ids.name}>{row.name}</span>
                    <span id={ids.suffix} className="sr-only">
                      {services.rowSuffix}
                    </span>
                  </span>

                  <span className="flex flex-col max-md:col-start-2 max-md:row-start-2 md:col-span-4 lg:col-span-6 md:@max-[38rem]:col-span-1 md:@max-[38rem]:col-start-2 md:@max-[38rem]:row-start-2 @max-[13rem]:col-span-full @max-[13rem]:col-start-1 @max-[13rem]:row-start-3">
                    <span
                      id={ids.line}
                      className="text-small max-md:order-2 max-md:mt-1 md:text-body"
                    >
                      {row.line}
                    </span>
                    <MetaLine
                      id={ids.meta}
                      text={fill(withDerivedIds(services.meta, id))}
                      className="text-meta text-fg-muted uppercase lining-nums tabular-nums max-md:order-1 md:mt-2"
                    />
                  </span>

                  <Arrow className="justify-self-end max-md:col-start-3 max-md:row-span-2 max-md:row-start-1 max-md:self-center md:col-start-8 lg:col-start-12 md:@max-[38rem]:col-start-3 md:@max-[38rem]:row-span-2 md:@max-[38rem]:row-start-1 @max-[13rem]:col-start-2 @max-[13rem]:row-span-1" />
                </a>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
