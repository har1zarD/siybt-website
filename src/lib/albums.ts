import type { Text } from "@/i18n/lang";
import { EDITIONS } from "@/lib/facts";
import files from "./gallery-photos.json";

/** `src` carries the file version and its full width; src/lib/image-loader.ts picks the smaller copies. */
export type AlbumPhoto = { src: string; width: number; height: number; preview: string; caption: Text };
/** Files in public/reels: `name`.mp4 and `name`.webp. */
export type AlbumReel = { name: string; seconds: number; label: Text };
export type Chapter = { id: string; title: Text; date: Text; story: Text; photos: AlbumPhoto[]; reels: AlbumReel[] };
export type AlbumSlug = keyof typeof files;
export type TournamentAlbum = {
  slug: AlbumSlug; name: string; date: Text; story: Text; cover: AlbumPhoto; chapters: Chapter[]; photoCount: number; reelCount: number;
};

const same = (name: string): Text => ({ en: name, bs: name, tr: name });
const text = (en: string, bs: string, tr: string): Text => ({ en, bs, tr });

// Only what the photo shows. Games are named where the photographer named the file after them.
const CAPTIONS: Record<string, Text> = {
  air: text("Duel in the air", "Duel u zraku", "Havada mücadele"),
  applause: text("Applause before the awards", "Aplauz prije dodjele", "Ödüllerden önce alkış"),
  avcIst: same("Avcılar – İstanbul"),
  bench: text("On the bench", "Na klupi", "Yedek kulübesinde"),
  best: text("Individual awards", "Pojedinačna priznanja", "Bireysel ödüller"),
  celebration: text("Celebration", "Slavlje", "Kutlama"),
  coach: text("Coach on the sideline", "Trener uz teren", "Kenarda koç"),
  confetti: text("Confetti for the winners", "Konfete za pobjednike", "Şampiyonlara konfeti"),
  dribble: text("Bringing the ball up", "S loptom u rukama", "Top elinde"),
  drive: text("Drive to the basket", "Prodor do koša", "Potaya penetre"),
  everyone: text("Everyone in one photo", "Svi na jednoj fotografiji", "Herkes tek karede"),
  fans: text("Cheering from the stands", "Navijanje s tribina", "Tribünden destek"),
  fansSK: text("Fans from Slovakia", "Navijači iz Slovačke", "Slovakya'dan taraftarlar"),
  feniks: text("Feniks at the opening", "Feniks na otvaranju", "Feniks açılışta"),
  flagME: text("With the flag of Montenegro", "Sa zastavom Crne Gore", "Karadağ bayrağıyla"),
  flagMK: text("With the flag of North Macedonia", "Sa zastavom Sjeverne Makedonije", "Kuzey Makedonya bayrağıyla"),
  flagRS: text("With the flag of Serbia", "Sa zastavom Srbije", "Sırbistan bayrağıyla"),
  flagSI: text("With the flag of Slovenia", "Sa zastavom Slovenije", "Slovenya bayrağıyla"),
  flagSK: text("With the flag of Slovakia", "Sa zastavom Slovačke", "Slovakya bayrağıyla"),
  floor: text("Fight for the ball", "Borba za loptu", "Top mücadelesi"),
  hall: text("Game in front of the stands", "Utakmica pred tribinama", "Tribünlerin önünde maç"),
  handshake: text("Respect after the game", "Pozdrav nakon utakmice", "Maç sonu selamlaşma"),
  huddle: text("Team circle", "Ekipa u krugu", "Takım çemberde"),
  iliIst: same("Ilirija – İstanbul"),
  istRim: same("İstanbul – RIM Basket Košice"),
  krkaHuddle: text("Krka in the circle", "Krka u krugu", "Krka çemberde"),
  krkaTrophy: text("Trophy for Krka", "Pehar za Krku", "Kupa Krka'ya"),
  layup: text("At the basket", "Na korak do koša", "Potanın dibinde"),
  limaBud: same("Limaspor – Budućnost Novi Sad"),
  limaIst: same("Limaspor – İstanbul"),
  lineup: text("All teams on the court", "Sve ekipe na terenu", "Tüm takımlar sahada"),
  medals: text("Medals for the team", "Medalje za ekipu", "Takıma madalya"),
  medalsOn: text("Handing out the medals", "Dodjela medalja", "Madalyalar dağıtılıyor"),
  one: text("One on one", "Jedan na jedan", "Bire bir"),
  opening: text("Opening of the tournament", "Otvaranje turnira", "Turnuvanın açılışı"),
  paint: text("Crowd under the basket", "Gužva pod košem", "Pota altında kalabalık"),
  podgorica: text("Podgorica with the ball", "Podgorica u napadu", "Podgorica hücumda"),
  pressure: text("Up against the block", "Preko ruku odbrane", "Savunmanın üzerinden"),
  referee: text("Referee before the restart", "Sudija pred nastavak igre", "Oyun başlamadan hakem"),
  rimTroti: same("RIM Basket Košice – Troti"),
  scoreboard: text("31 : 36 in the third quarter", "31 : 36 u trećoj četvrtini", "Üçüncü çeyrekte 31 : 36"),
  shot: text("Jump shot", "Skok-šut", "Sıçrayarak şut"),
  stands: text("In the stands", "Na tribinama", "Tribünde"),
  team: text("Team photo", "Ekipna fotografija", "Takım fotoğrafı"),
  timeout: text("Time-out", "Minuta odmora", "Mola"),
  tipoff: text("Tip-off", "Podbacivanje", "Hava atışı"),
  trap: text("No way through", "Nema prolaza", "Geçit yok"),
  trophies: text("Trophies waiting", "Pehari čekaju", "Kupalar bekliyor"),
};

const reel = (name: string, seconds: number, label: Text): AlbumReel => ({ name, seconds, label });
// Non-breaking spaces keep the number next to the word in the narrow day menu.
const day = (n: number) => text(`Day\u00a0${n}`, `Dan\u00a0${n}`, `${n}.\u00a0gün`);
const AWARDS = text("Award ceremony", "Dodjela nagrada", "Ödül töreni");
const reelOf = (n: number) => text(`Day ${n} in motion`, `Dan ${n} u pokretu`, `${n}. günden görüntüler`);

type Draft = { story: Text; cover: [chapter: string, index: number]; chapters: (Omit<Chapter, "photos" | "reels"> & { reels?: AlbumReel[] })[] };

const DRAFTS: Record<AlbumSlug, Draft> = {
  "january-2026": {
    story: text(
      "Three January days at Hotel Hills: an opening under the flags of eight countries, games from morning to night, and confetti at the end.",
      "Tri januarska dana u hotelu Hills: otvaranje pod zastavama osam zemalja, utakmice od jutra do večeri i konfete za kraj.",
      "Hotel Hills'te üç ocak günü: sekiz ülkenin bayrakları altında açılış, sabahtan akşama maçlar ve sonunda konfeti.",
    ),
    cover: ["awards", 8],
    chapters: [
      { id: "day1", title: day(1), date: text("Friday, 16 January", "Petak, 16. januar", "16 Ocak Cuma"), reels: [reel("january-2026-day1", 37.6, reelOf(1))],
        story: text(
          "Games started in the morning. In the late afternoon every team walked onto the court for the opening, and then the ball was up again until the evening.",
          "Utakmice su počele prijepodne. U kasno poslijepodne sve ekipe izašle su na teren na otvaranje, a zatim se igralo do večeri.",
          "Maçlar sabah başladı. Akşamüstü tüm takımlar açılış için sahaya çıktı, ardından akşama kadar oynandı.") },
      { id: "day2", title: day(2), date: text("Saturday, 17 January", "Subota, 17. januar", "17 Ocak Cumartesi"), reels: [reel("january-2026-day2", 57.9, reelOf(2))],
        story: text(
          "The fullest day: games on several courts, also away from Hotel Hills. Fans from Slovakia brought a flag and a drum.",
          "Najpuniji dan: igralo se na više terena, i van hotela Hills. Navijači iz Slovačke donijeli su zastavu i bubanj.",
          "En dolu gün: maçlar Hotel Hills dışında da, birkaç sahada oynandı. Slovakya'dan gelen taraftarlar bayrak ve davul getirdi.") },
      { id: "evening", title: text("Day\u00a02, evening", "Dan\u00a02, večer", "2.\u00a0gün, akşam"), date: text("Saturday, 17 January", "Subota, 17. januar", "17 Ocak Cumartesi"),
        story: text(
          "Six evening games, team by team: RIM Basket Košice, Troti, İstanbul, Limaspor, Avcılar, Ilirija and Budućnost Novi Sad.",
          "Šest večernjih utakmica, ekipa po ekipa: RIM Basket Košice, Troti, İstanbul, Limaspor, Avcılar, Ilirija i Budućnost Novi Sad.",
          "Altı akşam maçı, takım takım: RIM Basket Košice, Troti, İstanbul, Limaspor, Avcılar, Ilirija ve Budućnost Novi Sad.") },
      { id: "day3", title: day(3), date: text("Sunday, 18 January", "Nedjelja, 18. januar", "18 Ocak Pazar"), reels: [reel("january-2026-day3", 155.9, reelOf(3))],
        story: text(
          "The last day of games. The youngest played in the morning, and the stands filled up for the final games in the afternoon.",
          "Posljednji dan utakmica. Najmlađi su igrali prijepodne, a tribine su se napunile za završne utakmice poslijepodne.",
          "Maçların son günü. En küçükler sabah oynadı, öğleden sonraki son maçlarda tribünler doldu.") },
      { id: "awards", title: AWARDS, date: text("Sunday, 18 January", "Nedjelja, 18. januar", "18 Ocak Pazar"),
        story: text(
          "Trophies, medals and individual awards, flags in the players' hands, and confetti for the last winners of the day.",
          "Pehari, medalje i pojedinačna priznanja, zastave u rukama igrača i konfete za posljednje pobjednike dana.",
          "Kupalar, madalyalar ve bireysel ödüller, oyuncuların elinde bayraklar ve günün son şampiyonlarına konfeti.") },
    ],
  },
  "pre-season-2025": {
    story: text(
      "The last rehearsal before the season: three September days at Hotel Hills with Krka, Feniks, a team from Podgorica and others.",
      "Posljednja proba pred sezonu: tri septembarska dana u hotelu Hills s Krkom, Feniksom, ekipom iz Podgorice i drugima.",
      "Sezon öncesi son prova: Krka, Feniks, Podgorica'dan bir takım ve diğerleriyle Hotel Hills'te üç eylül günü.",
    ),
    cover: ["awards", 13],
    chapters: [
      { id: "day1", title: day(1), date: text("Friday, 5 September", "Petak, 5. septembar", "5 Eylül Cuma"), reels: [reel("preseason-2025-day1", 92, reelOf(1))],
        story: text(
          "First games after the summer, first team photos and a lot of running. Play went on until the evening.",
          "Prve utakmice nakon ljeta, prve ekipne fotografije i mnogo trčanja. Igralo se do večeri.",
          "Yazdan sonra ilk maçlar, ilk takım fotoğrafları ve bolca koşu. Oyun akşama kadar sürdü.") },
      { id: "day2", title: day(2), date: text("Saturday, 6 September", "Subota, 6. septembar", "6 Eylül Cumartesi"), reels: [reel("players", 24.6, text("Players about the tournament", "Igrači o turniru", "Oyuncular turnuvayı anlatıyor")), reel("preseason-2025-day2", 56.5, reelOf(2))],
        story: text(
          "Games from morning to night. Between them the players told the camera what they think of the tournament.",
          "Utakmice od jutra do večeri. Između njih su igrači pred kamerom rekli šta misle o turniru.",
          "Sabahtan akşama kadar maçlar. Aralarda oyuncular turnuva hakkında kameraya konuştu.") },
      { id: "day3", title: day(3), date: text("Sunday, 7 September", "Nedjelja, 7. septembar", "7 Eylül Pazar"), reels: [reel("games", 44.5, text("From the games", "S utakmica", "Maçlardan"))],
        story: text(
          "Games from early morning, from the youngest fighting for the ball on the floor to the oldest going up at the basket.",
          "Utakmice od ranog jutra: od najmlađih, koji se za loptu bore na parketu, do najstarijih u skoku pod košem.",
          "Sabahın erken saatinden itibaren maçlar: yerde top için mücadele eden en küçüklerden pota altında yükselen büyüklere.") },
      { id: "awards", title: AWARDS, date: text("Sunday, 7 September", "Nedjelja, 7. septembar", "7 Eylül Pazar"),
        story: text(
          "All teams back on one court for trophies, medals and a rain of confetti.",
          "Sve ekipe ponovo na jednom terenu: pehari, medalje i kiša konfeta.",
          "Tüm takımlar yeniden tek sahada: kupalar, madalyalar ve konfeti yağmuru.") },
    ],
  },
  "spring-2025": {
    story: text(
      "Boys and girls on the same courts: 22 teams from 13 clubs and 6 countries, 44 games and about 300 players in three days.",
      "Dječaci i djevojčice na istim terenima: 22 ekipe iz 13 klubova i 6 zemalja, 44 utakmice i oko 300 igrača u tri dana.",
      "Erkekler ve kızlar aynı sahalarda: 6 ülkeden 13 kulübün 22 takımı, üç günde 44 maç ve yaklaşık 300 oyuncu.",
    ),
    cover: ["awards", 5],
    chapters: [
      { id: "day1", title: day(1), date: text("Friday, 4 April", "Petak, 4. april", "4 Nisan Cuma"), reels: [reel("spring-2025-day1", 73.8, reelOf(1))],
        story: text(
          "Girls and boys opened the tournament. In the afternoon all teams lined up together, and a group from Serbia posed with its flag.",
          "Turnir su otvorile djevojčice i dječaci. Poslijepodne su se postrojile sve ekipe, a grupa iz Srbije slikala se sa svojom zastavom.",
          "Turnuvayı kızlar ve erkekler açtı. Öğleden sonra tüm takımlar bir arada dizildi, Sırbistan'dan gelen grup bayrağıyla poz verdi.") },
      { id: "day2", title: day(2), date: text("Saturday, 5 April", "Subota, 5. april", "5 Nisan Cumartesi"), reels: [reel("spring-2025-day2", 104, reelOf(2))],
        story: text(
          "From ten in the morning to the evening without a break: duels under the flags and plenty of girls' games.",
          "Od deset ujutro do večeri bez predaha: dueli pod zastavama i mnogo utakmica djevojčica.",
          "Sabah ondan akşama kadar aralıksız: bayrakların altında mücadeleler ve bol bol kız maçı.") },
      { id: "day3", title: day(3), date: text("Sunday, 6 April", "Nedjelja, 6. april", "6 Nisan Pazar"), reels: [reel("spring-2025-day3", 96, reelOf(3))],
        story: text(
          "The last games were played at Hotel Hills and Malak, and the stands were full for the end.",
          "Posljednje utakmice igrane su u hotelu Hills i u dvorani Malak, a za kraj su tribine bile pune.",
          "Son maçlar Hotel Hills ve Malak'ta oynandı, kapanışta tribünler doluydu.") },
      { id: "awards", title: AWARDS, date: text("Sunday, 6 April", "Nedjelja, 6. april", "6 Nisan Pazar"),
        story: text(
          "Awards for the best players, medals for the teams and one last photo on the floor.",
          "Priznanja najboljima, medalje za ekipe i još jedna, posljednja fotografija na parketu.",
          "En iyilere ödüller, takımlara madalyalar ve parkede son bir fotoğraf.") },
    ],
  },
  "january-2025": {
    story: text(
      "More than 500 players from seven countries. The first two days are told in video, the last one in photos.",
      "Više od 500 igrača iz sedam zemalja. Prva dva dana pričaju snimci, a posljednji fotografije.",
      "Yedi ülkeden 500'den fazla oyuncu. İlk iki günü videolar, son günü fotoğraflar anlatıyor.",
    ),
    cover: ["awards", 11],
    chapters: [
      { id: "day1", title: day(1), date: text("Friday, 17 January", "Petak, 17. januar", "17 Ocak Cuma"),
        reels: [reel("january-2025-day1", 56.5, reelOf(1)), reel("january-2025-opening", 59.5, text("The opening", "Otvaranje", "Açılış"))],
        story: text(
          "Balls, medals and passes ready on the table, then the first games and the line-up of all teams.",
          "Lopte, medalje i akreditacije spremne na stolu, a onda prve utakmice i postrojavanje svih ekipa.",
          "Toplar, madalyalar ve kartlar masada hazır, ardından ilk maçlar ve tüm takımların dizilişi.") },
      { id: "day2", title: day(2), date: text("Saturday, 18 January", "Subota, 18. januar", "18 Ocak Cumartesi"), reels: [reel("january-2025-day2", 59.5, reelOf(2))],
        story: text("A full Saturday of games.", "Subota puna utakmica.", "Maçlarla dolu bir cumartesi.") },
      { id: "finals", title: day(3), date: text("Sunday, 19 January", "Nedjelja, 19. januar", "19 Ocak Pazar"), reels: [reel("january-2025-finals", 59.7, reelOf(3))],
        story: text("The last games, in front of full stands.", "Posljednje utakmice, pred punim tribinama.", "Dolu tribünler önünde son maçlar.") },
      { id: "awards", title: AWARDS, date: text("Sunday, 19 January", "Nedjelja, 19. januar", "19 Ocak Pazar"),
        story: text(
          "Seven flags above the court, trophies, medals and a group photo with the flag of Slovenia.",
          "Sedam zastava iznad terena, pehari, medalje i zajednička fotografija sa zastavom Slovenije.",
          "Sahanın üstünde yedi bayrak, kupalar, madalyalar ve Slovenya bayrağıyla toplu fotoğraf.") },
    ],
  },
};

function photosOf(slug: AlbumSlug, chapter: string): AlbumPhoto[] {
  const list = (files[slug] as Record<string, (Omit<AlbumPhoto, "caption"> & { caption: string })[]>)[chapter] ?? [];
  return list.map((photo) => ({ ...photo, caption: CAPTIONS[photo.caption] }));
}

/** Tournaments with their own gallery page, newest first. Names and dates come from the list of editions. */
export const TOURNAMENT_ALBUMS: TournamentAlbum[] = EDITIONS.flatMap((edition) => {
  if (!edition.album) return [];
  const { story, cover, chapters: drafts } = DRAFTS[edition.album];
  const chapters = drafts.map((draft) => ({ ...draft, photos: photosOf(edition.album, draft.id), reels: draft.reels ?? [] }));
  return [{
    slug: edition.album, name: edition.name, date: edition.date, story, chapters,
    cover: chapters.find((chapter) => chapter.id === cover[0])!.photos[cover[1]],
    photoCount: chapters.reduce((sum, chapter) => sum + chapter.photos.length, 0),
    reelCount: chapters.reduce((sum, chapter) => sum + chapter.reels.length, 0),
  }];
});

export const findAlbum = (slug: string) => TOURNAMENT_ALBUMS.find((album) => album.slug === slug);
