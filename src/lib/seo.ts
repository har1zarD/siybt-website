import type { Metadata } from "next";
import { langOf, type Lang } from "@/i18n/lang";
import { routing, type AppPathname } from "@/i18n/routing";
import { CATEGORIES, CLUBS, CLUBS_WITHOUT_COUNTRY, CONTACT, COUNTRIES, EVENT, VENUES } from "@/lib/facts";
import type { TournamentAlbum } from "@/lib/albums";
import { siteOrigin } from "@/lib/site-url";
import { POSTS, type Post } from "@/content/blog";
import { faqsFor, type FaqRoute } from "@/content/faq";
import { matchFaqs } from "@/content/match-faq";
import { GAMES, gamesFor, isTeam } from "@/lib/tournament/schedule";
import type { Game, Side, Team } from "@/lib/tournament/types";

export type StaticRoute = Exclude<AppPathname, `${string}[${string}`>;

/** The QR poster is a printing tool; it stays out of the sitemap. */
export const inSitemap = (route: StaticRoute) => route !== "/qr";

export { langOf, type Lang };

const { teams, clubs, countries, athletes, courts, date, minGames } = EVENT;
const brand = CONTACT.organization;

const PAGES: Record<StaticRoute, Record<Lang, { title: string; description: string }>> = {
  "/": {
    en: { title: "Youth Basketball Tournaments in Sarajevo", description: `${brand} runs international youth basketball tournaments in Sarajevo. Next: ${date.en}, ${teams} teams from ${countries} countries, U11 to U18, boys and girls.` },
    bs: { title: "Košarkaški turniri za mlade u Sarajevu", description: `${brand} organizuje međunarodne košarkaške turnire za mlađe kategorije u Sarajevu. Sljedeći je 21–24. januara 2027: ${teams} ekipa iz ${countries} zemalja, od U11 do U18.` },
    tr: { title: "Saraybosna Altyapı Basketbol Turnuvaları", description: `${brand}, Saraybosna'da uluslararası altyapı basketbol turnuvaları düzenliyor. Sıradaki: ${date.tr}, ${countries} ülkeden ${teams} takım, U11'den U18'e.` },
  },
  "/tournament": {
    en: { title: "Sarajevo Basketball Tournament 2027", description: `International youth basketball tournament in Sarajevo, ${date.en}. Boys U11 to U18, girls U14 and U15, at least ${minGames} games per team, FIBA rules.` },
    bs: { title: "Košarkaški turnir Sarajevo 2027", description: `Međunarodni košarkaški turnir za mlađe kategorije u Sarajevu, 21–24. januara 2027. Dječaci U11–U18, djevojčice U14 i U15, najmanje ${minGames} utakmice po ekipi, FIBA pravila.` },
    tr: { title: "Saraybosna Basketbol Turnuvası 2027", description: `Saraybosna'da uluslararası altyapı basketbol turnuvası, ${date.tr}. Erkekler U11–U18, kızlar U14 ve U15, takım başına en az ${minGames} maç, FIBA kuralları.` },
  },
  "/teams": {
    en: { title: `${clubs} clubs from ${countries} countries`, description: `The ${clubs} basketball clubs and ${teams} youth teams that play in Sarajevo, ${date.en}. Filter them by country and age category.` },
    bs: { title: `${clubs} klubova iz ${countries} zemalja`, description: `${clubs} košarkaških klubova i ${teams} omladinskih ekipa koje igraju u Sarajevu od 21. do 24. januara 2027. Filtrirajte ih po zemlji i kategoriji.` },
    tr: { title: `${countries} ülkeden ${clubs} kulüp`, description: `${date.tr} tarihlerinde Saraybosna'da oynayacak ${clubs} basketbol kulübü ve ${teams} altyapı takımı. Ülkeye ve yaş kategorisine göre süzün.` },
  },
  "/schedule": {
    en: { title: "Game schedule, Sarajevo 21–24 January 2027", description: `All ${GAMES.length} games of the youth basketball tournament in Sarajevo with times and courts, by category, day and club.` },
    bs: { title: "Raspored utakmica, Sarajevo 21–24. 1. 2027.", description: `Svih ${GAMES.length} utakmica omladinskog košarkaškog turnira u Sarajevu, s terminima i terenima, po kategorijama, danima i klubovima.` },
    tr: { title: "Maç programı, Saraybosna 21–24 Ocak 2027", description: `Saraybosna'daki altyapı basketbol turnuvasının ${GAMES.length} maçının tamamı: saatler ve sahalar, kategoriye, güne ve kulübe göre.` },
  },
  "/live": {
    en: { title: "Live: games on court now", description: `See which youth basketball games are on court in Sarajevo now and which come next, on all ${courts} courts.` },
    bs: { title: "Uživo: utakmice na terenu", description: `Pogledajte koje se omladinske košarkaške utakmice u Sarajevu trenutno igraju i koje slijede, na svih ${courts} terena.` },
    tr: { title: "Canlı: şu an sahadaki maçlar", description: `Saraybosna'daki ${courts} sahada şu an oynanan ve sıradaki altyapı basketbol maçlarını görün.` },
  },
  "/results": {
    en: { title: "Results and standings, Sarajevo 2027", description: "Final scores, group standings and placement games of our youth basketball tournament in Sarajevo, January 2027." },
    bs: { title: "Rezultati i tabele, Sarajevo 2027", description: "Konačni rezultati, poredak u grupama i utakmice za plasman na našem omladinskom košarkaškom turniru u Sarajevu, januar 2027." },
    tr: { title: "Sonuçlar ve puan durumu, Saraybosna 2027", description: "Saraybosna'daki altyapı basketbol turnuvamızın maç sonuçları, grup puan durumları ve sıralama maçları, Ocak 2027." },
  },
  "/venues": {
    en: { title: "Basketball halls in Sarajevo", description: `The ${courts} basketball courts in Sarajevo where our tournament is played, three of them at Hotel Hills. Addresses, photos, a map and directions.` },
    bs: { title: "Košarkaške dvorane u Sarajevu", description: `${courts} košarkaških terena u Sarajevu na kojima se igra naš turnir, od toga tri u hotelu Hills. Adrese, fotografije, mapa i upute za dolazak.` },
    tr: { title: "Saraybosna'daki basketbol salonları", description: `Turnuvamızın oynandığı ${courts} basketbol sahası, üçü Hotel Hills'te. Adresler, fotoğraflar, harita ve yol tarifi.` },
  },
  "/stay": {
    en: { title: "Team hotels in Sarajevo, full board", description: "Hotel Hills (5 stars) and Hotel Hollywood (4 stars) in Ilidža for basketball teams: full board, airport transfers and indoor pools. Price on request." },
    bs: { title: "Hoteli za ekipe, puni pansion", description: "Hotel Hills (5 zvjezdica) i Hotel Hollywood (4 zvjezdice) na Ilidži za košarkaške ekipe: puni pansion, prijevoz s aerodroma i bazeni. Cijena na upit." },
    tr: { title: "Takım otelleri ve tam pansiyon", description: "Basketbol takımları için Ilidža'da Hotel Hills (5 yıldız) ve Hotel Hollywood (4 yıldız): tam pansiyon, havalimanı transferi ve kapalı havuz. Fiyat sorunuz." },
  },
  "/family": {
    en: { title: "Family package for parents", description: "Watch your child play basketball in Sarajevo: a hotel room with breakfast, free entry to every game and an optional city tour. Price on request." },
    bs: { title: "Porodični paket za roditelje", description: "Gledajte svoje dijete na košarkaškom turniru u Sarajevu: soba s doručkom, besplatan ulaz na sve utakmice i obilazak grada po želji. Cijena na upit." },
    tr: { title: "Veliler için aile paketi", description: "Çocuğunuzu Saraybosna'daki basketbol turnuvasında izleyin: kahvaltı dahil oda, tüm maçlara ücretsiz giriş ve isteğe bağlı şehir turu. Fiyat için bize yazın." },
  },
  "/sponsors": {
    en: { title: "Sponsor youth basketball", description: `Put your logo next to ${teams} youth basketball teams and ${athletes}+ athletes in Sarajevo. Three partner packages, in the hall, on the stream and online.` },
    bs: { title: "Sponzorstvo omladinske košarke", description: `Vaš logo uz ${teams} omladinskih ekipa i ${athletes}+ sportista u Sarajevu. Tri partnerska paketa: u dvorani, u prijenosu i na internetu.` },
    tr: { title: "Altyapı basketboluna sponsor olun", description: `Logonuz Saraybosna'da ${teams} altyapı takımının ve ${athletes}+ sporcunun yanında olsun. Üç paket: salonda, canlı yayında ve internette.` },
  },
  "/gallery": {
    en: { title: "Tournament photos and videos", description: "Photos and videos from four youth basketball tournaments in Sarajevo, day by day: games, teams, award ceremonies and celebrations." },
    bs: { title: "Fotografije i snimci s turnira", description: "Fotografije i snimci s četiri omladinska košarkaška turnira u Sarajevu, dan po dan: utakmice, ekipe, dodjele nagrada i slavlja." },
    tr: { title: "Turnuva fotoğrafları ve videoları", description: "Saraybosna'daki dört altyapı basketbol turnuvasından gün gün fotoğraf ve videolar: maçlar, takımlar, ödül törenleri ve kutlamalar." },
  },
  "/blog": {
    en: { title: "Guides for teams and parents", description: "Practical guides to youth basketball tournaments in Sarajevo: age categories, format, courts, travel, a team checklist and tips for parents." },
    bs: { title: "Vodiči za ekipe i roditelje", description: "Praktični vodiči za omladinske košarkaške turnire u Sarajevu: kategorije po godištu, format, dvorane, putovanje, lista za klubove i savjeti roditeljima." },
    tr: { title: "Takımlar ve veliler için rehberler", description: "Saraybosna'daki altyapı basketbol turnuvaları için rehberler: yaş kategorileri, format, salonlar, yolculuk, hazırlık listesi ve velilere öneriler." },
  },
  "/register": {
    en: { title: "Club applications", description: `Applications for the youth basketball tournament in Sarajevo, ${date.en}, are closed. Contact ${brand} about your team or future tournaments.` },
    bs: { title: "Prijave klubova", description: `Prijave za omladinski košarkaški turnir u Sarajevu u januaru 2027. su zatvorene. Za pitanja o ekipi ili narednim turnirima javite se organizatoru.` },
    tr: { title: "Kulüp başvuruları", description: `Saraybosna'daki Ocak 2027 altyapı basketbol turnuvasının başvuruları kapandı. Takımınız veya gelecek turnuvalar için bize ulaşın.` },
  },
  "/contact": {
    en: { title: "Contact: WhatsApp, phone and email", description: `Contact ${brand}, organiser of youth basketball tournaments in Sarajevo. WhatsApp ${CONTACT.whatsapp}, phone ${CONTACT.phone}, or email.` },
    bs: { title: "Kontakt: WhatsApp, telefon i e-mail", description: `Kontaktirajte ${brand}, organizatora omladinskih košarkaških turnira u Sarajevu. WhatsApp ${CONTACT.whatsapp}, telefon ${CONTACT.phone} ili e-mail.` },
    tr: { title: "İletişim: WhatsApp, telefon ve e-posta", description: `Saraybosna'daki altyapı basketbol turnuvalarının organizatörü ${brand} ile iletişime geçin. WhatsApp ${CONTACT.whatsapp}, telefon ${CONTACT.phone}.` },
  },
  "/qr": {
    en: { title: "Printable QR poster", description: "Print the QR code that opens the live games and the schedule." },
    bs: { title: "QR plakat za štampu", description: "Odštampajte QR kod koji otvara utakmice uživo i raspored." },
    tr: { title: "Yazdırılabilir QR afişi", description: "Canlı maçları ve programı açan QR kodunu yazdırın." },
  },
};

export const STATIC_ROUTES = Object.keys(PAGES) as StaticRoute[];

export function localPath(route: StaticRoute, lang: Lang) {
  const entry = routing.pathnames[route];
  const path = typeof entry === "string" ? entry : entry[lang];
  if (lang === routing.defaultLocale) return path;
  return path === "/" ? `/${lang}` : `/${lang}${path}`;
}

/** One page in every language. Searchers with Croatian or Serbian settings get the Bosnian page, not the English one. */
function alternates(address: (lang: Lang) => string) {
  const urls = Object.fromEntries(routing.locales.map((lang) => [lang, address(lang)])) as Record<Lang, string>;
  return { ...urls, hr: urls.bs, sr: urls.bs, "x-default": urls[routing.defaultLocale] };
}

export const languageUrls = (route: StaticRoute, origin: string) => alternates((lang) => origin + localPath(route, lang));

/** The address of a page in one language; `/blog/<id>` finds the post. Used by links inside the posts. */
export function pathFor(path: string, lang: Lang) {
  const post = path.startsWith("/blog/") && POSTS.find(({ id }) => path === `/blog/${id}`);
  if (post) return postPath(post, lang);
  if (path in PAGES) return localPath(path as StaticRoute, lang);
  throw new Error(`No such page: ${path}`);
}

export const postPath = (post: Post, lang: Lang) => `${localPath("/blog", lang)}/${post[lang].slug}`;

export const postUrls = (post: Post, origin: string) => alternates((lang) => origin + postPath(post, lang));

/** Every page is also a Markdown file: its address with .md (src/proxy.ts). */
export const markdownUrl = (url: string, origin: string) => `${url.replace(/\/$/, "") === origin ? `${origin}/index` : url}.md`;
export const feedUrl = (lang: Lang, origin: string) => `${origin}${lang === routing.defaultLocale ? "" : `/${lang}`}/rss.xml`;

/** The address of a page, its translations and its versions for programs. */
const alternatesOf = (languages: Record<Lang, string>, lang: Lang, origin: string) => ({
  canonical: languages[lang], languages,
  types: {
    "text/markdown": markdownUrl(languages[lang], origin),
    "application/rss+xml": [{ url: feedUrl(lang, origin), title: `${brand}: ${PAGES["/blog"][lang].title}` }],
  },
});

const OG_LOCALE = { en: "en_GB", bs: "bs_BA", tr: "tr_TR" } as const;

export async function postMetadata(post: Post, locale: string): Promise<Metadata> {
  const lang = langOf(locale);
  const origin = await siteOrigin();
  const { title, description } = post[lang];
  const url = origin + postPath(post, lang);
  const image = shareImage(origin, lang, "post", post.id, title);
  return {
    title: { absolute: title },
    description,
    authors: [{ name: CONTACT.organization, url: origin }],
    alternates: alternatesOf(postUrls(post, origin), lang, origin),
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    openGraph: {
      type: "article", siteName: CONTACT.organization, title, description, url, locale: OG_LOCALE[lang], images: [image],
      publishedTime: post.published, modifiedTime: post.updated ?? post.published,
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

const albumPath = (slug: string, lang: Lang) => `${localPath("/gallery", lang)}/${slug}`;

export const albumUrls = (slug: string, origin: string) => alternates((lang) => origin + albumPath(slug, lang));

export async function albumMetadata(album: TournamentAlbum, locale: string): Promise<Metadata> {
  const lang = langOf(locale);
  const origin = await siteOrigin();
  const title = `${album.name}, ${album.date[lang]} | ${CONTACT.organization}`;
  const description = album.story[lang];
  const url = origin + albumPath(album.slug, lang);
  const image = shareImage(origin, lang, "album", album.slug, title);
  return {
    title: { absolute: title },
    description,
    alternates: alternatesOf(albumUrls(album.slug, origin), lang, origin),
    robots: { index: true, follow: true, "max-image-preview": "large" },
    openGraph: { type: "website", siteName: CONTACT.organization, title, description, url, locale: OG_LOCALE[lang], images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

type DetailRoute = "/live/match/[id]" | "/live/team/[id]";

const detailPath = (route: DetailRoute, id: string | number, lang: Lang) => {
  const path = routing.pathnames[route][lang].replace("[id]", String(id));
  return lang === routing.defaultLocale ? path : `/${lang}${path}`;
};

export const detailUrls = (route: DetailRoute, id: string | number, origin: string) => alternates((lang) => origin + detailPath(route, id, lang));

/** Chat apps remember a link picture by its address: raise this when public/og changes. */
const SHARE_VERSION = 10;

/** The picture of a shared link: its own for every address, drawn in src/app/og. */
const shareImage = (origin: string, lang: Lang, kind: "page" | "post" | "album" | "team" | "match", name: string | number, alt: string, stamp = "") => ({
  url: `${origin}/og/${lang}/${kind}/${name}.jpg?v=${SHARE_VERSION}${stamp}`, width: 1200, height: 630, alt,
});

async function detailMetadata(route: DetailRoute, id: string | number, lang: Lang, title: string, description: string, index = true, stamp = ""): Promise<Metadata> {
  const origin = await siteOrigin();
  const languages = detailUrls(route, id, origin);
  const full = `${title} | ${brand}`;
  const image = shareImage(origin, lang, route === "/live/team/[id]" ? "team" : "match", id, title, stamp);
  return {
    title: { absolute: full },
    description,
    alternates: alternatesOf(languages, lang, origin),
    robots: { index, follow: true },
    openGraph: { type: "website", siteName: brand, title: full, description, url: languages[lang], locale: OG_LOCALE[lang], images: [image] },
    twitter: { card: "summary_large_image", title: full, description, images: [image.url] },
  };
}

export const categoryName = (code: string, lang: Lang) => CATEGORIES.find((category) => category.code === code)!.name[lang];

export function teamMetadata(team: Team, locale: string) {
  const lang = langOf(locale);
  const { name } = team.club;
  const category = categoryName(team.category, lang);
  return detailMetadata("/live/team/[id]", team.id, lang, `${name}, ${category}`, {
    en: `${name}, ${category}: all games with times, courts and results at the youth basketball tournament in Sarajevo, ${date.en}.`,
    bs: `${name}, ${category}: sve utakmice s terminima, terenima i rezultatima na omladinskom košarkaškom turniru u Sarajevu, januar 2027.`,
    tr: `${name}, ${category}: Saraybosna'daki altyapı basketbol turnuvasında tüm maçlar, saatler, sahalar ve sonuçlar, ${date.tr}.`,
  }[lang]);
}

/** Placement games get their own search result once both teams are known. */
export function gameMetadata(game: Game, stage: string, locale: string) {
  const lang = langOf(locale);
  const category = categoryName(game.category, lang);
  const [home, away] = game.sides;
  const known = "club" in home && "club" in away;
  const what = known ? `${home.club.name} – ${away.club.name}, ${category}` : `${stage}, ${category}`;
  const day = `${EVENT.days[game.day]}. 1. ${EVENT.year}`;
  return detailMetadata("/live/match/[id]", game.id, lang, `${what} (${game.id})`, {
    en: `${what}. ${EVENT.days[game.day]} January ${EVENT.year} at ${game.time}, ${game.court}, Sarajevo. Score, quarters and player statistics.`,
    bs: `${what}. ${day}. u ${game.time}, ${game.court}, Sarajevo. Rezultat, četvrtine i statistika igrača.`,
    tr: `${what}. ${EVENT.days[game.day]} Ocak ${EVENT.year}, ${game.time}, ${game.court}, Saraybosna. Skor, çeyrekler ve oyuncu istatistikleri.`,
  }[lang], known, `-${game.day}${game.time.replace(":", "")}`); // A game that moves gets a new picture in chats.
}

/** People who search for the brand should land on the home page: its title starts with the name, and the contact title leaves it out. */
const titleTag = (route: StaticRoute, title: string) =>
  route === "/" ? `${brand} | ${title}` : route === "/contact" ? title : `${title} | ${brand}`;

export const pageCopy = (route: StaticRoute, lang: Lang) => PAGES[route][lang];

export async function pageMetadata(route: StaticRoute, locale: string): Promise<Metadata> {
  const lang = langOf(locale);
  const origin = await siteOrigin();
  const { title, description } = PAGES[route][lang];
  const fullTitle = titleTag(route, title);
  const url = origin + localPath(route, lang);
  const image = route === "/"
    ? { url: `${origin}/og/${lang}.jpg?v=${SHARE_VERSION}`, width: 1200, height: 630, alt: title }
    : shareImage(origin, lang, "page", route.slice(1), title);
  return {
    title: { absolute: fullTitle },
    description,
    alternates: alternatesOf(languageUrls(route, origin), lang, origin),
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    openGraph: { type: "website", siteName: CONTACT.organization, title: fullTitle, description, url, locale: OG_LOCALE[lang], images: [image] },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image.url] },
  };
}

type Node = Record<string, unknown>;

const graph = (nodes: Node[]) => ({ "@context": "https://schema.org", "@graph": nodes });

/** The organiser and the website, on every page. */
export async function siteJsonLd() {
  const origin = await siteOrigin();
  return graph([
    {
      "@type": ["Organization", "SportsOrganization"],
      "@id": `${origin}/#organizer`,
      name: CONTACT.organization,
      alternateName: "BT Organization Sarajevo",
      description: PAGES["/"].en.description,
      url: origin,
      logo: { "@type": "ImageObject", url: `${origin}/icon-512.png`, width: 512, height: 512 },
      image: `${origin}/og/en.jpg?v=${SHARE_VERSION}`,
      sport: "Basketball",
      foundingLocation: { "@type": "City", name: "Sarajevo" },
      areaServed: { "@type": "City", name: "Sarajevo" },
      founder: { "@type": "Person", name: CONTACT.name, jobTitle: CONTACT.role.en, sameAs: CONTACT.facebook },
      email: CONTACT.email,
      telephone: CONTACT.whatsapp.replaceAll(" ", ""),
      contactPoint: [
        { "@type": "ContactPoint", contactType: "customer service", telephone: CONTACT.whatsapp.replaceAll(" ", ""), email: CONTACT.email, availableLanguage: ["en", "bs", "tr"] },
        { "@type": "ContactPoint", contactType: "customer service", telephone: CONTACT.phone.replaceAll(" ", ""), areaServed: "BA" },
      ],
      sameAs: [CONTACT.instagram, CONTACT.facebook],
    },
    {
      "@type": "WebSite", "@id": `${origin}/#website`, name: CONTACT.organization, alternateName: ["BT Organization Sarajevo", "btorganization.com"],
      url: `${origin}/`, inLanguage: routing.locales, publisher: { "@id": `${origin}/#organizer` },
    },
  ]);
}

const breadcrumb = (url: string, items: { name: string; url: string }[]): Node => ({
  "@type": "BreadcrumbList",
  "@id": `${url}#breadcrumb`,
  itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: item.url })),
});

const HOME = { en: "Home", bs: "Početna", tr: "Ana sayfa" } as const;

/** What a page is and where it sits on the site. */
export async function pageJsonLd(route: StaticRoute, locale: string, more: Node[] = []) {
  const lang = langOf(locale);
  const origin = await siteOrigin();
  const url = origin + localPath(route, lang);
  const { title, description } = PAGES[route][lang];
  const type = ({ "/contact": "ContactPage", "/gallery": "CollectionPage", "/blog": "CollectionPage" } as Partial<Record<StaticRoute, string>>)[route] ?? "WebPage";
  return graph([
    {
      "@type": type, "@id": `${url}#page`, url, name: title, description, inLanguage: lang,
      isPartOf: { "@id": `${origin}/#website` }, about: { "@id": `${origin}/#organizer` },
      ...(route !== "/" && { breadcrumb: { "@id": `${url}#breadcrumb` } }),
    },
    ...(route === "/" ? [] : [breadcrumb(url, [{ name: HOME[lang], url: origin + localPath("/", lang) }, { name: title, url }])]),
    ...(route === "/qr" ? [] : [faqNode(url, faqsFor(route as FaqRoute, lang))]),
    ...more,
  ]);
}

const faqNode = (url: string, faqs: readonly { q: string; a: string }[]): Node => ({
  "@type": "FAQPage", "@id": `${url}#faq`,
  mainEntity: faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});

export async function albumJsonLd(album: TournamentAlbum, locale: string) {
  const lang = langOf(locale);
  const origin = await siteOrigin();
  const url = origin + albumPath(album.slug, lang);
  const name = `${album.name}, ${album.date[lang]}`;
  return graph([
    {
      "@type": "ImageGallery", "@id": `${url}#page`, url, name, description: album.story[lang], inLanguage: lang,
      isPartOf: { "@id": `${origin}/#website` }, publisher: { "@id": `${origin}/#organizer` }, breadcrumb: { "@id": `${url}#breadcrumb` },
      primaryImageOfPage: { "@type": "ImageObject", contentUrl: origin + album.cover.src, width: album.cover.width, height: album.cover.height, creditText: "Hardino.ba" },
    },
    breadcrumb(url, [
      { name: HOME[lang], url: origin + localPath("/", lang) },
      { name: PAGES["/gallery"][lang].title, url: origin + localPath("/gallery", lang) },
      { name, url },
    ]),
  ]);
}

/** A game for programs. Sides that are not known yet are left out. */
function gameNode(game: Game, name: string, lang: Lang, origin: string): Node {
  const venue = VENUES.find(({ courts: names }) => names.includes(game.court))!;
  const sideNode = (side: Side) => isTeam(side)
    ? { "@type": "SportsTeam", name: side.club.name, url: detailUrls("/live/team/[id]", side.id, origin)[lang] } : undefined;
  const [home, away] = game.sides.map(sideNode);
  const url = detailUrls("/live/match/[id]", game.id, origin)[lang];
  return {
    "@type": "SportsEvent", "@id": `${url}#game`, url, name, sport: "Basketball",
    startDate: new Date(game.start).toISOString(), endDate: new Date(game.end).toISOString(), eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "SportsActivityLocation", name: game.court,
      address: { "@type": "PostalAddress", streetAddress: venue.address.split(",")[0], addressLocality: "Sarajevo", addressCountry: "BA" },
    },
    organizer: { "@id": `${origin}/#organizer` },
    superEvent: { "@type": "SportsEvent", "@id": `${origin}/#event`, name: EVENT.title[lang], startDate: EVENT.start.slice(0, 10), endDate: EVENT.endDate, url: languageUrls("/tournament", origin)[lang],
      location: { "@type": "City", name: "Sarajevo" } },
    homeTeam: home, awayTeam: away,
  };
}

const gameName = ({ sides: [home, away], category }: Game, stage: string, lang: Lang) =>
  `${isTeam(home) && isTeam(away) ? `${home.club.name} – ${away.club.name}` : stage}, ${categoryName(category, lang)}`;

export async function gameJsonLd(game: Game, stage: string, locale: string) {
  const lang = langOf(locale);
  const origin = await siteOrigin();
  const url = detailUrls("/live/match/[id]", game.id, origin)[lang];
  const name = gameName(game, stage, lang);
  return graph([
    gameNode(game, name, lang, origin),
    faqNode(url, matchFaqs(game, stage, lang)),
    breadcrumb(url, [
      { name: HOME[lang], url: origin + localPath("/", lang) },
      { name: PAGES["/schedule"][lang].title, url: origin + localPath("/schedule", lang) },
      { name, url },
    ]),
  ]);
}

/** The team and its games against known opponents. */
export async function teamJsonLd(team: Team, locale: string) {
  const lang = langOf(locale);
  const origin = await siteOrigin();
  const url = detailUrls("/live/team/[id]", team.id, origin)[lang];
  const name = `${team.club.name}, ${categoryName(team.category, lang)}`;
  return graph([
    { "@type": "SportsTeam", "@id": `${url}#team`, url, name, sport: "Basketball", logo: origin + team.club.crest },
    ...gamesFor(team).filter(({ sides }) => sides.every(isTeam)).map((game) => gameNode(game, gameName(game, "", lang), lang, origin)),
    breadcrumb(url, [
      { name: HOME[lang], url: origin + localPath("/", lang) },
      { name: PAGES["/teams"][lang].title, url: origin + localPath("/teams", lang) },
      { name, url },
    ]),
  ]);
}

export async function postJsonLd(post: Post, locale: string) {
  const lang = langOf(locale);
  const origin = await siteOrigin();
  const url = origin + postPath(post, lang);
  const { title, description, body } = post[lang];
  const organizer = { "@type": "Organization", "@id": `${origin}/#organizer`, name: CONTACT.organization, url: origin };
  return graph([
    {
      "@type": "BlogPosting", "@id": `${url}#article`, mainEntityOfPage: url, url, headline: title, description, inLanguage: lang,
      datePublished: post.published, dateModified: post.updated ?? post.published, author: organizer, publisher: organizer,
      image: { "@type": "ImageObject", url: origin + post.image, width: post.width, height: post.height },
      wordCount: body.trim().split(/\s+/).length, isPartOf: { "@id": `${origin}/#website` },
    },
    breadcrumb(url, [
      { name: HOME[lang], url: origin + localPath("/", lang) },
      { name: PAGES["/blog"][lang].title, url: origin + localPath("/blog", lang) },
      { name: title, url },
    ]),
  ]);
}

export async function eventNode(locale: string): Promise<Node> {
  const lang = langOf(locale);
  const origin = await siteOrigin();
  return {
    "@type": "SportsEvent",
    "@id": `${origin}/#event`,
    name: `${CONTACT.organization}: ${EVENT.title[lang]}`,
    alternateName: Object.values(EVENT.title),
    description: PAGES["/tournament"][lang].description,
    url: origin + localPath("/tournament", lang),
    image: [`${origin}/og/${lang}.jpg?v=${SHARE_VERSION}`, `${origin}/photos/winter26-layup.jpg`],
    startDate: `${EVENT.start.slice(0, 10)}T16:00:00+01:00`,
    endDate: EVENT.endDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/MixedEventAttendanceMode",
    sport: "Basketball",
    organizer: { "@type": "SportsOrganization", "@id": `${origin}/#organizer`, name: CONTACT.organization, url: origin },
    location: [
      ...VENUES.map((venue) => ({
        "@type": "SportsActivityLocation",
        name: venue.name,
        address: { "@type": "PostalAddress", streetAddress: venue.address.split(",")[0], addressLocality: "Sarajevo", addressCountry: "BA" },
        geo: { "@type": "GeoCoordinates", latitude: venue.lat, longitude: venue.lng },
      })),
      { "@type": "VirtualLocation", url: origin + localPath("/live", lang) },
    ],
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: 0, priceCurrency: "BAM", availability: "https://schema.org/InStock", url: origin + localPath("/tournament", lang) },
    performer: [...COUNTRIES.flatMap((country) => CLUBS[country.code]), ...CLUBS_WITHOUT_COUNTRY].map((name) => ({ "@type": "SportsTeam", name })),
    competitor: [
      ...COUNTRIES.flatMap((country) =>
        CLUBS[country.code].map((club) => ({ "@type": "SportsTeam", name: club, sport: "Basketball", location: { "@type": "Country", name: country[lang] } }))
      ),
      ...CLUBS_WITHOUT_COUNTRY.map((club) => ({ "@type": "SportsTeam", name: club, sport: "Basketball" })),
    ],
  };
}

export const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
