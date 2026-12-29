import { useLocale } from "next-intl";
import { langOf } from "@/i18n/lang";
import { EVENT } from "@/lib/facts";
import type { Day, Game, StatKey } from "@/lib/tournament/types";

const en = {
  live: "Live", now: "On court now", next: "Up next", results: "Results", schedule: "Schedule",
  match: "Game", team: "Team", close: "Close", pause: "Pause the games", play: "Play the games",
  days: { thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" },
  category: "Category", court: "Court", time: "Time", stage: "Stage",
  placement: "Placement games", table: "Group standings", played: "Played", wins: "Wins",
  losses: "Losses", diff: "Difference", playedShort: "GP", winsShort: "W", lossesShort: "L", diffShort: "+/−", fixtures: "Games",
  total: "Total", overtimeShort: "OT", byQuarter: "Score by quarter", teamStats: "Team stats", scorers: "Top scorers", box: "Player stats",
  player: "Player", pending: "Player names and stats appear when the game starts.",
  stats: {
    points: ["PTS", "Points"], two: ["2PT", "2-pointers"], three: ["3PT", "3-pointers"], free: ["FT", "Free throws"], rebounds: ["REB", "Rebounds"],
    assists: ["AST", "Assists"], steals: ["STL", "Steals"], turnovers: ["TO", "Turnovers"], fouls: ["PF", "Fouls"],
  } as Record<StatKey, readonly [string, string]>,
  ended: "Final", quarter: (n: number) => n > 4 ? "Overtime" : `Quarter ${n}`,
  finished: "All games have finished.", localTime: "All times are local to Sarajevo.",
};
const bs: typeof en = {
  live: "Uživo", now: "Na terenu", next: "Slijedi", results: "Rezultati", schedule: "Raspored",
  match: "Utakmica", team: "Ekipa", close: "Zatvori", pause: "Zaustavi listanje utakmica", play: "Pokreni listanje utakmica",
  days: { thu: "Čet", fri: "Pet", sat: "Sub", sun: "Ned" },
  category: "Kategorija", court: "Teren", time: "Termin", stage: "Faza",
  placement: "Utakmice za plasman", table: "Tabela grupe", played: "Odigrano", wins: "Pobjede",
  losses: "Porazi", diff: "Razlika", playedShort: "UT", winsShort: "POB", lossesShort: "POR", diffShort: "+/−", fixtures: "Utakmice",
  total: "Ukupno", overtimeShort: "P", byQuarter: "Rezultat po četvrtinama", teamStats: "Statistika ekipa", scorers: "Najbolji strijelci", box: "Statistika igrača",
  player: "Igrač", pending: "Imena igrača i statistika pojavljuju se kad utakmica počne.",
  stats: {
    points: ["POE", "Poeni"], two: ["2P", "Šut za dva"], three: ["3P", "Šut za tri"], free: ["SB", "Slobodna bacanja"], rebounds: ["SK", "Skokovi"],
    assists: ["AS", "Asistencije"], steals: ["UL", "Ukradene lopte"], turnovers: ["IL", "Izgubljene lopte"], fouls: ["FA", "Faulovi"],
  },
  ended: "Kraj", quarter: (n) => n > 4 ? "Produžetak" : `${n}. četvrtina`,
  finished: "Sve utakmice su završene.", localTime: "Svi termini su po lokalnom vremenu u Sarajevu.",
};
const tr: typeof en = {
  live: "Canlı", now: "Şu an sahada", next: "Sıradaki", results: "Sonuçlar", schedule: "Program",
  match: "Maç", team: "Takım", close: "Kapat", pause: "Maç geçişini durdur", play: "Maç geçişini başlat",
  days: { thu: "Per", fri: "Cum", sat: "Cmt", sun: "Paz" },
  category: "Kategori", court: "Saha", time: "Saat", stage: "Aşama",
  placement: "Sıralama maçları", table: "Grup puan durumu", played: "Maç", wins: "Galibiyet",
  losses: "Mağlubiyet", diff: "Averaj", playedShort: "O", winsShort: "G", lossesShort: "M", diffShort: "AV", fixtures: "Maçlar",
  total: "Toplam", overtimeShort: "UZ", byQuarter: "Çeyrek skorları", teamStats: "Takım istatistikleri", scorers: "En skorer oyuncular", box: "Oyuncu istatistikleri",
  player: "Oyuncu", pending: "Oyuncu isimleri ve istatistikler maç başladığında görünür.",
  stats: {
    points: ["SAY", "Sayı"], two: ["2S", "2 sayılık atış"], three: ["3S", "3 sayılık atış"], free: ["SA", "Serbest atış"], rebounds: ["RİB", "Ribaund"],
    assists: ["AS", "Asist"], steals: ["TÇ", "Top çalma"], turnovers: ["TK", "Top kaybı"], fouls: ["FA", "Faul"],
  },
  ended: "Bitti", quarter: (n) => n > 4 ? "Uzatma" : `${n}. çeyrek`,
  finished: "Tüm maçlar tamamlandı.", localTime: "Tüm saatler Saraybosna yerel saatidir.",
};

export function copy(locale: string) {
  return { en, bs, tr }[langOf(locale)];
}
export function useCopy() {
  return copy(useLocale());
}
export function dateLabel(t: typeof en, day: Day) {
  return t.days[day] + " " + EVENT.days[day] + ".01";
}
export function matchHref({ id }: Game) {
  return { pathname: "/live/match/[id]", params: { id: String(id) } } as const;
}
