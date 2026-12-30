import type { Lang, Text } from "@/i18n/lang";
import { CATEGORIES, CONTACT, COUNTRIES, EVENT, LOGOS } from "@/lib/facts";
import { FIGURES, type Post } from "@/lib/instagram";

export const T = {
  announcement: { en: "See you in Sarajevo", bs: "Vidimo se u Sarajevu", tr: "Saraybosna’da görüşürüz" },
  recap: { en: "Highlights", bs: "Najbolji trenuci", tr: "Öne çıkanlar" },
  champion: { en: "Champions", bs: "Prvaci", tr: "Şampiyonlar" },
  partner: { en: "Thank you", bs: "Hvala", tr: "Teşekkürler" },
  quote: { en: "One court. A world of possibilities.", bs: "Jedan teren. Bezbroj mogućnosti.", tr: "Tek saha. Sonsuz olasılık." },
  welcome: { en: "Welcome", bs: "Dobro došli", tr: "Hoş geldiniz" },
  result: { en: "Final score", bs: "Konačan rezultat", tr: "Maç sonucu" },
  results: { en: "Results", bs: "Rezultati", tr: "Sonuçlar" },
  match: { en: "Game day", bs: "Dan utakmice", tr: "Maç günü" },
  schedule: { en: "Schedule", bs: "Raspored", tr: "Fikstür" },
  five: { en: "Best five", bs: "Najbolja petorka", tr: "En iyi beş" },
  leaders: { en: "Top performers", bs: "Najbolji igrači", tr: "Öne çıkanlar" },
  standings: { en: "Standings", bs: "Tabela", tr: "Puan durumu" },
  clubsTitle: { en: "All our clubs", bs: "Svi naši klubovi", tr: "Tüm kulüplerimiz" },
  photo: { en: "Photo", bs: "Fotografija", tr: "Günün" },
  ofTheDay: { en: "of the day", bs: "dana", tr: "fotoğrafı" },
  group: { en: "Group stage", bs: "Grupna faza", tr: "Grup aşaması" },
  semifinal: { en: "Semifinal", bs: "Polufinale", tr: "Yarı final" },
  final: { en: "Final", bs: "Finale", tr: "Final" },
  thu: { en: "Thursday 21 January", bs: "Četvrtak 21. januar", tr: "21 Ocak Perşembe" },
  fri: { en: "Friday 22 January", bs: "Petak 22. januar", tr: "22 Ocak Cuma" },
  sat: { en: "Saturday 23 January", bs: "Subota 23. januar", tr: "23 Ocak Cumartesi" },
  sun: { en: "Sunday 24 January", bs: "Nedjelja 24. januar", tr: "24 Ocak Pazar" },
  until: { en: "until the tournament", bs: "do početka turnira", tr: "turnuvaya kaldı" },
  today: { en: "It starts today", bs: "Počinje danas", tr: "Bugün başlıyor" },
  teams: { en: "teams", bs: "ekipa", tr: "takım" },
  athletes: { en: "athletes", bs: "sportista", tr: "sporcu" },
  clubs: { en: "clubs", bs: "klubova", tr: "kulüp" },
  countries: { en: "countries", bs: "zemalja", tr: "ülke" },
  courts: { en: "courts", bs: "terena", tr: "saha" },
  pts: { en: "points", bs: "poeni", tr: "sayı" },
  reb: { en: "rebounds", bs: "skokovi", tr: "ribaund" },
  ast: { en: "assists", bs: "asistencije", tr: "asist" },
  val: { en: "index", bs: "indeks", tr: "verimlilik" },
  wins: { en: "W", bs: "P", tr: "G" },
  losses: { en: "L", bs: "I", tr: "M" },
  city: { en: "Sarajevo", bs: "Sarajevo", tr: "Saraybosna" },
} satisfies Record<string, Text>;

export function daysWord(n: number, lang: Lang) {
  if (lang === "tr") return "gün";
  if (lang === "en") return n === 1 ? "day" : "days";
  return n % 10 === 1 && n % 100 !== 11 ? "dan" : "dana";
}

export function headline(post: Post, daysLeft = 0) {
  const { kind, lang } = post;
  if (post.title.trim()) return post.title.trim();
  switch (kind) {
    case "photo": return post.look === 2 ? "" : `${T.photo[lang]} ${T.ofTheDay[lang]}`;
    case "countdown": {
      const n = post.countdown ? Number(post.countdown) : daysLeft;
      if (n < 0) return CONTACT.organization;
      return n ? `${n} ${daysWord(n, lang)} ${T.until[lang]}` : T.today[lang];
    }
    case "club": return T.welcome[lang];
    case "clubs": return T.clubsTitle[lang];
    case "country": return COUNTRIES.find(({ code }) => code === post.country)![lang];
    case "mvp": return "MVP";
    case "numbers": return FIGURES.map((key) => `${post.figures[key] || EVENT[key]} ${T[key][lang]}`).join(" · ");
    default: return T[kind][lang];
  }
}

export function subtitle(post: Post) {
  if (post.subtitle !== null) return post.subtitle.trim();
  if (post.kind === "partner") return post.shots[0].url.includes(LOGOS.bt) ? CONTACT.organization : "";
  if (post.kind === "country") return COUNTRIES.find(({ code }) => code === post.country)!.intro[post.lang];
  if (post.kind === "announcement") return EVENT.title[post.lang];
  if (post.kind === "recap" || post.kind === "quote") return CONTACT.organization;
  return "";
}

export function captionFor(post: Post, daysLeft: number) {
  const { kind, rows, lang, players } = post;
  const category = CATEGORIES.find(({ code }) => code === post.category)!.name[lang];
  const lines = [headline(post, daysLeft), subtitle(post)];
  if (kind === "match" || kind === "schedule" || kind === "result" || kind === "results") {
    const games = kind === "match" || kind === "result" ? rows.slice(0, 1) : rows;
    const scores = kind === "result" || kind === "results";
    lines.push(`${category} · ${T[post.day][lang]}`);
    for (const row of games) {
      lines.push(scores ? `${row.home} ${row.homeScore} – ${row.awayScore} ${row.away}`
        : [row.time, `${row.home} vs ${row.away}`, row.court].filter(Boolean).join(" · "));
    }
  }
  if (kind === "club") lines.push(post.club);
  if (kind === "champion") lines.push(`${post.winner} · ${category}`);
  if (kind === "standings") lines.push(`${category} · ${post.group}`, ...post.table.map((r, i) => `${i + 1}. ${r.club}  ${r.wins}–${r.losses}`));
  if (kind === "five" || kind === "leaders" || kind === "mvp") {
    lines.push(category, ...players[kind].map((p) => `${p.name} · ${p.club}`));
  }
  return [...lines.filter(Boolean), "", `${CONTACT.organization} · ${EVENT.date[lang]}`, `#BTOrganization #Sarajevo${EVENT.year} #Basketball`].join("\n");
}
