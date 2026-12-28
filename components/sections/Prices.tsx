import { Container } from "@/components/ui/Container";
import { PriceRow } from "@/components/ui/PriceRow";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Tabs, type TabItem } from "@/components/ui/Tabs";
import { copy, sections } from "@/content/copy";
import { priceCategories } from "@/content/prices";

/**
 * Prices, 02 (PRD §6 item 4; F3.1 to F3.4; brief §4.4, §5.2, §5.8; DS §7.6,
 * §7.7; PRD §10, 21 Dec, K1 to K11, L1, L2).
 *
 * A Server Component around the one client island, `Tabs`, which gets the
 * tab labels and these server-rendered panels as props, so no `content/` or
 * `lib/` module enters client JS. The Services rows (`a[data-prices-tab]`)
 * select a tab through `Tabs`' delegated listener; the browser does the hash
 * scroll (G1, K8). Header and bottom-bar "Prices" links never change the tab.
 *
 * Layout (brief §4.4):
 * - 1024 and up: heading block in columns 1 to 4, sticky at `--header-stick`
 *   (the header's height while it sticks) + 32 px; tabs and panel in 5 to 12, the top edge of the tab buttons level
 *   with the top of the eyebrow line (L1).
 * - 768 to 1023: heading block on top, not sticky; tabs below, full width.
 * - Below 768: heading block beside the hanging number column; the tab row
 *   spans the content width, the panels sit beside the column (DS §5.2).
 * - Below 1024: 48 px from the intro to the top edge of the tab buttons.
 * - The Nails note: the 24 px rule, 12 px, the text (Small, muted), and 8 px
 *   to the first row (K5). Its rule follows the first line when it wraps.
 */

const SECTION = sections.find((section) => section.id === "prices")!;

export function Prices() {
  const { prices } = copy;

  const items: TabItem[] = priceCategories.map((category) => ({
    id: category.id,
    label: category.label,
    panel: (
      <>
        {"note" in category ? (
          <p className="mb-2 flex gap-3 text-small text-fg-muted">
            <span
              aria-hidden="true"
              className="mt-[0.5lh] h-px w-6 shrink-0 bg-fg-muted"
            />
            <span>{category.note}</span>
          </p>
        ) : null}
        <ul role="list" className="@container">
          {category.items.map((item) => (
            <PriceRow key={item.id} item={item} />
          ))}
        </ul>
      </>
    ),
  }));

  return (
    <section
      id={SECTION.id}
      aria-labelledby="prices-title"
      className="scroll-mt-2 py-section"
    >
      <Container className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-gutter">
        <SectionHeading
          titleId="prices-title"
          number={SECTION.number}
          eyebrow={prices.eyebrow}
          heading={prices.heading}
          intro={prices.intro}
          className="lg:sticky lg:top-[calc(var(--header-stick)+2rem)] lg:col-span-4"
        />
        <div className="mt-12 lg:col-span-8 lg:mt-0">
          <Tabs
            label={prices.tabsLabel}
            idPrefix={SECTION.id}
            items={items}
            linkAttribute="data-prices-tab"
          />
        </div>
      </Container>
    </section>
  );
}
