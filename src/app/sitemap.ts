import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { isIndexable, languageUrls, STATIC_ROUTES } from "@/lib/seo";
import { siteOrigin } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await siteOrigin();
  return STATIC_ROUTES.filter(isIndexable).flatMap((route) => {
    const languages = languageUrls(route, origin);
    return routing.locales.map((locale) => ({ url: languages[locale], alternates: { languages } }));
  });
}
