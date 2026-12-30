import type { Metadata } from "next";
import { langOf, type Lang } from "@/i18n/lang";
import { routing, type AppPathname } from "@/i18n/routing";
import { CLUBS, CLUBS_WITHOUT_COUNTRY, CONTACT, COUNTRIES, EVENT, LOGOS, VENUES } from "@/lib/facts";
import type { TournamentAlbum } from "@/lib/albums";
import { siteOrigin } from "@/lib/site-url";
import { RESULTS } from "@/lib/tournament/results";
import { GAMES } from "@/lib/tournament/schedule";

export type StaticRoute = Exclude<AppPathname, `${string}[${string}`>;

// Live and results have nothing to find until the first score is in.
const HAS_RESULTS = Object.keys(RESULTS).length > 0;
const RESULT_ROUTES: readonly StaticRoute[] = ["/live", "/results"];
export const isIndexable = (route: StaticRoute) => route !== "/qr" && (HAS_RESULTS || !RESULT_ROUTES.includes(route));

export { langOf, type Lang };

const { teams, clubs, countries, athletes, courts, date, name, year, minGames } = EVENT;

const PAGES: Record<StaticRoute, Record<Lang, { title: string; description: string }>> = {
  "/": {
    en: { title: `${CONTACT.organization} | Youth basketball tournaments in Sarajevo`, description: `${CONTACT.organization} runs international youth basketball tournaments in Sarajevo. Now: ${name} ${year}, ${teams} teams from ${countries} countries, ${date.en}.` },
    bs: { title: `${CONTACT.organization} | Omladinski košarkaški turniri u Sarajevu`, description: `${CONTACT.organization} organizuje međunarodne omladinske košarkaške turnire u Sarajevu. Aktuelni turnir je ${name} ${year}: ${teams} ekipa iz ${countries} zemalja, ${date.bs}` },
    tr: { title: `${CONTACT.organization} | Saraybosna'da altyapı basketbol turnuvaları`, description: `${CONTACT.organization}, Saraybosna'da uluslararası altyapı basketbol turnuvaları düzenliyor. Güncel turnuva ${name} ${year}: ${countries} ülkeden ${teams} takım, ${date.tr}.` },
  },
  "/tournament": {
    en: { title: "Tournament guide: categories, format and rules", description: `Boys U11 to U18, girls U14 and U15, at least ${minGames} games per team and FIBA rules. Everything clubs need to know about ${name}, ${date.en}.` },
    bs: { title: "Vodič kroz turnir: kategorije, format i pravila", description: `Dječaci U11 do U18, djevojčice U14 i U15, najmanje ${minGames} utakmice po ekipi i FIBA pravila. Sve za klubove: ${name}, ${date.bs}` },
    tr: { title: "Turnuva rehberi: kategoriler, format ve kurallar", description: `Erkekler U11–U18, kızlar U14 ve U15, takım başına en az ${minGames} maç ve FIBA kuralları. Kulüpler için her şey: ${name}, ${date.tr}.` },
  },
  "/teams": {
    en: { title: `Clubs from ${countries} countries`, description: `See the ${clubs} basketball clubs announced for ${name} in Sarajevo, ${date.en}, listed by country.` },
    bs: { title: `Klubovi iz ${countries} zemalja`, description: `Pogledajte ${clubs} košarkaških klubova najavljenih za ${name} u Sarajevu, po zemljama. Turnir se igra ${date.bs}` },
    tr: { title: `${countries} ülkeden kulüpler`, description: `${name} için açıklanan ${clubs} basketbol kulübünü ülkelere göre inceleyin. Saraybosna, ${date.tr}.` },
  },
  "/schedule": {
    en: { title: "Game schedule", description: `All ${GAMES.length} games of ${name} with times and courts, by category, day and club. ${date.en}, Sarajevo.` },
    bs: { title: "Raspored utakmica", description: `Svih ${GAMES.length} utakmica turnira ${name} s terminima i terenima, po kategorijama, danima i klubovima. Sarajevo, ${date.bs}` },
    tr: { title: "Maç programı", description: `${name} turnuvasının ${GAMES.length} maçının tamamı: saatler ve sahalar, kategoriye, güne ve kulübe göre. Saraybosna, ${date.tr}.` },
  },
  "/live": {
    en: { title: "Live: games on court now", description: `See which ${name} games are on court now and which come next, on all ${courts} courts in Sarajevo.` },
    bs: { title: "Uživo: utakmice na terenu", description: `Pogledajte koje se utakmice turnira ${name} trenutno igraju i koje slijede, na svih ${courts} terena u Sarajevu.` },
    tr: { title: "Canlı: şu an sahadaki maçlar", description: `Saraybosna'daki ${courts} sahada şu an oynanan ve sıradaki ${name} maçlarını görün.` },
  },
  "/results": {
    en: { title: "Results and group standings", description: `Final scores, group standings and placement games of ${name} ${year}.` },
    bs: { title: "Rezultati i poredak u grupama", description: `Konačni rezultati, poredak u grupama i utakmice za plasman na turniru ${name} ${year}.` },
    tr: { title: "Sonuçlar ve grup puan durumu", description: `${name} ${year}: maç sonuçları, grup puan durumları ve sıralama maçları.` },
  },
  "/venues": {
    en: { title: "Basketball halls in Sarajevo", description: `${name} is played on ${courts} courts in Sarajevo, with three at Hotel Hills. Find each hall on the map and get directions.` },
    bs: { title: "Dvorane u Sarajevu", description: `${name} se igra na ${courts} terena u Sarajevu, od kojih su tri u Hotelu Hills. Pronađite svaku dvoranu na mapi i upute za dolazak.` },
    tr: { title: "Saraybosna'daki basketbol salonları", description: `${name}, üçü Hotel Hills'te olmak üzere Saraybosna'da ${courts} sahada oynanıyor. Her salonu haritada bulun ve yol tarifi alın.` },
  },
  "/stay": {
    en: { title: "Team hotels and full board", description: `Stay at Hotel Hills (5 stars) or Hotel Hollywood (4 stars) during ${name}. Full board, airport transfers and pools included. Price on request.` },
    bs: { title: "Hoteli i puni pansion za ekipe", description: `Smještaj u Hotelu Hills (5 zvjezdica) ili Hotelu Hollywood (4 zvjezdice) tokom turnira ${name}. Puni pansion, transfer s aerodroma i bazeni. Cijena na upit.` },
    tr: { title: "Takım otelleri ve tam pansiyon", description: `${name} süresince Hotel Hills (5 yıldız) veya Hotel Hollywood'da (4 yıldız) konaklama. Tam pansiyon, havalimanı transferi ve havuz dahil. Fiyat için iletişime geçin.` },
  },
  "/family": {
    en: { title: "Family package for parents", description: `Watch your child play at ${name} in Sarajevo, ${date.en}. Ask about rooms, games and city visits for families.` },
    bs: { title: "Porodični paket za roditelje", description: `Gledajte svoje dijete na turniru ${name} u Sarajevu, ${date.bs} Pošaljite upit za smještaj, utakmice i obilazak grada.` },
    tr: { title: "Veliler için aile paketi", description: `Çocuğunuzu Saraybosna'da ${name} turnuvasında izleyin, ${date.tr}. Aileler için konaklama, maçlar ve şehir turu hakkında bilgi alın.` },
  },
  "/sponsors": {
    en: { title: "Become a partner", description: `Support ${teams} youth basketball teams and ${athletes}+ athletes in Sarajevo. See how your company can partner with ${name}.` },
    bs: { title: "Postanite partner turnira", description: `Podržite ${teams} omladinskih ekipa i ${athletes}+ sportista u Sarajevu. Pogledajte kako vaša firma može postati partner turnira ${name}.` },
    tr: { title: "Turnuvanın partneri olun", description: `Saraybosna'da ${teams} altyapı takımına ve ${athletes}+ sporcuya destek olun. Şirketiniz ${name} partneri nasıl olur, inceleyin.` },
  },
  "/gallery": {
    en: { title: "Photo gallery", description: `Photos of games, teams and celebrations from youth basketball in Sarajevo, home of ${name}.` },
    bs: { title: "Galerija fotografija", description: `Fotografije utakmica, ekipa i slavlja s omladinske košarke u Sarajevu, domaćinu turnira ${name}.` },
    tr: { title: "Fotoğraf galerisi", description: `${name} turnuvasının ev sahibi Saraybosna'dan maç, takım ve kutlama fotoğrafları.` },
  },
  "/register": {
    en: { title: "Club applications are closed", description: `Applications for ${name}, ${date.en}, are closed. Contact BT Organization by WhatsApp or email with questions about participation.` },
    bs: { title: "Prijave klubova su zatvorene", description: `Prijave za ${name} su zatvorene. Za pitanja o učešću javite se BT Organization putem WhatsAppa ili emaila.` },
    tr: { title: "Kulüp başvuruları kapandı", description: `${name} başvuruları kapandı. Katılımla ilgili sorularınız için BT Organization'a WhatsApp veya e-posta ile ulaşın.` },
  },
  "/contact": {
    en: { title: "Contact the organiser", description: `Contact BT Organization, organiser of ${name} in Sarajevo: WhatsApp ${CONTACT.whatsapp}, ${CONTACT.email}.` },
    bs: { title: "Kontakt organizatora", description: `Kontaktirajte BT Organization, organizatora turnira ${name} u Sarajevu: WhatsApp ${CONTACT.whatsapp}, ${CONTACT.email}.` },
    tr: { title: "Organizatörle iletişim", description: `Saraybosna'daki ${name} turnuvasının organizatörü BT Organization ile iletişime geçin: WhatsApp ${CONTACT.whatsapp}, ${CONTACT.email}.` },
  },
  "/qr": {
    en: { title: "Printable QR poster", description: `Print the QR code that opens the ${name} live page and schedule.` },
    bs: { title: "QR plakat za štampu", description: `Odštampajte QR kod koji otvara utakmice uživo i raspored turnira ${name}.` },
    tr: { title: "Yazdırılabilir QR afişi", description: `${name} canlı maçlarını ve programını açan QR kodunu yazdırın.` },
  },
};

// These pages are about the organiser, all others about this year's tournament.
const ORGANISER_ROUTES: readonly StaticRoute[] = ["/gallery", "/contact"];

export const STATIC_ROUTES = Object.keys(PAGES) as StaticRoute[];

export function localPath(route: StaticRoute, lang: Lang) {
  const entry = routing.pathnames[route];
  const path = typeof entry === "string" ? entry : entry[lang];
  if (lang === routing.defaultLocale) return path;
  return path === "/" ? `/${lang}` : `/${lang}${path}`;
}

export const languageUrls = (route: StaticRoute, origin: string) => ({
  ...(Object.fromEntries(routing.locales.map((lang) => [lang, origin + localPath(route, lang)])) as Record<Lang, string>),
  "x-default": origin + localPath(route, routing.defaultLocale),
});

const albumPath = (slug: string, lang: Lang) => `${localPath("/gallery", lang)}/${slug}`;

export const albumUrls = (slug: string, origin: string) => ({
  ...(Object.fromEntries(routing.locales.map((lang) => [lang, origin + albumPath(slug, lang)])) as Record<Lang, string>),
  "x-default": origin + albumPath(slug, routing.defaultLocale),
});

export async function albumMetadata(album: TournamentAlbum, locale: string): Promise<Metadata> {
  const lang = langOf(locale);
  const origin = await siteOrigin();
  const title = `${album.name}, ${album.date[lang]} | ${CONTACT.organization}`;
  const description = album.story[lang];
  const url = origin + albumPath(album.slug, lang);
  const image = { url: origin + album.cover.src, width: album.cover.width, height: album.cover.height, alt: album.cover.caption[lang] };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: albumUrls(album.slug, origin) },
    robots: { index: true, follow: true, "max-image-preview": "large" },
    openGraph: { type: "website", siteName: CONTACT.organization, title, description, url, locale: { en: "en_GB", bs: "bs_BA", tr: "tr_TR" }[lang], images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export const pageCopy = (route: StaticRoute, lang: Lang) => PAGES[route][lang];

export async function pageMetadata(route: StaticRoute, locale: string): Promise<Metadata> {
  const lang = langOf(locale);
  const origin = await siteOrigin();
  const { title, description } = PAGES[route][lang];
  const fullTitle = route === "/" ? title : `${title} | ${ORGANISER_ROUTES.includes(route) ? CONTACT.organization : `${name} ${year}`}`;
  const url = origin + localPath(route, lang);
  const image = { url: `${origin}/og/${lang}.jpg`, width: 1200, height: 630, alt: `${name} ${year}, ${date[lang]}` };
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url, languages: languageUrls(route, origin) },
    robots: isIndexable(route) ? { index: true, follow: true, "max-image-preview": "large" } : { index: false, follow: true },
    openGraph: { type: "website", siteName: CONTACT.organization, title: fullTitle, description, url, locale: { en: "en_GB", bs: "bs_BA", tr: "tr_TR" }[lang], images: [image] },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image.url] },
  };
}

export async function eventJsonLd(locale: string) {
  const lang = langOf(locale);
  const origin = await siteOrigin();
  const organizer = { "@id": `${origin}/#organizer` };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${origin}/#organizer`,
        name: CONTACT.organization,
        logo: origin + LOGOS.bt,
        founder: { "@type": "Person", name: CONTACT.name },
        email: CONTACT.email,
        telephone: CONTACT.whatsapp.replaceAll(" ", ""),
        sameAs: [CONTACT.instagram, CONTACT.facebook],
      },
      { "@type": "WebSite", "@id": `${origin}/#website`, name: CONTACT.organization, alternateName: `${name} ${year}`, url: origin, inLanguage: routing.locales, publisher: organizer },
      {
        "@type": "SportsEvent",
        "@id": `${origin}/#event`,
        name: `${name} ${year}`,
        alternateName: Object.values(EVENT.title),
        description: PAGES["/tournament"][lang].description,
        url: origin + localPath("/tournament", lang),
        image: [`${origin}/og/${lang}.webp`, origin + LOGOS.crest],
        startDate: EVENT.start.slice(0, 10),
        endDate: EVENT.endDate,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        sport: "Basketball",
        organizer,
        location: VENUES.map((venue) => ({
          "@type": "SportsActivityLocation",
          name: venue.name,
          address: { "@type": "PostalAddress", streetAddress: venue.address.split(",")[0], addressLocality: "Sarajevo", addressCountry: "BA" },
          geo: { "@type": "GeoCoordinates", latitude: venue.lat, longitude: venue.lng },
        })),
        competitor: [
          ...COUNTRIES.flatMap((country) =>
            CLUBS[country.code].map((club) => ({ "@type": "SportsTeam", name: club, sport: "Basketball", location: { "@type": "Country", name: country[lang] } }))
          ),
          ...CLUBS_WITHOUT_COUNTRY.map((club) => ({ "@type": "SportsTeam", name: club, sport: "Basketball" })),
        ],
      },
    ],
  };
}

export const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
