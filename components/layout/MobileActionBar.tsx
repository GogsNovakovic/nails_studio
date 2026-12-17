import { Clock } from "@/components/icons/Clock";
import { Phone } from "@/components/icons/Phone";
import { PolishBottle } from "@/components/icons/PolishBottle";
import { copy } from "@/content/copy";
import { sectionHref, telHref } from "@/lib/links";

type MobileActionBarProps = {
  /** False on routes other than home, so Prices and Hours lead to `/#id` (D22). */
  onHome?: boolean;
};

/**
 * Sticky bottom bar below 768 px (F1.3, DS §7.17, brief §4.13; PRD §10,
 * 17 Dec, D4, D14, D15, D22).
 *
 * A Server Component: three plain links that never hide. It comes last in the
 * DOM, so it is last in the tab order (D14). `body` carries
 * `padding-bottom: var(--bottombar-h)`, so the bar never covers content.
 * The cells touch the screen edges, so the focus outline is drawn inset
 * (DS §7.12): accent on the light cells, on-accent on the Call cell.
 */

const CELL =
  "flex h-full flex-col items-center justify-center gap-1 text-meta uppercase tabular-nums lining-nums focus-visible:-outline-offset-4";

export function MobileActionBar({ onHome = true }: MobileActionBarProps) {
  const { call, prices, hours } = copy.bottomBar;
  return (
    <nav
      aria-label={copy.bottomBar.label}
      data-bottombar=""
      className="fixed inset-x-0 bottom-0 z-40 h-(--bottombar-h) border-t border-rule-strong bg-page pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid h-full grid-cols-3">
        <li>
          <a
            href={telHref()}
            className={`${CELL} bg-accent text-on-accent focus-visible:outline-on-accent active:bg-accent-pressed`}
          >
            <Phone />
            <span>
              {call.text}
              <span className="sr-only">{call.hiddenSuffix}</span>
            </span>
          </a>
        </li>
        <li>
          <a
            href={sectionHref(prices.section, { onHome })}
            className={`${CELL} text-fg active:bg-surface`}
          >
            <PolishBottle />
            <span>{prices.label}</span>
          </a>
        </li>
        <li>
          <a
            href={sectionHref(hours.section, { onHome })}
            className={`${CELL} text-fg active:bg-surface`}
          >
            <Clock />
            <span>{hours.label}</span>
          </a>
        </li>
      </ul>
    </nav>
  );
}
