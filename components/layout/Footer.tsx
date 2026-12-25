import { getImageProps } from "next/image";

import { Container } from "@/components/ui/Container";
import { copy } from "@/content/copy";
import { studio } from "@/content/studio";
import { fill } from "@/lib/fill";
import { portfolioHref, telHref } from "@/lib/links";

/**
 * Site footer (PRD §6 item 12, brief §4.12, DS §2, §12; AGENTS hard rule 6;
 * PRD §10, 17 Dec, D9, D10, D12, D17).
 *
 * - Badge at 156 × 156 px at every width (render cap, DS §12).
 * - Three columns from 768 px (badge 1 to 4, address 5 to 8, links 9 to 12),
 *   one column below; no labels above the address (D17).
 * - Design system and Case study ship now and 404 until T5.1 and T5.5 (D12);
 *   the portfolio link shows only once `portfolioHref()` is not null (D10).
 * - The fictional-brand note always renders (AGENTS hard rule 6).
 * - `{year}` is filled during the build, so it is fixed at build time.
 * - `data-marble`: the marble watermark, in `app/globals.css` (DS §6, D9).
 */

const LINK =
  "inline-flex min-h-11 items-center text-accent underline decoration-1 underline-offset-4 hover:text-accent-hover active:text-accent-pressed";

// next/image's getImageProps renders the same <img> as <Image> without its
// client component, so the badge adds no client JS (D11; plan item 6). The
// <img> repeats `alt` because jsx-a11y cannot see it inside the spread.
const badge = getImageProps({
  src: "/brand/logo.svg",
  width: 156,
  height: 156,
  alt: studio.name,
  loading: "lazy",
}).props;

export function Footer() {
  const portfolio = portfolioHref();
  const year = new Date().getFullYear();

  return (
    <footer data-marble="" className="py-section text-small text-fg">
      <Container>
        <div className="grid grid-cols-1 gap-y-10 md:grid-cols-12 md:gap-x-gutter">
          <div className="md:col-span-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- getImageProps output, see above */}
            <img {...badge} alt={studio.name} className="block size-39" />
          </div>

          <address className="not-italic md:col-span-4">
            <span className="block">{studio.addressLines[0]}</span>
            <span className="block">{studio.addressLines[1]}</span>
            <a href={telHref()} className={`${LINK} lining-nums tabular-nums`}>
              {studio.phoneDisplay}
            </a>
          </address>

          <nav aria-label={copy.footer.linksLabel} className="md:col-span-4">
            {/* Pulled up by half of (44 px box minus one line), so the first
                link's text lines up with the address's first line. */}
            <ul className="-mt-[calc((2.75rem-1lh)/2)]">
              <li>
                <a href="/styleguide/" className={LINK}>
                  {copy.footer.designSystem}
                </a>
              </li>
              <li>
                <a href="/case-study/" className={LINK}>
                  {copy.footer.caseStudy}
                </a>
              </li>
              {portfolio !== null && (
                <li>
                  <a href={portfolio} className={LINK}>
                    {copy.footer.portfolio}
                  </a>
                </li>
              )}
              <li>
                <a href="#top" className={LINK}>
                  {copy.footer.backToTop}
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-10 border-t border-hairline pt-6 text-fg-muted">
          <p className="max-w-[62ch]">{copy.footer.note}</p>
          <p className="mt-2">{fill(copy.footer.copyright, { year })}</p>
        </div>
      </Container>
    </footer>
  );
}
