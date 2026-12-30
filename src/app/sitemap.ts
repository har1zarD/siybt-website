import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { TOURNAMENT_ALBUMS } from "@/lib/albums";
import { albumUrls, isIndexable, languageUrls, STATIC_ROUTES } from "@/lib/seo";
import { siteOrigin } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await siteOrigin();
  const pages = [
    ...STATIC_ROUTES.filter(isIndexable).map((route) => languageUrls(route, origin)),
    ...TOURNAMENT_ALBUMS.map((album) => albumUrls(album.slug, origin)),
  ];
  return pages.flatMap((languages) => {
    return routing.locales.map((locale) => ({ url: languages[locale], alternates: { languages } }));
  });
}
