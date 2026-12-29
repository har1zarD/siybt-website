import { CATEGORIES, CLUBS, CONTACT, COUNTRIES, EVENT, HOTELS, PACKAGE, VENUES } from "@/lib/facts";
import { routing } from "@/i18n/routing";
import { isIndexable, localPath, pageCopy, STATIC_ROUTES } from "@/lib/seo";
import { siteOrigin } from "@/lib/site-url";

// Plain-text facts for AI search and assistants, built from the same data as the pages.
export async function GET() {
  const origin = await siteOrigin();
  const list = (items: readonly string[]) => items.map((item) => `- ${item}`).join("\n");
  const text = `# ${EVENT.name} ${EVENT.year}

> ${EVENT.name} is the ${EVENT.title.en}, a youth tournament in Sarajevo, Bosnia and Herzegovina, on ${EVENT.date.en}. Bosnian name: ${EVENT.name}, ${EVENT.title.bs}.

## Key facts
${list([
  `Dates: ${EVENT.date.en}`,
  `Main venue: ${EVENT.mainVenue}, Ilidža, Sarajevo`,
  `Size: ${EVENT.teams} teams, ${EVENT.clubs} clubs, ${EVENT.countries} countries, ${EVENT.athletes}+ athletes, ${EVENT.courts} courts`,
  `Categories (${CATEGORIES.length}): ${CATEGORIES.map((c) => `${c.name.en} (born ${c.year})`).join(", ")}`,
  `Format: at least ${EVENT.minGames} games per team, ${EVENT.quarters} x ${EVENT.quarterMinutes} minutes, ${EVENT.rules} rules`,
  `Referees: ${EVENT.referees.en}`,
  `Coverage: ${EVENT.coverage.en}`,
  `Club applications: ${EVENT.registrationOpen ? "open" : "closed"}`,
  `Organiser: ${CONTACT.organization}, founder ${CONTACT.name}`,
])}

## Halls
${list(VENUES.map((venue) => `${venue.name}: ${venue.courts.length} ${venue.courts.length === 1 ? "court" : "courts"}${venue.primary ? " (main venue)" : ""}, ${venue.address} (${venue.lat}, ${venue.lng})`))}

## Accommodation
${list([...HOTELS.map((hotel) => `${hotel.name}, ${hotel.stars} stars, ${hotel.address}`), ...PACKAGE.includes.en, PACKAGE.price.en])}

## Announced clubs
${list(COUNTRIES.map((country) => `${country.en}: ${CLUBS[country.code].join(", ")}`))}

## Contact
${list([`WhatsApp: ${CONTACT.whatsapp}`, `Phone (Bosnia and Herzegovina): ${CONTACT.phone}`, `Email: ${CONTACT.email}`, `Instagram: ${CONTACT.instagram}`])}

## Pages
${routing.locales.flatMap((lang) => STATIC_ROUTES.filter(isIndexable).map((route) => `- [${pageCopy(route, lang).title}](${origin}${localPath(route, lang)}): ${pageCopy(route, lang).description}`)).join("\n")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
