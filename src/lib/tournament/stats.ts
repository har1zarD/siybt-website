import { STAT_KEYS, type MatchStats, type PlayerLine, type Shots, type StatLine } from "./types";

/** Quarter scores and player lines by game number. Until a game has them, the page shows empty rows. */
export const STATS: Readonly<Record<number, MatchStats | undefined>> = {};

const ROSTER: readonly PlayerLine[] = Array.from({ length: 12 }, (_, i) => ({ number: i + 1 }));

export const playersOf = (id: number, side: 0 | 1) => STATS[id]?.players[side] ?? ROSTER;

const add = (a: number | Shots, b: number | Shots) =>
  typeof a === "number" || typeof b === "number" ? Number(a) + Number(b) : { made: a.made + b.made, attempted: a.attempted + b.attempted };

/** The sum of the player lines. What no player has a value for stays empty. */
export function totals(players: readonly PlayerLine[]): StatLine {
  return Object.fromEntries(STAT_KEYS.flatMap((key) => {
    const values = players.map((player) => player[key]).filter((value) => value !== undefined);
    return values.length ? [[key, values.reduce(add)]] : [];
  }));
}

export function topScorers(players: readonly PlayerLine[], count: number) {
  return players.filter((player) => player.points).sort((a, b) => b.points! - a.points!).slice(0, count);
}
