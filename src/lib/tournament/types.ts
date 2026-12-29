import type { EVENT } from "../facts";

export type Day = keyof typeof EVENT.days;
export type Format = "five" | "six" | "four" | "three" | "ab" | "cd" | "girls";
/** x4: fourth game with known opponents, cr: crossover, sf: semifinals, f: final, p: game for that place. */
export type Stage = "group" | "x4" | "cr" | "sf1" | "sf2" | "f" | "p3" | "p5" | "p51" | "p52" | "p7";
export type Club = { slug: string; name: string; /** Path of the club crest. */ crest: string };
export type Team = { id: string; club: Club; category: string; group: string };
/** A side that is known only once a group or a semifinal has finished. */
export type Place = { rank: number; group: string } | { semifinal: number; won: boolean };
export type Side = Team | Place;
export type Score = readonly [number, number];
export type LiveScore = { quarter: number; score: Score };
export type Shots = { made: number; attempted: number };
/** The columns of the box score, in order. */
export const STAT_KEYS = ["points", "two", "three", "free", "rebounds", "assists", "steals", "turnovers", "fouls"] as const;
export type StatKey = (typeof STAT_KEYS)[number];
export type StatLine = { [K in StatKey]?: K extends "two" | "three" | "free" ? Shots : number };
export type PlayerLine = StatLine & { number: number; name?: string };
export type MatchStats = {
  /** Points in each quarter, then in each overtime. */
  quarters: readonly Score[];
  players: readonly [readonly PlayerLine[], readonly PlayerLine[]];
};
export type Game = {
  /** The game number in the organiser's schedule. */
  id: number;
  day: Day;
  time: string;
  start: number;
  end: number;
  court: string;
  category: string;
  groups: readonly string[];
  stage: Stage;
  sides: readonly [Side, Side];
};
