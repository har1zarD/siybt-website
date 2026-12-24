import { useLocale } from "next-intl";
import { EVENT } from "@/lib/facts";
import type { Game } from "@/lib/tournament/types";

const en = {
  live: "Live", now: "On court now", scores: "Live scores", results: "Results", schedule: "Schedule",
  match: "Game", team: "Team", demo: "Demo data", general: "General", preview: "Preview",
  replay: "Replay", close: "Close", upcoming: "Upcoming", final: "Final score",
  stages: { group: "Group stage", semifinal: "Semifinal", final: "Final" },
  days: { thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" },
  arrivals: "Team arrivals, accreditation and opening ceremony", category: "Category",
  points: "Points", rebounds: "Rebounds", assists: "Assists", shots: "Shots", player: "Player",
  pts: "PTS", reb: "REB", ast: "AST", quarter: "Q", extra: "OT", total: "Total",
  recap: "Quarter scores", box: "Box score", plays: "Play by play", map: "Shot map",
  all: "All", made: "Made", missed: "Missed", ft: "Free throw", two: "2-point shot",
  three: "3-point shot", assisted: "Assist", rebound: "Rebound",
  top: "Top scorer", tie: "Joint top scorers", leaders: "Top scorers",
  knockout: "Knockout", table: "Group standings", played: "Played", wins: "Wins",
  losses: "Losses", diff: "Difference", fixtures: "Games", roster: "Roster", position: "Position",
  winner: "Winner SF", recent: "Latest results", pending: "Stats will appear at tip-off.",
  finished: "All games have finished.", clock: "Game clock", court: "Court",
  selection: "Shot selection", leadersTitle: "Tournament leaders", five: "Best five", allCategories: "All categories", playing: "Playing now",
  lists: { points: "Top scorers", assists: "Assists", rebounds: "Rebounds", mvp: "MVP" },
  positions: { PG: "Point guard", SG: "Shooting guard", SF: "Small forward", PF: "Power forward", C: "Centre" },
  indexNote: "Tournament totals, updated live. MVP index: points, rebounds and assists, minus missed shots.",
  explanation: "Fictional teams and players. All times are local to Sarajevo.",
};
const bs: typeof en = {
  live: "Uživo", now: "Na terenu", scores: "Rezultati uživo", results: "Rezultati", schedule: "Raspored",
  match: "Utakmica", team: "Ekipa", demo: "Demo podaci", general: "Opći", preview: "Pregled",
  replay: "Ponovi", close: "Zatvori", upcoming: "Slijedi", final: "Konačan rezultat",
  stages: { group: "Grupna faza", semifinal: "Polufinale", final: "Finale" },
  days: { thu: "Čet", fri: "Pet", sat: "Sub", sun: "Ned" },
  arrivals: "Dolazak ekipa, akreditacije i ceremonija otvaranja", category: "Kategorija",
  points: "Poeni", rebounds: "Skokovi", assists: "Asistencije", shots: "Šut", player: "Ime",
  pts: "POE", reb: "SK", ast: "AS", quarter: "Č", extra: "P", total: "Ukupno",
  recap: "Rezultat po četvrtinama", box: "Statistika", plays: "Tok utakmice", map: "Mapa šuteva",
  all: "Sve", made: "Pogodak", missed: "Promašaj", ft: "Slobodno bacanje", two: "Šut za dva",
  three: "Šut za tri", assisted: "Asistencija", rebound: "Skok",
  top: "Najviše poena", tie: "Dijele prvo mjesto po broju poena", leaders: "Najviše poena",
  knockout: "Završnica", table: "Tabela grupe", played: "Odigrano", wins: "Pobjede",
  losses: "Porazi", diff: "Razlika", fixtures: "Utakmice", roster: "Sastav", position: "Pozicija",
  winner: "Pobjednik PF", recent: "Posljednji rezultati", pending: "Statistika će biti dostupna na početku utakmice.",
  finished: "Sve utakmice su završene.", clock: "Vrijeme do kraja", court: "Teren",
  selection: "Izbor šuteva", leadersTitle: "Lideri turnira", five: "Najbolja petorka", allCategories: "Sve kategorije", playing: "Trenutno igra",
  lists: { points: "Strijelci", assists: "Asistenti", rebounds: "Skakači", mvp: "MVP" },
  positions: { PG: "Plej", SG: "Bek", SF: "Krilo", PF: "Krilni centar", C: "Centar" },
  indexNote: "Ukupno na turniru, osvježava se uživo. MVP indeks: poeni, skokovi i asistencije, minus promašeni šutevi.",
  explanation: "Ekipe i imena su izmišljeni. Sva vremena su po lokalnom vremenu u Sarajevu.",
};

export function copy(locale: string) {
  return locale === "bs" ? bs : en;
}
export function useCopy() {
  return copy(useLocale());
}
export function period(t: typeof en, quarter: number) {
  return quarter <= EVENT.quarters ? t.quarter + quarter : t.extra + (quarter - EVENT.quarters);
}
export function dateLabel(t: typeof en, day: keyof typeof EVENT.days) {
  return t.days[day] + " " + EVENT.days[day] + ".01";
}
export function matchHref({ id }: Game) {
  return { pathname: "/live/match/[id]", params: { id } } as const;
}
