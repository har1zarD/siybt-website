import type { Lang, Text } from "@/i18n/lang";

export const T = {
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
