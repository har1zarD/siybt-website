import type { LiveScore, Score } from "./types";

/** Final scores by game number, home team first: `12: [54, 48]`. Standings follow from these. */
export const RESULTS: Readonly<Record<number, Score | undefined>> = {};

/** Games being played, by game number: `12: { quarter: 3, score: [38, 35] }`. Overtime is quarter 5 and up. */
export const LIVE: Readonly<Record<number, LiveScore | undefined>> = {};

/** The final score, or the current one while the game is played. */
export const scoreOf = (id: number) => RESULTS[id] ?? LIVE[id]?.score;
