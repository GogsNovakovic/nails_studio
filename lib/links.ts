/**
 * Link targets shared by the header, the footer and the bottom bar
 * (F2.1; Tech §2; PRD §10, 17 Dec, D10 and D19).
 *
 * Pure: hrefs only, no React and no class names (Tailwind does not scan
 * `lib/`, PRD §10, 15 Dec).
 */

import type { SectionId } from "@/content/copy";
import { studio } from "@/content/studio";

/** The `tel:` target for every Call: the E.164 number from `content/studio.ts` (F2.1). */
export function telHref(): `tel:${typeof studio.phoneE164}` {
  return `tel:${studio.phoneE164}`;
}

/**
 * Goran's portfolio link, or null while `studio.portfolioUrl` is not an
 * absolute https URL (it is `TODO(link)` until he supplies it). The footer
 * renders the link only when this is not null (D10).
 */
export function portfolioHref(
  url: string = studio.portfolioUrl,
): string | null {
  const trimmed = url.trim();
  let parsed: URL;
  try {
    // For https, the parser throws on an empty host, so no host check is needed.
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  return parsed.protocol === "https:" ? trimmed : null;
}

/**
 * The href of a page section: `#id` on the home page, `/#id` on any other
 * route (404, `/styleguide`, `/case-study`), so the anchor leads home first.
 */
export function sectionHref(
  id: SectionId,
  { onHome }: { readonly onHome: boolean },
): `#${SectionId}` | `/#${SectionId}` {
  return onHome ? `#${id}` : `/#${id}`;
}
