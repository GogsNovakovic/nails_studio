import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/site";

// `output: "export"` needs this on every route handler.
export const dynamic = "force-static";

/** Only pages that exist: T5.1 and T5.5 add theirs. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl("/") }];
}
