import type { Metadata } from "next";
import { langOf, type Lang } from "@/i18n/lang";
import { routing, type AppPathname } from "@/i18n/routing";
import { CLUBS, CONTACT, COUNTRIES, EVENT, VENUES } from "@/lib/facts";
import { siteOrigin } from "@/lib/site-url";

export type StaticRoute = Exclude<AppPathname, `${string}[${string}`>;

// Fixtures and scores are still fictional. Set to false once real ones are published.
export const DEMO_DATA = true;
const DEMO_ROUTES: readonly StaticRoute[] = ["/live", "/results", "/schedule"];
export const isIndexable = (route: StaticRoute) => route !== "/qr" && !(DEMO_DATA && DEMO_ROUTES.includes(route));

export { langOf, type Lang };

const { teams, clubs, countries, athletes, courts, date, name, year, minGames } = EVENT;

const PAGES: Record<StaticRoute, Record<Lang, { title: string; description: string }>> = {
  "/": {
    en: {
      title: `${name} ${year} | ${EVENT.title.en}`,
      description: `${name}, the ${EVENT.title.en}, brings ${teams}+ youth teams from ${countries} countries to Sarajevo on ${date.en}. U11 to U18, boys and girls.`,
    },
    bs: {
      title: `${name} ${year} | ${EVENT.title.bs}`,
      description: `${name}, ${EVENT.title.bs}, okuplja ${teams}+ omladinskih ekipa iz ${countries} zemalja u Sarajevu, ${date.bs} U11 do U18, dječaci i djevojčice.`,
    },
    tr: { title: `${name} ${year} | ${EVENT.title.tr}`, description: `${name}, ${EVENT.title.tr}, ${date.tr} tarihlerinde ${countries} ülkeden ${teams}+ altyapı takımını Saraybosna'da buluşturuyor. U11–U18, erkekler ve kızlar.` },
  },
  "/tournament": {
    en: { title: "Tournament guide: categories, format and rules", description: `Categories U11 to U18 for boys and girls, at least ${minGames} games per team and FIBA rules. Everything clubs need to know about ${name}, ${date.en}.` },
    bs: { title: "Vodič kroz turnir: kategorije, format i pravila", description: `Kategorije U11 do U18 za dječake i djevojčice, najmanje ${minGames} utakmice po ekipi i FIBA pravila. Sve za klubove: ${name}, ${date.bs}` },
    tr: { title: "Turnuva rehberi: kategoriler, format ve kurallar", description: `Erkekler ve kızlar için U11–U18 kategorileri, takım başına en az ${minGames} maç ve FIBA kuralları. Kulüpler için her şey: ${name}, ${date.tr}.` },
  },
  "/teams": {
    en: { title: `Clubs from ${countries} countries`, description: `See the ${clubs} basketball clubs announced for ${name} in Sarajevo, ${date.en}, listed by country.` },
    bs: { title: `Klubovi iz ${countries} zemalja`, description: `Pogledajte ${clubs} košarkaških klubova najavljenih za ${name} u Sarajevu, po zemljama. Turnir se igra ${date.bs}` },
    tr: { title: `${countries} ülkeden kulüpler`, description: `${name} için açıklanan ${clubs} basketbol kulübünü ülkelere göre inceleyin. Saraybosna, ${date.tr}.` },
  },
  "/schedule": {
    en: { title: "Game schedule", description: `Game schedule for ${name} by day, category and hall, ${date.en} in Sarajevo.` },
    bs: { title: "Raspored utakmica", description: `Raspored utakmica turnira ${name} po danima, kategorijama i dvoranama. Sarajevo, ${date.bs}` },
    tr: { title: "Maç programı", description: `${name} maç programı: gün, kategori ve salona göre. Saraybosna, ${date.tr}.` },
  },
  "/live": {
    en: { title: "Live scores", description: `Live scores, statistics and play by play from ${name} in Sarajevo.` },
    bs: { title: "Rezultati uživo", description: `Rezultati uživo, statistika i tok utakmica s turnira ${name} u Sarajevu.` },
    tr: { title: "Canlı skorlar", description: `Saraybosna'daki ${name} turnuvasından canlı skorlar, istatistikler ve maç akışı.` },
  },
  "/results": {
    en: { title: "Results, standings and top scorers", description: `Final scores, group standings, knockout games and top scorers of ${name} ${year}.` },
    bs: { title: "Rezultati, poredak i najbolji strijelci", description: `Konačni rezultati, poredak u grupama, eliminacije i najbolji strijelci turnira ${name} ${year}.` },
    tr: { title: "Sonuçlar, puan durumu ve sayı kralları", description: `${name} ${year}: maç sonuçları, grup puan durumları, eleme maçları ve en skorer oyuncular.` },
  },
  "/venues": {
    en: { title: "Basketball halls in Sarajevo", description: `${name} is played on ${courts} courts in Sarajevo, with four at Hotel Hills. Find each hall on the map and get directions.` },
    bs: { title: "Dvorane u Sarajevu", description: `${name} se igra na ${courts} terena u Sarajevu, od kojih su četiri u Hotelu Hills. Pronađite svaku dvoranu na mapi i upute za dolazak.` },
    tr: { title: "Saraybosna'daki basketbol salonları", description: `${name}, dördü Hotel Hills'te olmak üzere Saraybosna'da ${courts} sahada oynanıyor. Her salonu haritada bulun ve yol tarifi alın.` },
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
    en: { title: "Become a partner", description: `Support ${teams}+ youth basketball teams and ${athletes}+ athletes in Sarajevo. See how your company can partner with ${name}.` },
    bs: { title: "Postanite partner turnira", description: `Podržite ${teams}+ omladinskih ekipa i ${athletes}+ sportista u Sarajevu. Pogledajte kako vaša firma može postati partner turnira ${name}.` },
    tr: { title: "Turnuvanın partneri olun", description: `Saraybosna'da ${teams}+ altyapı takımına ve ${athletes}+ sporcuya destek olun. Şirketiniz ${name} partneri nasıl olur, inceleyin.` },
  },
  "/media": {
    en: { title: "Media centre, photos and accreditation", description: `Photos, logos, live stream information and press accreditation for ${name} ${year}.` },
    bs: { title: "Medija centar, fotografije i akreditacije", description: `Fotografije, logotipi, informacije o prijenosu i akreditacije za novinare za ${name} ${year}.` },
    tr: { title: "Medya merkezi, fotoğraflar ve akreditasyon", description: `${name} ${year} için fotoğraflar, logolar, canlı yayın bilgileri ve basın akreditasyonu.` },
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
    en: { title: "Printable QR poster", description: `Print the QR code that opens ${name} live scores and schedule.` },
    bs: { title: "QR plakat za štampu", description: `Odštampajte QR kod koji otvara rezultate i raspored turnira ${name}.` },
    tr: { title: "Yazdırılabilir QR afişi", description: `${name} canlı skorlarını ve programını açan QR kodunu yazdırın.` },
  },
};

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

export const pageCopy = (route: StaticRoute, lang: Lang) => PAGES[route][lang];

export async function pageMetadata(route: StaticRoute, locale: string): Promise<Metadata> {
  const lang = langOf(locale);
  const origin = await siteOrigin();
  const { title, description } = PAGES[route][lang];
  const fullTitle = route === "/" ? title : `${title} | ${name} ${year}`;
  const url = origin + localPath(route, lang);
  const image = { url: `${origin}/og/${lang}.jpg`, width: 1200, height: 630, alt: `${name} ${year}, ${date[lang]}` };
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url, languages: languageUrls(route, origin) },
    robots: isIndexable(route) ? { index: true, follow: true, "max-image-preview": "large" } : { index: false, follow: true },
    openGraph: { type: "website", siteName: name, title: fullTitle, description, url, locale: { en: "en_GB", bs: "bs_BA", tr: "tr_TR" }[lang], images: [image] },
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
        logo: `${origin}/brand/bt-organization.png`,
        founder: { "@type": "Person", name: CONTACT.name },
        email: CONTACT.email,
        telephone: CONTACT.whatsapp.replaceAll(" ", ""),
        sameAs: [CONTACT.instagram, CONTACT.facebook],
      },
      { "@type": "WebSite", "@id": `${origin}/#website`, name, alternateName: `${name} ${year}`, url: origin, inLanguage: routing.locales, publisher: organizer },
      {
        "@type": "SportsEvent",
        "@id": `${origin}/#event`,
        name: `${name} ${year}`,
        alternateName: Object.values(EVENT.title),
        description: PAGES["/"][lang].description,
        url: origin + localPath("/", lang),
        image: [`${origin}/og/${lang}.jpg`, `${origin}/brand/sarajevo-winter-crest.png`],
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
        competitor: COUNTRIES.flatMap((country) =>
          CLUBS[country.code].map((club) => ({ "@type": "SportsTeam", name: club, sport: "Basketball", location: { "@type": "Country", name: country[lang] } }))
        ),
      },
    ],
  };
}

export const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
