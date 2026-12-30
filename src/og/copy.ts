import type { Lang } from "@/i18n/lang";
import { CONTACT, EVENT } from "@/lib/facts";
import type { StaticRoute } from "@/lib/seo";
import { GAMES } from "@/lib/tournament/schedule";

const { teams, clubs, countries, athletes, courts, date } = EVENT;

/** The large title, the yellow label and the small line. */
export type CardText = readonly [title: string, label: string, line: string];

/** The home page keeps its own picture, public/og/{en,bs,tr}.jpg. */
export const PAGE_CARDS: Record<Exclude<StaticRoute, "/">, Record<Lang, CardText>> = {
  "/tournament": {
    en: ["International basketball tournament", date.en, "Boys and girls, U11 to U18"],
    bs: ["Međunarodni košarkaški turnir", date.bs, "Dječaci i djevojčice, od U11 do U18"],
    tr: ["Uluslararası basketbol turnuvası", date.tr, "Erkekler ve kızlar, U11'den U18'e"],
  },
  "/teams": {
    en: [`${clubs} clubs from ${countries} countries`, date.en, `${teams} youth teams in Sarajevo`],
    bs: [`${clubs} klubova iz ${countries} zemalja`, date.bs, `${teams} omladinskih ekipa u Sarajevu`],
    tr: [`${countries} ülkeden ${clubs} kulüp`, date.tr, `Saraybosna'da ${teams} altyapı takımı`],
  },
  "/schedule": {
    en: ["Game schedule", date.en, `${GAMES.length} games on ${courts} courts`],
    bs: ["Raspored utakmica", date.bs, `${GAMES.length} utakmica na ${courts} terena`],
    tr: ["Maç programı", date.tr, `${courts} sahada ${GAMES.length} maç`],
  },
  "/live": {
    en: ["Games on court now", "Live", `Scores from all ${courts} courts in Sarajevo`],
    bs: ["Utakmice na terenu", "Uživo", `Rezultati sa svih ${courts} terena u Sarajevu`],
    tr: ["Şu an sahadaki maçlar", "Canlı", `Saraybosna'daki ${courts} sahadan skorlar`],
  },
  "/results": {
    en: ["Results and standings", date.en, "Scores, groups and placement games"],
    bs: ["Rezultati i poredak", date.bs, "Rezultati, grupe i borba za plasman"],
    tr: ["Sonuçlar ve puan durumu", date.tr, "Skorlar, gruplar ve sıralama maçları"],
  },
  "/venues": {
    en: ["Basketball halls in Sarajevo", `${courts} courts`, "Addresses, photos and directions"],
    bs: ["Košarkaške dvorane u Sarajevu", `${courts} terena`, "Adrese, fotografije i upute"],
    tr: ["Saraybosna'daki basketbol salonları", `${courts} saha`, "Adresler, fotoğraflar ve yol tarifi"],
  },
  "/stay": {
    en: ["Team hotels in Sarajevo", "Full board", "Hotel Hills and Hotel Hollywood"],
    bs: ["Hoteli za ekipe u Sarajevu", "Puni pansion", "Hotel Hills i Hotel Hollywood"],
    tr: ["Saraybosna'da takım otelleri", "Tam pansiyon", "Hotel Hills ve Hotel Hollywood"],
  },
  "/family": {
    en: ["Family package for parents", date.en, "Hotel, breakfast and all games"],
    bs: ["Porodični paket za roditelje", date.bs, "Hotel, doručak i ulaz na sve utakmice"],
    tr: ["Veliler için aile paketi", date.tr, "Otel, kahvaltı ve tüm maçlara giriş"],
  },
  "/sponsors": {
    en: ["Sponsor youth basketball", `${athletes}+ athletes`, `${teams} teams from ${countries} countries`],
    bs: ["Sponzorstvo omladinske košarke", `${athletes}+ sportista`, `${teams} ekipa iz ${countries} zemalja`],
    tr: ["Altyapı basketboluna sponsor olun", `${athletes}+ sporcu`, `${countries} ülkeden ${teams} takım`],
  },
  "/gallery": {
    en: ["Photos and videos", "4 tournaments", "Games, teams and award ceremonies"],
    bs: ["Fotografije i snimci", "4 turnira", "Utakmice, ekipe i dodjele nagrada"],
    tr: ["Fotoğraflar ve videolar", "4 turnuva", "Maçlar, takımlar ve ödül törenleri"],
  },
  "/blog": {
    en: ["Guides for teams and parents", "Blog", "Format, courts, travel and preparation"],
    bs: ["Vodiči za ekipe i roditelje", "Blog", "Format, dvorane, put i priprema"],
    tr: ["Takımlar ve veliler için rehberler", "Blog", "Format, salonlar, yolculuk ve hazırlık"],
  },
  "/register": {
    en: ["Club applications", date.en, "Applications are closed"],
    bs: ["Prijave klubova", date.bs, "Prijave su zatvorene"],
    tr: ["Kulüp başvuruları", date.tr, "Başvurular kapandı"],
  },
  "/contact": {
    en: ["Contact us", CONTACT.whatsapp, "WhatsApp, phone and email"],
    bs: ["Kontaktirajte nas", CONTACT.whatsapp, "WhatsApp, telefon i e-mail"],
    tr: ["Bize ulaşın", CONTACT.whatsapp, "WhatsApp, telefon ve e-posta"],
  },
  "/qr": {
    en: ["QR poster", date.en, "Live games and schedule"],
    bs: ["QR plakat", date.bs, "Utakmice uživo i raspored"],
    tr: ["QR afişi", date.tr, "Canlı maçlar ve program"],
  },
};

export const GUIDE: Record<Lang, string> = { en: "Guide", bs: "Vodič", tr: "Rehber" };

export const CITY: Record<Lang, string> = { en: "Sarajevo", bs: "Sarajevo", tr: "Saraybosna" };

export const albumLine = (photos: number, videos: number, lang: Lang) => ({
  en: `${photos} photos and ${videos} videos`,
  bs: `${photos} fotografija i ${videos} snimka`,
  tr: `${photos} fotoğraf ve ${videos} video`,
}[lang]);

export const kickoff = (day: number, time: string, lang: Lang) => ({
  en: `${day} January, ${time}`,
  bs: `${day}. januar, ${time}`,
  tr: `${day} Ocak, ${time}`,
}[lang]);
