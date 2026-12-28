/**
 * The site's address, the noindex switch and the share card (N4; Tech §3;
 * AGENTS hard rule 6). The two variables are read during the build.
 */

import { copy } from "@/content/copy";
import { studio } from "@/content/studio";

/** Absolute URL of a path on this site, from `NEXT_PUBLIC_SITE_URL`. */
export function siteUrl(
  path = "/",
  origin: string | undefined = process.env.NEXT_PUBLIC_SITE_URL,
): string {
  return new URL(path, origin || "http://localhost:3000").href;
}

/**
 * Whether search engines may index the site. Only the exact string "true"
 * turns it on, so a typo or an empty variable keeps `noindex`.
 */
export function isIndexable(
  flag: string | undefined = process.env.NEXT_PUBLIC_INDEXABLE,
): boolean {
  return flag === "true";
}

/**
 * Open Graph fields shared by every page. Next fills a missing title and
 * description from the page's own, and the Twitter card from these.
 * `public/og.jpg` is made by `pnpm og`.
 */
export const shareCard = {
  type: "website",
  siteName: studio.name,
  locale: "en_IE",
  images: { url: "/og.jpg", width: 1200, height: 630, alt: copy.meta.ogAlt },
} as const;
