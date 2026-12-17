import { getImageProps } from "next/image";

import { Phone } from "@/components/icons/Phone";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { copy } from "@/content/copy";
import { sectionHref, telHref } from "@/lib/links";

type HeaderProps = {
  /** False on routes other than home, so the anchors lead to `/#id` (D5, D19). */
  onHome?: boolean;
};

/**
 * Site header (DS §7.16, brief §4.1; PRD §10, 17 Dec, D3, D6, D11, D21).
 *
 * A Server Component until T2.12, which adds the active item and the scroll
 * shadow through the hooks shipped here: `data-scrolled` on the header and
 * `aria-current="true"` on a nav link. The anchors are inert until their
 * sections exist (D6).
 *
 * Below 768 px only the wordmark shows; the bottom bar carries Call (DS §2).
 */
// next/image's getImageProps renders the same <img> as <Image> without its
// client component, so the logo adds no client JS (D11; plan item 6). The
// <img> repeats `alt` because jsx-a11y cannot see it inside the spread.
const wordmark = getImageProps({
  src: "/brand/logo-wordmark.svg",
  width: 219,
  height: 46,
  alt: copy.header.logoLabel,
  loading: "eager",
  // React 19 preloads every non-lazy <img> during server rendering unless its
  // fetch priority is low; D11 wants the wordmark eager but not preloaded.
  fetchPriority: "low",
}).props;

export function Header({ onHome = true }: HeaderProps) {
  return (
    <header
      data-header=""
      data-scrolled="false"
      className="sticky top-0 z-40 h-(--header-h) border-b border-hairline bg-page data-[scrolled=true]:shadow-card"
    >
      <Container className="flex h-full items-center justify-between">
        <a href="#top" className="flex min-h-11 shrink-0 items-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- getImageProps output, see above */}
          <img
            {...wordmark}
            alt={copy.header.logoLabel}
            className="h-[27px] w-auto lg:h-[46px]"
          />
        </a>

        <div className="hidden items-center gap-6 md:flex">
          <nav aria-label={copy.header.navLabel}>
            <ul className="flex items-center gap-2">
              {copy.header.nav.map((item) => (
                <li key={item.section}>
                  <a
                    href={sectionHref(item.section, { onHome })}
                    className="relative flex h-11 items-center px-2 text-nav whitespace-nowrap text-fg-muted after:absolute after:inset-x-2 after:bottom-2 after:h-0.5 after:origin-left after:scale-x-0 after:bg-accent hover:text-fg aria-[current=true]:text-fg aria-[current=true]:after:scale-x-100"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <ButtonLink
            href={telHref()}
            size="compact"
            icon={<Phone className="[--icon:20]" />}
          >
            {copy.header.call.text}
            <span className="sr-only">{copy.header.call.hiddenSuffix}</span>
          </ButtonLink>
        </div>
      </Container>
    </header>
  );
}
