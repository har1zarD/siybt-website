import type { Text } from "@/i18n/lang";

// Public information from the organiser. The schedule is in ./tournament.
export const CONTACT = {
  name: "Hasan Ibrahimoglu",
  organization: "BT Organization",
  role: { en: "Founder", bs: "Osnivač", tr: "Kurucu" },
  whatsapp: "+90 532 364 71 56",
  whatsappUrl: "https://wa.me/905323647156",
  phone: "+387 62 530 374",
  phoneUrl: "tel:+38762530374",
  email: "ibrahimogluh@gmail.com",
  instagram: "https://www.instagram.com/bt.org_sarajevo.basketball/",
  facebook: "https://www.facebook.com/ibrahimogluh",
} as const;

export const LOGOS = {
  crest: "/brand/sarajevo-winter-crest.webp",
  bt: "/brand/bt-organization.webp",
} as const;

export const EVENT = {
  name: "Sarajevo Winter",
  title: {
    en: "7th International Basketball Tournament",
    bs: "7. međunarodni košarkaški turnir",
    tr: "7. Uluslararası Basketbol Turnuvası",
  },
  year: 2027,
  timeZone: "Europe/Sarajevo",
  start: "2027-01-21T00:00:00+01:00",
  endDate: "2027-01-24",
  endExclusive: "2027-01-25T00:00:00+01:00",
  dateNumeric: "21 – 24 / 01 / 2027",
  date: { en: "21–24 January 2027", bs: "21–24. januara 2027.", tr: "21–24 Ocak 2027" },
  days: { thu: 21, fri: 22, sat: 23, sun: 24 },
  mainVenue: "Hills Sports Center, Hotel Hills",
  registrationOpen: false,
  teams: 79,
  athletes: 1000,
  clubs: 37,
  countries: 14,
  courts: 9,
  minGames: 4,
  quarters: 4,
  quarterMinutes: 10,
  minAthletes: 12,
  rules: "FIBA",
  referees: {
    en: "Official referees of the Basketball Federation of Bosnia and Herzegovina",
    bs: "Službene sudije Košarkaškog saveza Bosne i Hercegovine",
    tr: "Bosna-Hersek Basketbol Federasyonu'nun resmi hakemleri",
  },
  coverage: {
    en: "Live stream and online statistics",
    bs: "Prijenos uživo i online statistika",
    tr: "Canlı yayın ve çevrimiçi istatistik",
  },
} as const;

export const TOURNAMENT_START = new Date(EVENT.start);

// Age groups with many teams play as two separate draws, A and B.
const division = (gender: "M" | "F", age: number, draw = "") => {
  const label = `U${age}${draw && `-${draw}`}`;
  return {
    code: gender === "F" ? `${label}F` : label,
    label,
    year: EVENT.year - age,
    age,
    gender,
    name: {
      en: `${gender === "M" ? "Boys" : "Girls"} ${label}`,
      bs: `${gender === "M" ? "Dječaci" : "Djevojčice"} ${label}`,
      tr: `${gender === "M" ? "Erkekler" : "Kızlar"} ${label}`,
    },
  };
};

export const CATEGORIES = [
  division("M", 11), division("M", 12, "A"), division("M", 12, "B"), division("M", 13, "A"), division("M", 13, "B"),
  division("M", 14), division("M", 15, "A"), division("M", 15, "B"), division("M", 16), division("M", 17), division("M", 18),
  division("F", 14), division("F", 15),
];

// Introductions are shortened from the organiser's own country posts (Lithuania and North Macedonia written to match).
export const COUNTRIES = [
  { code: "BA", en: "Bosnia and Herzegovina", bs: "Bosna i Hercegovina", tr: "Bosna-Hersek",
    intro: {
      en: "KK Bosna were champions of Europe in 1979 with Mirza Delibašić, and the national team carries the name Dragons. Jusuf Nurkić and Džanan Musa grew up here.",
      bs: "KK Bosna je 1979. bila prvak Evrope s Mirzom Delibašićem, a reprezentaciju svi zovu Zmajevi. Odavde su i Jusuf Nurkić i Džanan Musa.",
      tr: "KK Bosna, 1979'da Mirza Delibašić ile Avrupa şampiyonu oldu; milli takımın lakabı Ejderhalar. Jusuf Nurkić ve Džanan Musa da burada yetişti.",
    } },
  { code: "HR", en: "Croatia", bs: "Hrvatska", tr: "Hırvatistan",
    intro: {
      en: "The country of Dražen Petrović, Toni Kukoč and Dino Rađa. Four clubs bring that school of basketball to Sarajevo.",
      bs: "Zemlja Dražena Petrovića, Tonija Kukoča i Dina Rađe. Četiri kluba donose tu školu košarke u Sarajevo.",
      tr: "Dražen Petrović, Toni Kukoč ve Dino Rađa'nın ülkesi. Dört kulüp bu basketbol okulunu Saraybosna'ya getiriyor.",
    } },
  { code: "SI", en: "Slovenia", bs: "Slovenija", tr: "Slovenya",
    intro: {
      en: "Unbeaten champions of Europe in 2017 and the home of Luka Dončić.",
      bs: "Neporaženi prvaci Evrope 2017. i domovina Luke Dončića.",
      tr: "2017'nin namağlup Avrupa şampiyonu ve Luka Dončić'in vatanı.",
    } },
  { code: "RS", en: "Serbia", bs: "Srbija", tr: "Sırbistan",
    intro: {
      en: "Professors of basketball: tough defence, discipline and patience until the right shot opens up.",
      bs: "Profesori košarke: čvrsta odbrana, disciplina i strpljenje dok se ne otvori pravi šut.",
      tr: "Basketbolun profesörleri: sert savunma, disiplin ve doğru şut açılana kadar sabır.",
    } },
  { code: "ME", en: "Montenegro", bs: "Crna Gora", tr: "Karadağ",
    intro: {
      en: "Small in size, tall under the basket. Nikola Vučević comes from here, and so do five clubs at this tournament.",
      bs: "Mala zemlja, a visoka pod košem. Odavde je Nikola Vučević, a na turnir stiže i pet klubova.",
      tr: "Küçük bir ülke ama pota altında uzun. Nikola Vučević buralı; turnuvaya beş kulüp geliyor.",
    } },
  { code: "TR", en: "Türkiye", bs: "Turska", tr: "Türkiye",
    intro: {
      en: "Basketball is the second most loved sport in Türkiye, and the national team won World Championship silver in 2010.",
      bs: "Košarka je drugi najomiljeniji sport u Turskoj, a reprezentacija je 2010. osvojila srebro na Svjetskom prvenstvu.",
      tr: "Basketbol Türkiye'nin en sevilen ikinci sporu; milli takım 2010 Dünya Şampiyonası'nda gümüş madalya kazandı.",
    } },
  { code: "DE", en: "Germany", bs: "Njemačka", tr: "Almanya",
    intro: {
      en: "World champions in 2023. From Dirk Nowitzki to Dennis Schröder and Franz Wagner.",
      bs: "Prvaci svijeta 2023. Od Dirka Nowitzkog do Dennisa Schrödera i Franza Wagnera.",
      tr: "2023 dünya şampiyonu. Dirk Nowitzki'den Dennis Schröder ve Franz Wagner'e.",
    } },
  { code: "CH", en: "Switzerland", bs: "Švicarska", tr: "İsviçre",
    intro: {
      en: "Thabo Sefolosha and Clint Capela opened the way to the NBA, and youth academies keep growing.",
      bs: "Thabo Sefolosha i Clint Capela otvorili su put do NBA lige, a omladinske akademije i dalje rastu.",
      tr: "Thabo Sefolosha ve Clint Capela NBA yolunu açtı; altyapı akademileri büyümeye devam ediyor.",
    } },
  { code: "SE", en: "Sweden", bs: "Švedska", tr: "İsveç",
    intro: {
      en: "The longest road from the north. Swedish basketball is on the rise, with players such as Bobi Klintman.",
      bs: "Najduži put sa sjevera. Švedska košarka je u usponu, s igračima kao što je Bobi Klintman.",
      tr: "Kuzeyden gelen en uzun yol. İsveç basketbolu, Bobi Klintman gibi oyuncularla yükselişte.",
    } },
  { code: "CZ", en: "Czechia", bs: "Češka", tr: "Çekya",
    intro: {
      en: "A long tradition, from Jiří Zídek to Jan Veselý and Tomáš Satoranský.",
      bs: "Duga tradicija, od Jiříja Zídeka do Jana Veselog i Tomáša Satoranskog.",
      tr: "Jiří Zídek'ten Jan Veselý ve Tomáš Satoranský'ye uzanan köklü bir gelenek.",
    } },
  { code: "LT", en: "Lithuania", bs: "Litvanija", tr: "Litvanya",
    intro: {
      en: "In Lithuania basketball comes first. This is the country of Arvydas Sabonis and Šarūnas Jasikevičius.",
      bs: "U Litvaniji je košarka na prvom mjestu. Ovo je zemlja Arvydasa Sabonisa i Šarūnasa Jasikevičiusa.",
      tr: "Litvanya'da basketbol her şeyden önce gelir. Arvydas Sabonis ve Šarūnas Jasikevičius'un ülkesi.",
    } },
  { code: "MK", en: "North Macedonia", bs: "Sjeverna Makedonija", tr: "Kuzey Makedonya",
    intro: {
      en: "Fourth in Europe in 2011, one of the great surprises in EuroBasket history.",
      bs: "Četvrti u Evropi 2011, jedno od najvećih iznenađenja u historiji Eurobasketa.",
      tr: "2011'de Avrupa dördüncüsü; EuroBasket tarihinin en büyük sürprizlerinden biri.",
    } },
  { code: "BG", en: "Bulgaria", bs: "Bugarska", tr: "Bulgaristan",
    intro: {
      en: "European silver in 1957 and bronze in 1961, and today Sasha Vezenkov.",
      bs: "Evropsko srebro 1957. i bronza 1961, a danas Sasha Vezenkov.",
      tr: "1957'de Avrupa gümüşü, 1961'de bronzu; bugün ise Sasha Vezenkov.",
    } },
  { code: "SK", en: "Slovakia", bs: "Slovačka", tr: "Slovakya",
    intro: {
      en: "We aim high, they say. Slovak teams bring colour to the stands and parents who never stop cheering.",
      bs: "Kažu da ciljaju visoko. Slovačke ekipe donose boje na tribine i roditelje koji ne prestaju navijati.",
      tr: "Hedefimiz yüksek, diyorlar. Slovak takımları tribünlere renk ve tezahüratı hiç kesmeyen veliler getiriyor.",
    } },
] as const satisfies readonly (Text & { code: string; intro: Text })[];

export const CLUBS: Record<(typeof COUNTRIES)[number]["code"], readonly string[]> = {
  BA: ["KK Bosna BH Telecom", "KK Ilidža", "KK MVP Sarajevo", "Huskies", "KK Radnički Goražde", "KK Lokomotiva Mostar"],
  HR: ["KK Belišće", "KK Dubrava", "KK Larus", "KK Vrijednosnice Osijek"],
  SI: ["Kansai Helios Domžale", "KK Triglav"],
  RS: ["KK Danubius", "Basketball Academy Vizura", "ŽKK Proleter", "KK Budućnost Novi Sad", "KK Čubi"],
  ME: ["KK Mne Team Nikšić", "KK Nikšić Basket", "KK Probasket 2005", "OKK Montenegro", "ŽKK Bar Basket"],
  TR: ["Göztepe Basketbol Akademi", "Çengel Akademi", "Lima Spor Kulübü", "Irmak Okulları Spor Kulübü"],
  DE: ["Dresden Titans"],
  CH: ["BC Rivers"],
  SE: ["Drillo Basketball"],
  CZ: ["BŠ Tygři Praha"],
  LT: ["VKM Basketball"],
  MK: ["BC Feniks 2010"],
  BG: ["BC Spartak Pleven"],
  SK: ["RIM Basket Košice", "Basketbal Malacky", "BK Pezinok"],
};

/** Clubs in the schedule whose country the organiser has not given. */
export const CLUBS_WITHOUT_COUNTRY: readonly string[] = ["All4u Travel"];

// Club crests from the organiser's welcome posters, files in public/clubs.
export const CRESTS: Record<string, string> = {
  "KK Bosna BH Telecom": "bosna",
  "KK Ilidža": "ilidza",
  "KK MVP Sarajevo": "mvp",
  "Huskies": "huskies",
  "KK Radnički Goražde": "radnicki",
  "KK Lokomotiva Mostar": "lokomotiva",
  "KK Belišće": "belisce",
  "KK Dubrava": "dubrava",
  "KK Larus": "larus",
  "KK Vrijednosnice Osijek": "vros",
  "Kansai Helios Domžale": "domzale",
  "KK Triglav": "triglav",
  "KK Danubius": "danubius",
  "Basketball Academy Vizura": "vizura",
  "ŽKK Proleter": "proleter",
  "KK Budućnost Novi Sad": "buducnost-ns",
  "KK Čubi": "cubi",
  "KK Mne Team Nikšić": "mne-team",
  "KK Nikšić Basket": "niksic",
  "KK Probasket 2005": "probasket",
  "OKK Montenegro": "montenegro",
  "ŽKK Bar Basket": "bar-basket",
  "Göztepe Basketbol Akademi": "goztepe",
  "Çengel Akademi": "cengel",
  "Lima Spor Kulübü": "lima",
  "Irmak Okulları Spor Kulübü": "irmak",
  "Dresden Titans": "titans",
  "BC Rivers": "rivers",
  "Drillo Basketball": "drillo",
  "BŠ Tygři Praha": "tygri",
  "VKM Basketball": "vilnius",
  "BC Feniks 2010": "feniks",
  "BC Spartak Pleven": "spartak",
  "RIM Basket Košice": "rim",
  "Basketbal Malacky": "malacky",
  "BK Pezinok": "pezinok",
  "All4u Travel": "all4u",
};

export type Venue = {
  id: string;
  name: string;
  /** Court names as they appear in the schedule. */
  courts: readonly string[];
  primary?: boolean;
  address: string;
  lat: number;
  lng: number;
  photos: readonly string[];
  /** Said on the photo when it shows the building or complex, not the court itself. */
  caption?: Text;
};

// Addresses and photos come from each hall's own website, map points from OpenStreetMap (24 December 2026).
export const VENUES: readonly Venue[] = [
  {
    id: "hills", name: "Hotel Hills", courts: ["Hills 2", "Hills 3", "Hills 4"], primary: true, address: "Butmirska cesta 18, Ilidža", lat: 43.82681, lng: 18.31317,
    photos: ["/photos/court-hills-wide.webp", "/venues/hills1-b.webp", "/photos/opening-hills.webp"],
  },
  {
    id: "malak", name: "Malak", courts: ["Malak"], address: "Hrasnička cesta bb, Ilidža", lat: 43.82325, lng: 18.30907,
    photos: ["/venues/malak-1.webp", "/venues/malak-2.webp"],
  },
  {
    id: "richmond", name: "Richmond College", courts: ["Richmond College"], address: "Francuske revolucije bb, Ilidža", lat: 43.81888, lng: 18.31117,
    photos: ["/venues/richmond-hall.webp", "/venues/richmond.webp"],
  },
  {
    id: "goran-cengic", name: "Goran Čengić", courts: ["Goran Čengić"], address: "Bulevar Ivice Osima 23, Grbavica", lat: 43.84738, lng: 18.38886,
    photos: ["/venues/goran-cengic.webp"],
  },
  {
    id: "skenderija", name: "Skenderija", courts: ["Skenderija 1", "Skenderija 2"], address: "Terezije bb, Sarajevo", lat: 43.85436, lng: 18.41436,
    photos: ["/venues/skenderija.webp"], caption: { en: "Skenderija Centre", bs: "Centar Skenderija", tr: "Skenderija Merkezi" },
  },
  {
    id: "ivan-pavao", name: "Ivan Pavao II", courts: ["Ivan Pavao II"], address: "Gatačka 18, Sarajevo", lat: 43.84528, lng: 18.36278,
    photos: ["/venues/ivan-pavao.webp"],
  },
];

export const VENUE_SUMMARY = {
  courts: EVENT.courts,
  locations: VENUES.length,
  mainVenue: EVENT.mainVenue,
  mainCourts: VENUES.find((v) => v.primary)!.courts.length,
};

export const COURTS = VENUES.flatMap((venue) => venue.courts);

/** Games on these courts are streamed. */
export const STREAMED = ["Hills 3", "Goran Čengić", "Skenderija 1"];

export const PACKAGE = {
  price: { en: "Price on request", bs: "Cijena na upit", tr: "Fiyat için iletişime geçin" },
  nights: [2, 3, 4],
  terms: {
    en: `Teams must have at least ${EVENT.minAthletes} athletes. Parents can request a special offer from the organiser.`,
    bs: `Ekipa mora imati najmanje ${EVENT.minAthletes} sportista. Roditelji mogu zatražiti posebnu ponudu od organizatora.`,
    tr: `Takımlarda en az ${EVENT.minAthletes} sporcu bulunmalıdır. Veliler organizatörden özel teklif isteyebilir.`,
  },
  includes: {
    en: [
      "Full board with three buffet meals a day",
      "All tournament costs, including courts, referees and health and safety measures",
      "Transfers to and from Sarajevo Airport",
      "Trophies and medals",
      "Photos, videos and reels",
      "Bottled water and ice",
      "Access to the hotel’s indoor pool",
      "One coach per team and the bus driver stay free",
    ],
    bs: [
      "Puni pansion s tri obroka dnevno na bazi švedskog stola",
      "Svi troškovi organizacije turnira, uključujući dvorane, sudije te zdravstvene i sigurnosne mjere",
      "Prijevoz od i do Međunarodnog aerodroma Sarajevo",
      "Pehari i medalje",
      "Fotografije, videozapisi i kratki snimci za društvene mreže",
      "Flaširana voda i led",
      "Korištenje zatvorenog hotelskog bazena",
      "Besplatan boravak za jednog trenera po ekipi i vozača autobusa",
    ],
    tr: [
      "Günde üç öğün açık büfe tam pansiyon",
      "Salonlar, hakemler, sağlık ve güvenlik önlemleri dahil tüm turnuva giderleri",
      "Saraybosna Havalimanı geliş ve dönüş transferleri",
      "Kupa ve madalyalar",
      "Fotoğraflar, videolar ve reels çekimleri",
      "Şişe su ve buz",
      "Otelin kapalı havuzunun kullanımı",
      "Takım başına bir antrenör ve otobüs şoförü ücretsiz konaklar",
    ],
  },
} as const;

export type Hotel = {
  id: "hills" | "hollywood";
  name: string;
  stars: 4 | 5;
  address: string;
  area: string;
  url: string;
  images: (Text & { src: string })[];
};

export const HOTELS: readonly Hotel[] = [
  {
    id: "hills",
    name: "Hotel Hills",
    stars: 5,
    address: "Butmirska cesta 18, Ilidža",
    area: "Ilidža",
    url: "https://hotelhills.ba/",
    images: [
      { src: "/hotels/hills-exterior.webp", en: "Hotel at night", bs: "Hotel noću", tr: "Gece otel" },
      { src: "/hotels/hills-room.webp", en: "Guest room", bs: "Hotelska soba", tr: "Otel odası" },
      { src: "/hotels/hills-interior.webp", en: "Twin room", bs: "Soba s dva kreveta", tr: "İki yataklı oda" },
      { src: "/hotels/hills-spa.webp", en: "Guest room", bs: "Hotelska soba", tr: "Otel odası" },
    ],
  },
  {
    id: "hollywood",
    name: "Hotel Hollywood",
    stars: 4,
    address: "Dr. Mustafe Pintola 23, Ilidža",
    area: "Ilidža",
    url: "https://www.hotel-hollywood.ba/",
    images: [
      { src: "/hotels/hollywood-exterior.webp", en: "Hotel exterior", bs: "Pogled na hotel", tr: "Otelin dış görünümü" },
      { src: "/hotels/hollywood-room.webp", en: "Restaurant", bs: "Restoran", tr: "Restoran" },
      { src: "/hotels/hollywood-interior.webp", en: "Massage room", bs: "Prostorija za masažu", tr: "Masaj odası" },
      { src: "/hotels/hollywood-event.webp", en: "Conference room", bs: "Konferencijska sala", tr: "Konferans salonu" },
    ],
  },
];

// Earlier events by the same organiser: his posters, the 2025 press report, and his own list and photos.
// `album` is the page in the gallery (src/lib/albums.ts); null where we have no photos of that event.
export const EDITIONS = [
  {
    name: "Sarajevo Spring",
    album: null,
    date: { en: "15–17 May 2026", bs: "15–17. maja 2026.", tr: "15–17 Mayıs 2026" },
    note: {
      en: "24 teams from 15 clubs and 7 countries played 48 games in 4 halls.",
      bs: "24 ekipe iz 15 klubova i 7 zemalja odigrale su 48 utakmica u 4 dvorane.",
      tr: "7 ülkeden 15 kulübün 24 takımı 4 salonda 48 maç oynadı.",
    },
  },
  {
    name: "Sarajevo Winter",
    album: "winter-2026",
    date: { en: "16–18 January 2026", bs: "16–18. januara 2026.", tr: "16–18 Ocak 2026" },
    note: {
      en: "The finals and the award ceremony were held at Hotel Hills, under the flags of eight countries.",
      bs: "Finala i dodjela nagrada održani su u hotelu Hills, pod zastavama osam zemalja.",
      tr: "Finaller ve ödül töreni, sekiz ülkenin bayrakları altında Hotel Hills'te yapıldı.",
    },
  },
  {
    name: "Sarajevo Pre-Season",
    album: "pre-season-2025",
    date: { en: "5–7 September 2025", bs: "5–7. septembra 2025.", tr: "5–7 Eylül 2025" },
    note: {
      en: "Krka, Feniks and a team from Podgorica were among those who warmed up for the season at Hotel Hills.",
      bs: "Za sezonu su se u hotelu Hills zagrijavali, između ostalih, Krka, Feniks i ekipa iz Podgorice.",
      tr: "Krka, Feniks ve Podgorica'dan bir takım, Hotel Hills'te sezona hazırlananlar arasındaydı.",
    },
  },
  {
    name: "Sarajevo Spring",
    album: "spring-2025",
    date: { en: "4–6 April 2025", bs: "4–6. aprila 2025.", tr: "4–6 Nisan 2025" },
    note: {
      en: "Boys and girls played, with teams from Sarajevo and Podgorica among them.",
      bs: "Igrali su i dječaci i djevojčice, među njima ekipe iz Sarajeva i Podgorice.",
      tr: "Erkek ve kız takımları oynadı; aralarında Saraybosna ve Podgorica'dan takımlar vardı.",
    },
  },
  {
    name: "Sarajevo Winter",
    album: "winter-2025",
    date: { en: "17–19 January 2025", bs: "17–19. januara 2025.", tr: "17–19 Ocak 2025" },
    note: {
      en: "More than 500 players came from 7 countries.",
      bs: "Igralo je više od 500 igrača iz 7 zemalja.",
      tr: "7 ülkeden 500'den fazla oyuncu katıldı.",
    },
  },
  {
    name: "Sarajevo U16",
    album: null,
    date: { en: "24–26 November 2023", bs: "24–26. novembra 2023.", tr: "24–26 Kasım 2023" },
    note: {
      en: "Fenerbahçe won the title. Bayern, Budućnost VOLI and KK Ilidža played at Hotel Hills too.",
      bs: "Titulu je osvojio Fenerbahçe. U hotelu Hills igrali su i Bayern, Budućnost VOLI i KK Ilidža.",
      tr: "Şampiyon Fenerbahçe oldu. Hotel Hills'te Bayern, Budućnost VOLI ve KK Ilidža da oynadı.",
    },
  },
] as const;
