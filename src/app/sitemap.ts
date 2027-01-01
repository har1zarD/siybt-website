import type { MetadataRoute } from "next";
import { POSTS } from "@/content/blog";
import { routing } from "@/i18n/routing";
import { TOURNAMENT_ALBUMS } from "@/lib/albums";
import { PAGES_UPDATED } from "@/lib/facts";
import { albumUrls, detailUrls, inSitemap, languageUrls, postUrls, STATIC_ROUTES } from "@/lib/seo";
import { siteOrigin } from "@/lib/site-url";
import { GAMES, isTeam, TEAMS } from "@/lib/tournament/schedule";

type Entry = { languages: ReturnType<typeof languageUrls>; lastModified?: string; images?: string[] };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await siteOrigin();
  const entries: Entry[] = [
    ...STATIC_ROUTES.filter(inSitemap).map((route) => ({ languages: languageUrls(route, origin), lastModified: PAGES_UPDATED })),
    ...POSTS.map((post) => ({ languages: postUrls(post, origin), lastModified: post.updated ?? post.published, images: [origin + post.image] })),
    ...TOURNAMENT_ALBUMS.map((album) => ({ languages: albumUrls(album.slug, origin), lastModified: PAGES_UPDATED, images: [origin + album.cover.src.split("?")[0]] })),
    ...TEAMS.map((team) => ({ languages: detailUrls("/live/team/[id]", team.id, origin), lastModified: PAGES_UPDATED })),
    // Placement games follow once both teams are known, as in gameMetadata.
    ...GAMES.filter(({ sides }) => sides.every(isTeam)).map((game) => ({ languages: detailUrls("/live/match/[id]", game.id, origin), lastModified: PAGES_UPDATED })),
  ];
  return entries.flatMap(({ languages, ...entry }) =>
    routing.locales.map((locale) => ({ url: languages[locale], ...entry, alternates: { languages } }))
  );
}
