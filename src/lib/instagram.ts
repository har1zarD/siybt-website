import { ANNOUNCED_CLUBS, normalize } from "./data";
import { COUNTRIES, EVENT, LOGOS } from "./facts";
import { GALLERY } from "./gallery";
import { DRAWS, GAMES, isTeam, standings, teamsIn } from "./tournament/schedule";
import { RESULTS } from "./tournament/results";
import type { Side } from "./tournament/types";
import type { Lang } from "@/i18n/lang";

/** `shots` is how many photos each look uses; `data` marks posts filled with results or players. */
export const KINDS = {
  announcement: { label: "Announcement", looks: ["Cover", "Split", "Type only"], shots: [1, 1, 0], data: false },
  photo: { label: "Photo", looks: ["Frame", "Four photos", "Full bleed"], shots: [1, 4, 1], data: false },
  recap: { label: "Highlights", looks: ["Mosaic", "Film strip"], shots: [3, 3], data: false },
  countdown: { label: "Countdown", looks: ["Photo"], shots: [1], data: false },
  quote: { label: "Quote", looks: ["Portrait", "Type only"], shots: [1, 0], data: false },
  partner: { label: "Partner", looks: ["Photo", "Solid"], shots: [2, 1], data: false },
  numbers: { label: "Numbers", looks: ["Photo"], shots: [1], data: false },
  match: { label: "Game day", looks: ["Two photos", "Crests"], shots: [2, 1], data: true },
  schedule: { label: "Schedule", looks: ["Rows"], shots: [1], data: true },
  result: { label: "Result", looks: ["Photo", "Crests"], shots: [1, 0], data: true },
  results: { label: "All results", looks: ["Rows"], shots: [1], data: true },
  standings: { label: "Standings", looks: ["Table"], shots: [1], data: true },
  champion: { label: "Champions", looks: ["Celebration", "Crest"], shots: [1, 0], data: true },
  five: { label: "Best five", looks: ["Court"], shots: [5], data: true },
  mvp: { label: "MVP", looks: ["Panel", "Full photo"], shots: [1, 1], data: true },
  leaders: { label: "Top performers", looks: ["Rows"], shots: [4], data: true },
  club: { label: "Club", looks: ["Photo", "Club colours"], shots: [1, 0], data: false },
  clubs: { label: "All clubs", looks: ["Wall"], shots: [0], data: false },
  country: { label: "Country", looks: ["Flag"], shots: [0], data: false },
} as const satisfies Record<string, { label: string; looks: readonly string[]; shots: readonly number[]; data: boolean }>;

export const COLORS = {
  blue: { label: "Winter", tone: "#004aad", accent: "#ffde59" },
  black: { label: "Gold", tone: "#131315", accent: "#ffd780" },
  ice: { label: "Ice", tone: "#d3e8ff", accent: "#004aad" },
  red: { label: "Flame", tone: "#b21b36", accent: "#ffb583" },
  teal: { label: "Mint", tone: "#076b65", accent: "#80ffcf" },
  purple: { label: "Violet", tone: "#6234b7", accent: "#e1baff" },
} as const;
export const FORMATS = {
  post: { label: "Post", ratio: "4:5", width: 1080, height: 1350 },
  story: { label: "Story", ratio: "9:16", width: 1080, height: 1920 },
  square: { label: "Square", ratio: "1:1", width: 1080, height: 1080 },
} as const;
export const STAGES = ["group", "semifinal", "final"] as const;
export const DAYS = ["thu", "fri", "sat", "sun"] as const;
export const POSITIONS = ["C", "PF", "SF", "SG", "PG"] as const;
export const STATS = ["pts", "reb", "ast", "val"] as const;
export const FIGURES = ["teams", "athletes", "clubs", "countries", "courts"] as const;
export const MAX_ROWS = 6;

export type Kind = keyof typeof KINDS;
/** One photo with the part that stays in view, in percent, and how much it is enlarged. */
export type Shot = { url: string; x: number; y: number; zoom: number };
export type Row = { home: string; away: string; homeScore: string; awayScore: string; time: string; court: string };
export type Player = { name: string; club: string } & Record<(typeof STATS)[number], string>;
export type Line = { club: string; wins: string; losses: string; diff: string };
export type Post = {
  kind: Kind;
  look: number;
  color: keyof typeof COLORS;
  accent: string;
  modern: boolean;
  effects: boolean;
  mono: boolean;
  logo: boolean;
  footer: boolean;
  format: keyof typeof FORMATS;
  lang: Lang;
  shots: Shot[];
  club: string;
  country: string;
  category: string;
  group: string;
  figures: Partial<Record<(typeof FIGURES)[number], string>>;
  stage: (typeof STAGES)[number];
  day: (typeof DAYS)[number];
  countdown: string;
  title: string;
  subtitle: string | null;
  caption: string | null;
  winner: string;
  rows: Row[];
  /** Best five from centre to point guard; one leader per statistic; the MVP alone. */
  players: Record<"five" | "leaders" | "mvp", Player[]>;
  table: Line[];
  /** The scores and players are made up. */
  example: boolean;
};

export type Photo = { id: string; url: string; name?: string };

export const SITE_PHOTOS = GALLERY.map(({ src, en, bs, tr }) => ({
  id: src, url: src, name: en, keywords: normalize(`${src} ${en} ${bs} ${tr}`),
}));

// Where the action is in the site photos, so an upright crop does not cut the player.
const FOCUS: Record<string, [number, number]> = {
  "action-wide-hills": [28, 50], "celebration-court": [48, 40], "coach-back": [60, 50], "court-hills-wide": [60, 50],
  "flags-hills": [22, 50], "huddle-girls-red": [45, 60], "layup-crowd": [26, 40], "player-scoreboard-back": [32, 50],
  "shot-in-air": [30, 50], "team-girls-blue": [72, 50], "tipoff-hills": [58, 40],
  "winter26-dunk": [32, 42], "winter26-layup": [45, 35], "winter26-block": [40, 36], "tipoff-close": [53, 25],
};

export function shotOf(url: string): Shot {
  const [x, y] = FOCUS[url.replace(/^\/photos\/|\.webp$/g, "")] ?? [50, 50];
  return { url, x, y, zoom: 1 };
}

const EMPTY_ROW: Row = { home: ANNOUNCED_CLUBS[0].name, away: ANNOUNCED_CLUBS[7].name, homeScore: "", awayScore: "", time: "", court: "" };
const EMPTY_PLAYER: Player = { name: "", club: ANNOUNCED_CLUBS[0].name, pts: "", reb: "", ast: "", val: "" };

export const emptyRow = () => ({ ...EMPTY_ROW });
export const emptyData = () => ({
  winner: "",
  rows: [emptyRow()],
  players: {
    five: POSITIONS.map(() => ({ ...EMPTY_PLAYER })),
    leaders: STATS.map(() => ({ ...EMPTY_PLAYER })),
    mvp: [{ ...EMPTY_PLAYER }],
  },
  table: ANNOUNCED_CLUBS.slice(0, 5).map(({ name }) => ({ club: name, wins: "", losses: "", diff: "" })),
  example: false,
});

const SCORES = [[58, 49], [44, 52], [61, 55], [47, 50], [66, 41], [53, 57]];
const PLAYER_NAMES = ["Luka Vidmar", "Emir Koch", "Filip Rosić", "Jan Demir", "Marko Lenz"];

const clubName = (side: Side) => isTeam(side) ? ANNOUNCED_CLUBS.find(({ crest }) => crest === side.club.crest)?.name : undefined;

export function groupTable(group: string) {
  const rows = standings(group);
  const started = rows.some((row) => row.played);
  const table = rows.flatMap(({ team, wins, losses, diff }): Line[] => {
    const club = clubName(team);
    if (!club) return [];
    return [{ club, wins: started ? String(wins) : "", losses: started ? String(losses) : "", diff: started ? `${diff > 0 ? "+" : ""}${diff}` : "" }];
  });
  return { group, table };
}

export function scheduledRows(category: string, day: Post["day"]) {
  return GAMES.flatMap((game): Row[] => {
    if (game.category !== category || game.day !== day) return [];
    const [home, away] = game.sides.map(clubName);
    if (!home || !away) return [];
    const score = RESULTS[game.id];
    return [{ home, away, homeScore: score?.[0].toString() ?? "", awayScore: score?.[1].toString() ?? "", time: game.time, court: game.court }];
  });
}

/** Friday's real games of one category with made-up scores, players and table, until the games are played. */
function exampleData(category: string) {
  const rows = scheduledRows(category, "fri").slice(0, MAX_ROWS).map((row, i) => ({ ...row, homeScore: `${SCORES[i][0]}`, awayScore: `${SCORES[i][1]}` }));
  const clubs = teamsIn(DRAWS[category].groups[0]).flatMap((team) => clubName(team) ?? []);
  const player = (i: number): Player => ({
    name: PLAYER_NAMES[i], club: clubs[i % clubs.length], pts: `${18 - i}`, reb: `${9 - i}`, ast: `${3 + i}`, val: `${22 - i}`,
  });
  const table = clubs.map((club) => {
    const margins = rows.flatMap((row) => {
      const margin = Number(row.homeScore) - Number(row.awayScore);
      return row.home === club ? [margin] : row.away === club ? [-margin] : [];
    });
    return { club, wins: margins.filter((margin) => margin > 0).length, games: margins.length, diff: margins.reduce((sum, margin) => sum + margin, 0) };
  }).sort((a, b) => b.wins - a.wins || b.diff - a.diff);
  return {
    winner: clubs[0],
    rows,
    players: { five: POSITIONS.map((_, i) => player(i)), leaders: STATS.map((_, i) => player(i)), mvp: [player(0)] },
    table: table.map(({ club, wins, games, diff }): Line => ({
      club, wins: `${wins}`, losses: `${games - wins}`, diff: `${diff > 0 ? "+" : ""}${diff}`,
    })),
    example: true,
  };
}

// The plain gallery shows each kind with photos that suit it.
const PLAYERS = [["tipoff-close", 30, 62, 1.7], ["rebound", 84, 62, 1.9], ["layup-red", 53, 62, 2.5], ["player-scoreboard-back", 33, 80, 1.3], ["layup-crowd", 38, 52, 2.4]] as const;
const FIRST_PHOTOS: Partial<Record<Kind, string>> = {
  announcement: "winter26-block", champion: "winter26-confetti", quote: "coach-back", recap: "winter26-layup",
  result: "layup-crowd", results: "stands-hills", match: "huddle-girls-red", schedule: "court-hills-wide", mvp: "player-scoreboard-back",
  standings: "stands-hills", club: "huddle-white", photo: "layup-crowd", countdown: "arena-ksc-wide", numbers: "trophy-lift",
};

export function firstShots(kind: Kind): Shot[] {
  const players = PLAYERS.map(([name, x, y, zoom]) => ({ url: `/photos/${name}.webp`, x, y, zoom }));
  if (kind === "partner") return [shotOf(LOGOS.bt), shotOf("/photos/court-hills-wide.webp"), ...players.slice(2)];
  const first = FIRST_PHOTOS[kind];
  if (!first) return players;
  const others = ["huddle-white", "trophy-lift", "rebound", "celebration-red", "flags-hills"].filter((name) => name !== first);
  return [first, ...others].slice(0, players.length).map((name) => shotOf(`/photos/${name}.webp`));
}

export const FIRST_POST: Post = {
  kind: "result", look: 0, color: "blue", format: "post", lang: "en",
  accent: "", effects: false, modern: false, mono: false, logo: true, footer: true, subtitle: null, caption: null, countdown: "",
  shots: firstShots("result"),
  group: DRAWS.U16.groups[0], figures: {},
  club: "ŽKK Bar Basket", country: COUNTRIES[0].code, category: "U16", stage: "group", day: "fri", title: "",
  ...exampleData("U16"),
};

const THEMES: Partial<Record<Kind, Post["color"]>> = {
  champion: "black", mvp: "black", match: "red", recap: "ice", quote: "teal", photo: "purple", standings: "ice", numbers: "teal",
};

function template(kind: Kind) {
  return { kind, look: 0, color: THEMES[kind] ?? "blue", shots: firstShots(kind), title: "", subtitle: null, accent: "" };
}

export function newPost(kind: Kind): Post {
  const rows = scheduledRows(FIRST_POST.category, FIRST_POST.day).slice(0, MAX_ROWS);
  return { ...FIRST_POST, ...emptyData(), ...template(kind), ...groupTable(FIRST_POST.group), rows: rows.length ? rows : [emptyRow()] };
}

export function daysUntilTournament() {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: EVENT.timeZone }).format(new Date());
  return Math.round((Date.parse(EVENT.start.slice(0, 10)) - Date.parse(today)) / 86_400_000);
}

/** Small seeded generator: the server and the browser draw the same posts. */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(list: readonly T[], next: () => number) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** New photos, look and colour. Everything typed or chosen for the content stays. */
export function restyle(post: Post, seed: number, photos: Photo[]): Post {
  const next = random(seed);
  const logo = post.kind === "partner" ? post.shots[0] : null;
  const urls = shuffled(photos.map((photo) => photo.url).filter((url) => url !== logo?.url), next);
  return {
    ...post,
    accent: "",
    look: Math.floor(next() * KINDS[post.kind].looks.length),
    color: shuffled(Object.keys(COLORS) as Post["color"][], next)[0],
    shots: post.shots.map((shot, i) => (logo && !i) || !urls.length ? shot : shotOf(urls[i % urls.length])),
  };
}

/** One post of every kind. Seed 0 is the plain set, every other seed a random one. */
export function gallery(seed: number, base: Post, photos: Photo[]): Post[] {
  return (Object.keys(KINDS) as Kind[]).map((kind, i) => {
    const post = { ...base, ...template(kind) };
    return seed ? restyle(post, seed * 31 + i, photos) : post;
  });
}

export function problemWith(post: Post): string {
  const { kind, rows, players } = post;
  const used = kind === "result" || kind === "match" ? rows.slice(0, 1) : ["results", "schedule"].includes(kind) ? rows : [];
  if (used.some((row) => row.home === row.away)) return "Choose two different clubs.";
  if ((kind === "result" || kind === "results") && used.some((row) => !row.homeScore || !row.awayScore)) return "Enter every score to save the image.";
  if ((kind === "match" || kind === "schedule") && used.some((row) => !row.time)) return "Enter the time to save the image.";
  if ((kind === "five" || kind === "leaders" || kind === "mvp") && players[kind].some((player) => !player.name.trim())) return "Enter every player's name to save the image.";
  if (kind === "standings" && post.table.some((line) => !line.wins || !line.losses)) return "Enter wins and losses to save the image.";
  if (kind === "champion" && !post.winner) return "Choose the winning club.";
  return "";
}

export function fileName(post: Post) {
  const game = [post.rows[0]?.home, post.rows[0]?.away, post.category];
  const parts: Partial<Record<Kind, string[]>> = {
    club: [post.club], country: [post.country], result: game, match: game, mvp: [post.players.mvp[0].name],
    results: [post.category], schedule: [post.category, post.day], five: [post.category], leaders: [post.category],
    standings: [post.category, post.group], photo: [post.title], champion: [post.winner, post.category],
    announcement: [post.title], partner: [post.title], recap: [post.title], quote: [post.subtitle ?? ""],
  };
  const example = post.example && KINDS[post.kind].data ? ["example"] : [];
  return [EVENT.name, post.kind, ...(parts[post.kind] ?? []), post.lang, post.format, ...example].join("-")
    .toLowerCase().replaceAll("đ", "d").replaceAll("ı", "i").normalize("NFD").replace(/\p{Mark}/gu, "")
    .replace(/[^a-z0-9]+/g, "-") + ".png";
}
