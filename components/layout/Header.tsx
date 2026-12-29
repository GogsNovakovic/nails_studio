import { getImageProps } from "next/image";

import { Phone } from "@/components/icons/Phone";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { copy } from "@/content/copy";
import { sectionHref, telHref } from "@/lib/links";

import { HeaderState } from "./HeaderState";

type HeaderProps = {
  /** False on routes other than home, so the anchors lead to `/#id` (D5, D19). */
  onHome?: boolean;
};

/**
 * Site header (F1.1, F1.2; DS §7.16, brief §4.1; PRD §10, 17 Dec, D11; 24 Dec,
 * J16).
 *
 * A Server Component. The `HeaderState` island sets `data-scrolled` on the
 * header and `aria-current="true"` on a nav link; the styles are here.
 *
 * Below 768 px only the wordmark shows; the bottom bar carries Call (DS §2).
 *
 * With enlarged text (J1) the nav and Call go under the wordmark and the nav
 * wraps. The header is then taller than `--header-h`, so it scrolls away with
 * the page: `--header-stick` is 0 and `top` lies far above the viewport. It
 * does the same in a viewport under 30rem tall (J16).
 *
 * Off the home page the logo links to `/` with its own name (J16).
 */
// next/image's getImageProps renders the same <img> as <Image> without its
// client component, so the logo adds no client JS (D11; plan item 6). The
// <img> repeats `alt` because jsx-a11y cannot see it inside the spread.
const wordmark = getImageProps({
  src: "/brand/logo-wordmark.svg",
  width: 219,
  height: 46,
  alt: "",
  loading: "eager",
  // React 19 preloads every non-lazy <img> during server rendering unless its
  // fetch priority is low; D11 wants the wordmark eager but not preloaded.
  fetchPriority: "low",
}).props;

/** The five sections with a nav link, in page order. */
const NAV_IDS = copy.header.nav.map((item) => item.section);

export function Header({ onHome = true }: HeaderProps) {
  return (
    <header
      data-header=""
      className="sticky top-[calc((var(--header-stick)-var(--header-h))*99)] z-40 border-b border-hairline bg-page after:pointer-events-none after:absolute after:inset-x-0 after:top-0 after:-bottom-px after:-z-1 after:opacity-0 after:shadow-card data-[scrolled=true]:after:opacity-100 [@media(height<30rem)]:static [@media(height<30rem)]:after:hidden"
    >
      {/* 1 px less than the header, which has a 1 px bottom border. */}
      <Container className="flex min-h-[calc(var(--header-h)-1px)] flex-wrap items-center justify-between">
        <a
          href={onHome ? "#top" : "/"}
          className="flex min-h-11 shrink-0 items-center"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- getImageProps output, see above */}
          <img
            {...wordmark}
            alt={onHome ? copy.header.logoLabel : copy.header.logoLabelAway}
            className="h-[27px] w-auto lg:h-[46px]"
          />
        </a>

        <div className="hidden grow items-center justify-end gap-1 md:flex">
          <nav aria-label={copy.header.navLabel}>
            <ul className="flex flex-wrap items-center gap-x-2">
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

          {/* 24 px between the nav and Call; it gives way before the row wraps. */}
          <span className="max-w-4 grow" />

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
      <HeaderState ids={onHome ? NAV_IDS : []} />
    </header>
  );
}
