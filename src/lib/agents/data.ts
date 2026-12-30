import { POSTS } from "@/content/blog";
import { routing } from "@/i18n/routing";
import type { Lang } from "@/i18n/lang";
import { ANNOUNCED_CLUBS, normalize } from "@/lib/data";
import { CATEGORIES, CONTACT, EVENT, STREAMED, VENUES } from "@/lib/facts";
import { detailUrls, inSitemap, languageUrls, pageCopy, postUrls, STATIC_ROUTES } from "@/lib/seo";
import { LIVE, RESULTS } from "@/lib/tournament/results";
import { GAMES, isTeam, TEAMS } from "@/lib/tournament/schedule";
import type { Day, Side } from "@/lib/tournament/types";
import en from "../../../messages/en.json";
import bs from "../../../messages/bs.json";
import tr from "../../../messages/tr.json";

// Public tournament data for programs: the API under /api/v1, the MCP server and the site search.

const faqs = { en: en.tournament.faq, bs: bs.tournament.faq, tr: tr.tournament.faq };
export const faqsIn = (lang: Lang) => ([1, 2, 3, 4] as const).map((n) => ({ q: faqs[lang][`q${n}`], a: faqs[lang][`a${n}`] }));

const DATE: Record<Day, string> = { thu: "2027-01-21", fri: "2027-01-22", sat: "2027-01-23", sun: "2027-01-24" };

const sideName = (side: Side) => isTeam(side) ? side.club.name
  : "group" in side ? `${side.rank}. in group ${side.group}`
  : `${side.won ? "Winner" : "Loser"} of semifinal ${side.semifinal}`;

export const tournament = (origin: string) => ({
  organiser: CONTACT.organization,
  name: EVENT.title.en,
  startDate: EVENT.start.slice(0, 10),
  endDate: EVENT.endDate,
  timeZone: EVENT.timeZone,
  city: "Sarajevo",
  country: "Bosnia and Herzegovina",
  mainVenue: EVENT.mainVenue,
  teams: EVENT.teams,
  clubs: EVENT.clubs,
  countries: EVENT.countries,
  courts: EVENT.courts,
  games: GAMES.length,
  minimumGamesPerTeam: EVENT.minGames,
  rules: EVENT.rules,
  clubApplications: EVENT.registrationOpen ? "open" : "closed",
  categories: CATEGORIES.map(({ code, name, year }) => ({ code, name: name.en, birthYear: year })),
  contact: { whatsapp: CONTACT.whatsapp, phone: CONTACT.phone, email: CONTACT.email, instagram: CONTACT.instagram },
  url: languageUrls("/tournament", origin).en,
});

export type GameFilter = { club?: string; category?: string; day?: string; court?: string };

export function games(origin: string, { club, category, day, court }: GameFilter) {
  const has = (text: string, part?: string) => !part || normalize(text).includes(normalize(part));
  return GAMES
    .filter((game) => (!day || game.day === day || DATE[game.day] === day)
      && (!category || normalize(game.category) === normalize(category))
      && has(game.court, court)
      && (!club || game.sides.some((side) => isTeam(side) && has(side.club.name, club))))
    .map((game) => {
      const final = RESULTS[game.id];
      const live = LIVE[game.id];
      return {
        id: game.id, date: DATE[game.day], time: game.time, start: new Date(game.start).toISOString(), court: game.court,
        category: game.category, groups: game.groups, stage: game.stage, home: sideName(game.sides[0]), away: sideName(game.sides[1]),
        status: final ? "final" : live ? "live" : "scheduled", score: final ?? live?.score ?? null,
        streamed: STREAMED.includes(game.court), url: detailUrls("/live/match/[id]", game.id, origin).en,
      };
    });
}

export function clubs(origin: string, query?: string) {
  return ANNOUNCED_CLUBS
    .filter(({ name, country }) => !query || normalize(`${name} ${country?.en ?? ""}`).includes(normalize(query)))
    .map(({ name, country, crest }) => ({
      name, country: country?.en ?? null,
      teams: TEAMS.filter((team) => team.club.crest === crest).map((team) => ({
        category: team.category, group: team.group, scheduleName: team.club.name, url: detailUrls("/live/team/[id]", team.id, origin).en,
      })),
    }));
}

export const venues = () => VENUES.map(({ name, address, courts, lat, lng, primary }) => ({
  name, address, courts, latitude: lat, longitude: lng, main: Boolean(primary),
  directions: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
}));

export type Hit = { title: string; description: string; url: string };
type Entry = { title: string; description: string; text: string; url: string };

const entries = (origin: string): Entry[] => routing.locales.flatMap((lang) => [
  ...STATIC_ROUTES.filter(inSitemap).map((route) => ({ ...pageCopy(route, lang), text: "", url: languageUrls(route, origin)[lang] })),
  ...POSTS.map((post) => ({ title: post[lang].title, description: post[lang].description, text: post[lang].body, url: postUrls(post, origin)[lang] })),
  ...faqsIn(lang).map(({ q, a }) => ({ title: q, description: a, text: "", url: languageUrls("/tournament", origin)[lang] })),
  ...TEAMS.map((team) => {
    const club = ANNOUNCED_CLUBS.find(({ crest }) => crest === team.club.crest);
    return {
      title: `${team.club.name}, ${CATEGORIES.find(({ code }) => code === team.category)!.name[lang]}`,
      description: [club?.name, club?.country?.[lang], team.group].filter(Boolean).join(" · "), text: "",
      url: detailUrls("/live/team/[id]", team.id, origin)[lang],
    };
  }),
]);

const STOP = new Set("a an and are at by for from how i in is it of on or the to what when where which who with je se u i na za od do su kako kada gdje koji ko ve ile bir ne".split(" "));

/** Words in the title weigh most, then the description, then the text. */
export function search(origin: string, query: string, limit = 10): Hit[] {
  const words = [...new Set(normalize(query).split(/[^\p{L}\p{N}]+/u))].filter((word) => word.length > 1 && !STOP.has(word)).slice(0, 12);
  if (!words.length) return [];
  return entries(origin)
    .map((entry) => {
      const [title, description, text] = [entry.title, entry.description, entry.text].map(normalize);
      const found = words.map((word) => (title.includes(word) ? 6 : 0) + (description.includes(word) ? 3 : 0) + (text.includes(word) ? 1 : 0));
      const matched = found.filter(Boolean).length;
      return { entry, score: found.reduce((sum, value) => sum + value, 0) * (matched / words.length) };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ entry: { title, description, url } }) => ({ title, description, url }));
}
