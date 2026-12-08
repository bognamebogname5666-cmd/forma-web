import type { MetadataRoute } from "next";
import { locales } from "./copy";
import { alternateUrls, localeUrl } from "./site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return locales.map(locale => ({
    url: localeUrl(locale),
    alternates: { languages: alternateUrls },
  }));
}
