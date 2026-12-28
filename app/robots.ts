import type { MetadataRoute } from "next";

import { isIndexable, siteUrl } from "@/lib/site";

// `output: "export"` needs this on every route handler.
export const dynamic = "force-static";

/**
 * Crawling is always allowed: a closed robots.txt would hide the `noindex` tag
 * and the share image from the services that read them (J18). The layout's
 * `noindex` keeps the site out of search. The sitemap is named only once
 * `NEXT_PUBLIC_INDEXABLE` is "true".
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: isIndexable() ? siteUrl("/sitemap.xml") : undefined,
  };
}
