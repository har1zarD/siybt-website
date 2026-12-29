import type { Text } from "@/i18n/lang";

/** `tall` photos take two rows of the gallery grid. */
export type Shot = Text & { src: string; tall: boolean };

const TALL = ["winter26-under-basket", "spring25-layup", "tipoff-close", "rebound", "city-cathedral", "city-sebilj"];

const shots = (list: [string, string, string, string][]): Shot[] =>
  list.map(([name, en, bs, tr]) => ({ src: `/photos/${name}.webp`, en, bs, tr, tall: TALL.includes(name) }));

/**
 * The gallery page, newest tournament first. Photos of the four named tournaments come from the organiser's Drive (photographer Hardino.ba).
 * The desktop grid has three columns, so photos + tall photos of an album should be divisible by three.
 */
export const ALBUMS: { title: Text; shots: Shot[] }[] = [
  {
    title: { en: "Winter, January 2026", bs: "Zima, januar 2026.", tr: "Kış, Ocak 2026" },
    shots: shots([
      ["winter26-champions", "Champions", "Pobjednici", "Şampiyonlar"],
      ["winter26-dunk", "At the rim", "Na obruču", "Çemberde"],
      ["winter26-under-basket", "Under the basket", "Ispod koša", "Pota altında"],
      ["winter26-bench", "On the bench", "Na klupi", "Yedek kulübesinde"],
      ["winter26-confetti", "Confetti for the winners", "Konfete za pobjednike", "Şampiyonlara konfeti"],
      ["winter26-block", "Duel in the air", "Duel u zraku", "Havada mücadele"],
      ["winter26-dribble", "One on one", "Jedan na jedan", "Bire bir"],
      ["winter26-circle", "Winners' circle", "Pobjednički krug", "Galibiyet çemberi"],
      ["winter26-trophies", "Trophies waiting", "Pehari čekaju", "Kupalar bekliyor"],
      ["winter26-layup", "Through the defence", "Kroz odbranu", "Savunmanın arasından"],
      ["winter26-slovakia", "Medals for Slovakia", "Medalje za Slovačku", "Slovakya'ya madalya"],
      ["winter26-slovenia", "Medals for Slovenia", "Medalje za Sloveniju", "Slovenya'ya madalya"],
      ["winter26-timeout", "Time-out", "Minuta odmora", "Mola"],
      ["winter26-referee", "Referee's call", "Sudijska odluka", "Hakem kararı"],
      ["winter26-two-teams", "Two teams, one photo", "Dvije ekipe, jedna fotografija", "İki takım, tek fotoğraf"],
      ["winter26-flag", "Flag of North Macedonia", "Zastava Sjeverne Makedonije", "Kuzey Makedonya bayrağı"],
      ["winter26-flags", "Flags above the court", "Zastave iznad terena", "Sahanın üstünde bayraklar"],
    ]),
  },
  {
    title: { en: "Pre-Season, September 2025", bs: "Pre-Season, septembar 2025.", tr: "Sezon öncesi, Eylül 2025" },
    shots: shots([
      ["preseason25-confetti", "Award ceremony", "Dodjela nagrada", "Ödül töreni"],
      ["preseason25-drive", "Past the defender", "Pored odbrane", "Savunmacıyı geçerken"],
      ["preseason25-huddle", "Team talk", "Dogovor ekipe", "Takım toplantısı"],
      ["preseason25-pass", "Looking for a teammate", "Traži se saigrač", "Takım arkadaşını ararken"],
      ["preseason25-feniks", "Feniks with the flag", "Feniks sa zastavom", "Feniks bayrakla"],
      ["preseason25-everyone", "Everyone on the court", "Svi na terenu", "Herkes sahada"],
    ]),
  },
  {
    title: { en: "Spring, April 2025", bs: "Proljeće, april 2025.", tr: "Bahar, Nisan 2025" },
    shots: shots([
      ["spring25-girls", "Joy after the game", "Radost nakon utakmice", "Maç sonu sevinci"],
      ["spring25-layup", "Fight at the basket", "Borba pod košem", "Potada mücadele"],
      ["spring25-dribble", "Low dribble", "Niski dribling", "Alçak dripling"],
      ["spring25-bench", "Eyes on the game", "Pogled na utakmicu", "Gözler maçta"],
      ["spring25-timeout", "All in the circle", "Svi u krugu", "Herkes çemberde"],
    ]),
  },
  {
    title: { en: "Winter Cup, January 2025", bs: "Winter Cup, januar 2025.", tr: "Kış Kupası, Ocak 2025" },
    shots: shots([
      ["winter25-champions", "Winners with the trophy", "Pobjednici s peharom", "Kupayla şampiyonlar"],
      ["winter25-medals", "Medals and a trophy", "Medalje i pehar", "Madalyalar ve kupa"],
      ["winter25-shot", "Shot over the block", "Šut preko bloka", "Blok üstünden şut"],
    ]),
  },
  {
    title: { en: "More from our tournaments", bs: "Još s naših turnira", tr: "Turnuvalarımızdan daha fazlası" },
    shots: shots([
      ["layup-crowd", "Drive to the basket", "Prodor do koša", "Potaya penetre"],
      ["tipoff-close", "Tip-off", "Podbacivanje", "Hava atışı"],
      ["rebound", "Rebound", "Skok", "Ribaund"],
      ["coach-back", "Time-out", "Minuta odmora", "Mola"],
      ["layup-red", "Layup", "Polaganje", "Turnike"],
      ["huddle-girls-red", "Team talk", "Dogovor ekipe", "Takım toplantısı"],
      ["trophy-lift", "Trophy lift", "Podizanje pehara", "Kupa töreni"],
      ["celebration-red", "Celebration", "Slavlje", "Kutlama"],
      ["huddle-white", "All together", "Svi zajedno", "Hep birlikte"],
      ["city-cathedral", "At the cathedral", "Ispred katedrale", "Katedralin önünde"],
      ["flags-hills", "Flags in the hall", "Zastave u dvorani", "Salondaki bayraklar"],
      ["tipoff-hills", "Start of the game", "Početak utakmice", "Maç başlıyor"],
      ["team-girls-blue", "Before the game", "Pred utakmicu", "Maç öncesi"],
      ["city-sebilj", "At the Sebilj", "Ispred Sebilja", "Sebil'in önünde"],
      ["player-scoreboard-back", "Eyes on the score", "Pogled na semafor", "Gözler skorda"],
      ["shot-in-air", "Shot in the air", "Lopta u zraku", "Top havada"],
      ["celebration-court", "Joy on the court", "Radost na terenu", "Sahada sevinç"],
      ["action-wide-hills", "Jump shot", "Skok-šut", "Sıçrayarak şut"],
      ["stands-hills", "In the stands", "Na tribinama", "Tribünde"],
      ["court-hills-wide", "Hotel Hills court", "Teren u hotelu Hills", "Hotel Hills sahası"],
      ["opening-hills", "All teams on the court", "Sve ekipe na terenu", "Tüm takımlar sahada"],
      ["ceremony-ksc", "Line-up of the teams", "Postrojavanje ekipa", "Takımların sıralanışı"],
      ["arena-ksc-wide", "View from the stands", "Pogled s tribina", "Tribünden görünüm"],
    ]),
  },
];

/** All photos in page order, for the full-screen viewer. */
export const GALLERY = ALBUMS.flatMap((album) => album.shots);

export const HOME_SHOTS = [
  "winter26-champions", "winter26-dunk", "spring25-girls", "winter26-bench",
  "winter26-block", "preseason25-huddle", "winter26-confetti", "preseason25-drive",
].map((name) => GALLERY.find((shot) => shot.src === `/photos/${name}.webp`)!);

/** Short videos of the September 2025 tournament, files in public/reels. */
export const REELS: (Text & { name: string; seconds: number })[] = [
  { name: "players", seconds: 24.6, en: "Players about the tournament", bs: "Igrači o turniru", tr: "Oyuncular turnuvayı anlatıyor" },
  { name: "games", seconds: 44.5, en: "From the games", bs: "S utakmica", tr: "Maçlardan" },
];
