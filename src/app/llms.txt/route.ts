import { CATEGORIES, CLUBS, CLUBS_WITHOUT_COUNTRY, CONTACT, COUNTRIES, EDITIONS, EVENT, HOTELS, PACKAGE, VENUES } from "@/lib/facts";
import { POSTS } from "@/content/blog";
import { faqsFor } from "@/content/faq";
import { routing } from "@/i18n/routing";
import { feedUrl, inSitemap, localPath, pageCopy, postUrls, STATIC_ROUTES } from "@/lib/seo";
import { siteOrigin } from "@/lib/site-url";

// Plain-text facts for AI search and assistants, built from the same data as the pages.
export async function GET() {
  const origin = await siteOrigin();
  const list = (items: readonly string[]) => items.map((item) => `- ${item}`).join("\n");
  const text = `# ${CONTACT.organization}

> ${CONTACT.organization} runs international youth basketball tournaments in Sarajevo, Bosnia and Herzegovina. The current one is played on ${EVENT.date.en}.

The current tournament is the ${EVENT.title.en} (Bosnian: ${EVENT.title.bs}). The full text of the guides is in ${origin}/llms-full.txt.

## Key facts
${list([
  `Dates: ${EVENT.date.en}`,
  `Main venue: ${EVENT.mainVenue}, Ilidža, Sarajevo`,
  `Size: ${EVENT.teams} teams, ${EVENT.clubs} clubs, ${EVENT.countries} countries, ${EVENT.athletes}+ athletes, ${EVENT.courts} courts`,
  `Categories (${CATEGORIES.length}): ${CATEGORIES.map((c) => `${c.name.en} (born ${c.year})`).join(", ")}`,
  `Format: at least ${EVENT.minGames} games per team, ${EVENT.quarters} x ${EVENT.quarterMinutes} minutes, ${EVENT.rules} rules`,
  `Referees: ${EVENT.referees.en}`,
  `Coverage: ${EVENT.coverage.en}`,
  "Spectators: entry to all games is free for everyone",
  `Club applications: ${EVENT.registrationOpen ? "open" : "closed"}`,
  `Organiser: ${CONTACT.organization}, founder ${CONTACT.name}`,
])}

## Common questions
${list(faqsFor("/", "en").map(({ q, a }) => `${q} ${a}`))}

## Halls
${list(VENUES.map((venue) => `${venue.name}: ${venue.courts.length} ${venue.courts.length === 1 ? "court" : "courts"}${venue.primary ? " (main venue)" : ""}, ${venue.address} (${venue.lat}, ${venue.lng})`))}

## Accommodation
${list([...HOTELS.map((hotel) => `${hotel.name}, ${hotel.stars} stars, ${hotel.address}`), ...PACKAGE.includes.en, PACKAGE.price.en])}

## Clubs
${list([...COUNTRIES.map((country) => `${country.en}: ${CLUBS[country.code].join(", ")}`), ...CLUBS_WITHOUT_COUNTRY])}

## Earlier tournaments
${list(EDITIONS.map((edition) => `${edition.name}, ${edition.date.en}: ${edition.note.en}`))}

## Contact
${list([`WhatsApp: ${CONTACT.whatsapp}`, `Phone (Bosnia and Herzegovina): ${CONTACT.phone}`, `Email: ${CONTACT.email}`, `Instagram: ${CONTACT.instagram}`])}

## Data for programs
Public and read only, no key needed. Any page is also available as Markdown: add \`.md\` to its address (\`/index.md\` for the home page) or send the header \`Accept: text/markdown\`.
${list([`API description: ${origin}/openapi.json`, `Games: ${origin}/api/v1/games?club=Bosna&category=U14&day=sat`, `Clubs: ${origin}/api/v1/clubs`, `Courts: ${origin}/api/v1/venues`, `Search: ${origin}/.well-known/search?q={query}`, `MCP server: ${origin}/mcp`, `RSS of the guides: ${routing.locales.map((lang) => feedUrl(lang, origin)).join(", ")}`])}

## Guides
${routing.locales.flatMap((lang) => POSTS.map((post) => `- [${post[lang].title}](${postUrls(post, origin)[lang]}): ${post[lang].description}`)).join("\n")}

## Pages
${routing.locales.flatMap((lang) => STATIC_ROUTES.filter(inSitemap).map((route) => `- [${pageCopy(route, lang).title}](${origin}${localPath(route, lang)}): ${pageCopy(route, lang).description}`)).join("\n")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
