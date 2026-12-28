import { getImageProps } from "next/image";
import { Fragment } from "react";
import { preload } from "react-dom";

import { Arrow } from "@/components/icons/Arrow";
import { Phone } from "@/components/icons/Phone";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ItalicText } from "@/components/ui/ItalicText";
import { copy } from "@/content/copy";
import { sectionHref, telHref } from "@/lib/links";

/**
 * Hero (PRD §6 item 2; F2.2, F12.4; brief §4.2; DS §2, §7.1, §7.4, §9;
 * Tech §7; PRD §10, 19 Dec, H1 to H8).
 *
 * A Server Component: the poster `<picture>` is in the prerendered HTML and is the
 * LCP element. T4.2 adds the video and the pause/play button as a client
 * island inside `[data-hero-media]`, next to the `<picture>`; until then
 * there is no video and no button (nothing moves, so nothing to pause).
 *
 * Two layouts, one DOM:
 * - Desktop (1024 px and up, landscape): the poster fills the hero, height at
 *   least max(100svh - header, 640px), more with enlarged text; the text sits on it in columns 7 to 12 with
 *   its top at 16% of the hero height, all ink (safe box, DS §9).
 * - Below 1024 px or in portrait: the poster on top (16:9 from 768 px, the
 *   clamp box below), and a porcelain menu card overlapping it.
 *
 * DOM order is headline, lead, CTA row (H6); below 768 px the CTA row is
 * shown above the lead, so the Call stays above the bottom bar (P6).
 * The desktop "See prices" (1024 px and up, landscape) has its leader Arrow at
 * 24 px, 8 px after the text (H1; PRD §10, 20 Dec, B and G5); the menu-card
 * link used at every other size has none (brief §4.2). `data-hero-see-prices`
 * is the T4.1 hook for the arrow slide.
 */

/** Same query on the `<source>`s and their preload; the desktop preload is its exact complement (H2). */
const MOBILE_MEDIA = "(orientation: portrait) and (width < 48rem)";
const DESKTOP_MEDIA = "(orientation: landscape), (width >= 48rem)";

/**
 * Each poster in AVIF, WebP and the original JPG (`pnpm images`, same size;
 * PRD §10, 19 Dec, H3). The `<picture>` offers them in that order; only the
 * AVIF is preloaded, with `type`, so a browser without AVIF skips the
 * preload and the `<picture>` fetches its WebP: one poster per viewport
 * either way (V1; PRD §10, 22 Dec, Z6; tasks.md T3.1).
 */
const AVIF = "image/avif";
const WEBP = "image/webp";
const posterFiles = (name: string) => ({
  avif: `/video/${name}.avif`,
  webp: `/video/${name}.webp`,
  jpg: `/video/${name}.jpg`,
});
const MOBILE_POSTER = posterFiles("hero-mobile-poster");
const DESKTOP_POSTER = posterFiles("hero-desktop-poster");

// getImageProps renders next/image's <img> props without its client
// component; with images.unoptimized the URLs stay as given. The <img> is
// the JPG fallback; the <source>s above it carry AVIF and WebP.
const shared = {
  alt: copy.hero.posterAlt,
  loading: "eager",
  fetchPriority: "high",
} as const;
const mobilePoster = getImageProps({
  ...shared,
  src: MOBILE_POSTER.jpg,
  width: 720,
  height: 1280,
}).props;
const desktopPoster = getImageProps({
  ...shared,
  src: DESKTOP_POSTER.jpg,
  width: 1920,
  height: 1080,
}).props;

// Desktop (1024 px and up, landscape) overrides, kept in one place.
const ON_VIDEO_FOCUS = "lg:landscape:focus-visible:outline-focus-media";

export function Hero() {
  // React 19 does not preload an <img> inside <picture> (PRD §10, 17 Dec, R4).
  // imageSrcSet mirrors the AVIF <source srcSet>; a browser without
  // imagesrcset support skips the preload, where with href one that ignores
  // media would fetch both posters (PRD §10, 19 Dec, V1). `type` makes a
  // browser without AVIF skip it too (H3; PRD §10, 22 Dec, Z6).
  preload(MOBILE_POSTER.avif, {
    as: "image",
    imageSrcSet: MOBILE_POSTER.avif,
    type: AVIF,
    media: MOBILE_MEDIA,
    fetchPriority: "high",
  });
  preload(DESKTOP_POSTER.avif, {
    as: "image",
    imageSrcSet: DESKTOP_POSTER.avif,
    type: AVIF,
    media: DESKTOP_MEDIA,
    fetchPriority: "high",
  });

  const { headline } = copy.hero;
  const italicLine = headline.lines.findIndex((line) =>
    line.includes(headline.italic),
  );
  if (italicLine === -1) {
    throw new Error(`Hero: "${headline.italic}" is in no headline line`);
  }

  return (
    <section
      data-hero=""
      aria-labelledby="hero-title"
      className="relative scroll-mt-2 text-fg lg:landscape:min-h-(--hero-h) lg:landscape:[--hero-h:max(calc(100svh_-_var(--header-h)),640px)]"
    >
      <div
        data-hero-media=""
        className="relative h-[clamp(180px,calc(100svh_-_270px),300px)] overflow-hidden md:aspect-video md:h-auto lg:landscape:absolute lg:landscape:inset-0 lg:landscape:aspect-auto lg:landscape:h-full"
      >
        <picture>
          {/* Mobile first (art direction), each format best first. */}
          {[
            { type: AVIF, srcSet: MOBILE_POSTER.avif },
            { type: WEBP, srcSet: MOBILE_POSTER.webp },
            { type: undefined, srcSet: mobilePoster.src },
          ].map(({ type, srcSet }) => (
            <source
              key={srcSet}
              media={MOBILE_MEDIA}
              type={type}
              srcSet={srcSet}
              width={mobilePoster.width}
              height={mobilePoster.height}
            />
          ))}
          {[
            { type: AVIF, srcSet: DESKTOP_POSTER.avif },
            { type: WEBP, srcSet: DESKTOP_POSTER.webp },
          ].map(({ type, srcSet }) => (
            <source
              key={srcSet}
              type={type}
              srcSet={srcSet}
              width={desktopPoster.width}
              height={desktopPoster.height}
            />
          ))}
          {/* <img> inside <picture> is allowed by @next/next/no-img-element. */}
          <img
            {...desktopPoster}
            alt={copy.hero.posterAlt}
            data-hero-poster=""
            className="size-full object-cover max-md:portrait:object-[50%_8%] max-md:landscape:object-[50%_14%]"
          />
        </picture>
      </div>

      <div
        data-hero-copy=""
        className="relative lg:landscape:pt-[calc(var(--hero-h)*0.16)] lg:landscape:pb-section"
      >
        <Container className="grid grid-cols-4 gap-x-gutter md:grid-cols-8 lg:grid-cols-12">
          <div className="col-span-full -mt-8 flex flex-col rounded-xs bg-page p-[20px] shadow-card md:col-span-6 md:col-start-3 md:-mt-16 md:p-8 lg:col-span-8 lg:col-start-5 lg:landscape:col-span-6 lg:landscape:col-start-7 lg:landscape:mt-0 lg:landscape:bg-transparent lg:landscape:p-0 lg:landscape:shadow-none">
            <h1
              id="hero-title"
              className="font-display text-display text-balance"
            >
              {headline.lines.map((line, index) => (
                <Fragment key={line}>
                  {index > 0 ? " " : null}
                  {/* One line each at normal text size: the 8 px pull lets a
                      browser that sets them a little wider run into the
                      padding or gutter. Enlarged text wraps (J1). */}
                  <span className="-mr-2 block wrap-anywhere">
                    {index === italicLine ? (
                      <ItalicText text={line} italic={headline.italic} />
                    ) : (
                      line
                    )}
                  </span>
                </Fragment>
              ))}
            </h1>

            <p className="mt-5 max-w-[46ch] text-lead text-pretty max-md:order-2 md:mt-6">
              {copy.hero.lead}
            </p>

            <div
              data-hero-cta=""
              className="mt-4 flex flex-wrap items-center gap-x-6 max-md:order-1 md:mt-8 lg:landscape:min-h-12"
            >
              <ButtonLink
                href={telHref()}
                size="compact"
                icon={<Phone className="hidden [--icon:20] md:block" />}
                className={["md:min-h-12 md:px-6", ON_VIDEO_FOCUS].join(" ")}
              >
                {copy.hero.call}
              </ButtonLink>
              <a
                href={sectionHref("prices", { onHome: true })}
                data-hero-see-prices=""
                className={[
                  "inline-flex min-h-11 items-center gap-2 rounded-xs text-button text-accent underline decoration-1 underline-offset-4 hover:text-accent-hover active:text-accent-pressed",
                  "lg:landscape:text-fg lg:landscape:hover:text-fg lg:landscape:active:text-fg lg:landscape:active:opacity-80",
                  ON_VIDEO_FOCUS,
                ].join(" ")}
              >
                {copy.hero.seePrices}
                <Arrow className="hidden lg:landscape:block" />
              </a>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
