import type { Lang } from "@/i18n/lang";
import { CATEGORIES, EVENT, STREAMED, VENUES } from "@/lib/facts";
import { GAMES, isTeam, teamsIn } from "@/lib/tournament/schedule";
import type { Day, Game } from "@/lib/tournament/types";
import type { Faq } from "./faq";

// The questions at the end of every game page, filled in from the schedule.

const DAYS: Record<Lang, Record<Day, string>> = {
  en: { thu: "Thursday 21 January 2027", fri: "Friday 22 January 2027", sat: "Saturday 23 January 2027", sun: "Sunday 24 January 2027" },
  bs: { thu: "četvrtak, 21. januara 2027.", fri: "petak, 22. januara 2027.", sat: "subotu, 23. januara 2027.", sun: "nedjelju, 24. januara 2027." },
  tr: { thu: "21 Ocak 2027 Perşembe", fri: "22 Ocak 2027 Cuma", sat: "23 Ocak 2027 Cumartesi", sun: "24 Ocak 2027 Pazar" },
};

/** Kilometres from Hotel Hills in a straight line, as in the guide to the courts. */
const DISTANCE: Record<string, number> = { malak: 0.5, richmond: 0.9, "goran-cengic": 6.5, skenderija: 8.7 };

const list = (items: readonly string[], and: string) => `${items.slice(0, -1).join(", ")} ${and} ${items.at(-1)}`;

export function matchFaqs(game: Game, stage: string, lang: Lang): Faq[] {
  const { court, time, sides: [home, away], groups } = game;
  const category = CATEGORIES.find(({ code }) => code === game.category)!.name[lang];
  const name = isTeam(home) && isTeam(away) ? `${home.club.name} – ${away.club.name}` : `${stage}, ${category}`;
  const venue = VENUES.find(({ courts }) => courts.includes(court))!;
  const place = `${court} (${court.startsWith(venue.name) ? "" : `${venue.name}, `}${venue.address})`;
  const day = DAYS[lang][game.day];
  const km = DISTANCE[venue.id]?.toLocaleString(lang === "en" ? "en" : "de");
  const streamed = STREAMED.includes(court);
  const inGroup = game.stage === "group";
  const teams = (and: string) => list(teamsIn(groups[0]).map(({ club }) => club.name), and);

  return {
    en: [
      { q: `When and where is ${name} played?`,
        a: `On ${day} at ${time}, local time in Sarajevo, on court ${place}. It is game ${game.id} of ${GAMES.length} in the schedule of the ${EVENT.title.en}.` },
      { q: "Is this game streamed live?",
        a: streamed
          ? `Yes. All games on court ${court} are streamed. The score, the quarters and the player statistics are on this page from the start of the game.`
          : `No, there is no stream from court ${court}. The score, the quarters and the player statistics are on this page from the start of the game. Games on ${list(STREAMED, "and")} are streamed.` },
      { q: "How much is entry?",
        a: "Entry is free for everyone, for this and for all other games of the tournament." },
      { q: "How do I get to the hall?",
        a: `${km ? `The hall is ${km} km from Hotel Hills in a straight line. The road is longer, so leave extra time.` : "The court is at Hotel Hills in Ilidža, the main venue of the tournament, near Sarajevo Airport."} The venues page has a map with directions.` },
      { q: inGroup ? `Which teams are in group ${groups[0]}?` : "Which teams play in this game?",
        a: inGroup
          ? `${teams("and")}, in the category ${category}. The table is decided by wins, then by point difference and then by points scored.`
          : `${stage}, ${category}. The teams are known when the games before it have finished, and then their names appear on this page.` },
      { q: "How long does the game last?",
        a: "Four quarters of ten minutes under FIBA rules, with official referees of the Basketball Federation of Bosnia and Herzegovina. The slot in the schedule is 90 minutes." },
    ],
    bs: [
      { q: `Kada i gdje se igra ${name}?`,
        a: `U ${day} u ${time} po lokalnom vremenu u Sarajevu, na terenu ${place}. To je ${game.id}. od ukupno ${GAMES.length} utakmica u rasporedu. Turnir: ${EVENT.title.bs}.` },
      { q: "Ima li ova utakmica prijenos uživo?",
        a: streamed
          ? `Da. Sve utakmice na terenu ${court} prenose se uživo. Rezultat, četvrtine i statistika igrača su na ovoj stranici od početka utakmice.`
          : `Ne, s terena ${court} nema prijenosa. Rezultat, četvrtine i statistika igrača su na ovoj stranici od početka utakmice. Prenose se utakmice s terena ${list(STREAMED, "i")}.` },
      { q: "Koliko košta ulaz?",
        a: "Ulaz je besplatan za sve, na ovu i na sve druge utakmice turnira." },
      { q: "Kako da dođem do dvorane?",
        a: `${km ? `Dvorana je ${km} km zračnom linijom od hotela Hills. Cestom je duže, pa ostavite više vremena.` : "Teren je u hotelu Hills na Ilidži, glavnoj dvorani turnira, blizu aerodroma Sarajevo."} Mapa s uputama je na stranici Dvorane.` },
      { q: inGroup ? `Koje su ekipe u grupi ${groups[0]}?` : "Koje ekipe igraju ovu utakmicu?",
        a: inGroup
          ? `${teams("i")}, u kategoriji ${category}. O poretku odlučuje broj pobjeda, zatim koš-razlika, a onda broj postignutih poena.`
          : `${stage}, ${category}. Ekipe se znaju kad se završe utakmice prije nje, i tada se njihova imena pojave na ovoj stranici.` },
      { q: "Koliko traje utakmica?",
        a: "Četiri četvrtine po deset minuta po pravilima FIBA-e, uz službene sudije Košarkaškog saveza Bosne i Hercegovine. U rasporedu je za utakmicu predviđeno 90 minuta." },
    ],
    tr: [
      { q: `${name} maçı ne zaman ve nerede?`,
        a: `${day}, Saraybosna yerel saatiyle ${time}. Saha: ${place}. ${EVENT.title.tr} programındaki ${GAMES.length} maçın ${game.id} numaralısı.` },
      { q: "Bu maç canlı yayınlanıyor mu?",
        a: streamed
          ? `Evet. ${court} sahasındaki tüm maçlar canlı yayınlanıyor. Skor, çeyrekler ve oyuncu istatistikleri maç başladığında bu sayfada.`
          : `Hayır, ${court} sahasından yayın yok. Skor, çeyrekler ve oyuncu istatistikleri maç başladığında bu sayfada. Yayın yapılan sahalar: ${list(STREAMED, "ve")}.` },
      { q: "Giriş ücreti ne kadar?",
        a: "Bu maça ve turnuvanın diğer tüm maçlarına giriş herkes için ücretsiz." },
      { q: "Salona nasıl giderim?",
        a: `${km ? `Salon, Hotel Hills'e kuş uçuşu ${km} km uzaklıkta. Kara yolu daha uzun; fazladan zaman ayırın.` : "Saha, turnuvanın ana salonu olan Ilidža'daki Hotel Hills'te, Saraybosna Havalimanı yakınında."} Yol tarifli harita salonlar sayfasında.` },
      { q: inGroup ? `${groups[0]} grubunda hangi takımlar var?` : "Bu maçta hangi takımlar oynuyor?",
        a: inGroup
          ? `${teams("ve")}. Kategori: ${category}. Sıralamayı önce galibiyet sayısı, sonra averaj, ardından atılan sayı belirler.`
          : `${stage}, ${category}. Takımlar önceki maçlar bitince belli olur ve adları bu sayfada görünür.` },
      { q: "Maç ne kadar sürüyor?",
        a: "FIBA kurallarıyla on dakikalık dört çeyrek; maçları Bosna-Hersek Basketbol Federasyonu'nun resmi hakemleri yönetir. Programda her maça 90 dakika ayrılıyor." },
    ],
  }[lang];
}
