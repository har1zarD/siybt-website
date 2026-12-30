import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import type { Lang } from "@/i18n/lang";
import { routing } from "@/i18n/routing";
import { POSTS } from "@/content/blog";
import { gameCard, photoCard, teamCard } from "@/og/card";
import { CITY, GUIDE, PAGE_CARDS, albumLine, kickoff } from "@/og/copy";
import { findAlbum } from "@/lib/albums";
import { EVENT } from "@/lib/facts";
import { categoryName } from "@/lib/seo";
import { findGame, findTeam, isTeam } from "@/lib/tournament/schedule";

// The picture of a shared link, one for each address: /og/bs/page/schedule.jpg, /og/en/team/bosna-2012-a.jpg.
// Drawn at the first request and kept until the next deploy.
export const dynamic = "force-static";
export const generateStaticParams = () => [];

type Params = { lang: string; kind: string; name: string };

async function draw(lang: Lang, kind: string, name: string) {
  const { date } = EVENT;
  if (kind === "page" && `/${name}` in PAGE_CARDS) {
    return photoCard(name, PAGE_CARDS[`/${name}` as keyof typeof PAGE_CARDS][lang]);
  }
  if (kind === "post") {
    const post = POSTS.find(({ id }) => id === name);
    return post && photoCard(`post-${name}`, [post[lang].title, GUIDE[lang], ""]);
  }
  if (kind === "album") {
    const album = findAlbum(name);
    return album && photoCard(`album-${name}`, [album.name, album.date[lang], albumLine(album.photoCount, album.reelCount, lang)]);
  }
  if (kind === "team") {
    const team = findTeam(name);
    return team && teamCard(team.club, [team.club.name, categoryName(team.category, lang), `${CITY[lang]}  ·  ${date[lang]}`]);
  }
  if (kind === "match") {
    const game = findGame(name);
    if (!game) return;
    const t = await getTranslations({ locale: lang, namespace: "schedule" });
    const [home, away] = game.sides;
    const label = kickoff(EVENT.days[game.day], game.time, lang);
    const category = categoryName(game.category, lang);
    if (isTeam(home) && isTeam(away)) return gameCard([home.club, away.club], label, `${category}  ·  ${game.court}`);
const place = game.groups.length === 1 ? `${game.court}  ·  ${t("group", { group: game.groups[0] })}` : game.court;
    return photoCard(game.category.endsWith("F") ? "game-girls" : "game", [`${t(`stages.${game.stage}`)}\n${category}`, label, place]);
  }
}

export async function GET(_: Request, { params }: { params: Promise<Params> }) {
  const { lang, kind, name } = await params;
  const card = hasLocale(routing.locales, lang) && name.endsWith(".jpg") && await draw(lang, kind, name.slice(0, -4));
  if (!card) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(card), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" },
  });
}
