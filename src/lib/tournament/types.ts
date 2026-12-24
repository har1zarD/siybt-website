import type { CATEGORIES } from "../facts";

export type Category = (typeof CATEGORIES)[number]["code"];
export type Player = { id: string; number: number; name: string; position: string };
export type Team = {
  id: string;
  name: string;
  code: string;
  category: Category;
  /** Path of a real club crest, or the parts of a demo crest. */
  crest: string | { place: number; emblem: number };
  players: Player[];
};
export type Game = {
  id: string;
  day: "fri" | "sat" | "sun";
  time: string;
  start: number;
  end: number;
  category: Category;
  venue: string;
  stage: "group" | "semifinal" | "final";
  home: Team;
  away: Team;
  from?: [string, string];
  minutes: number;
};

export type Side = 0 | 1;
export type Score = [number, number];
export type Play = {
  id: number;
  quarter: number;
  clock: string;
  side: Side;
  player: Player;
  assist?: Player;
  rebound?: Player;
  reboundSide?: Side;
  value: 1 | 2 | 3;
  made: boolean;
  points: number;
  score: Score;
  // Metres on a 15 × 14 m half court, from left sideline and baseline.
  x: number;
  y: number;
  elapsed: number;
};
export type PlayerStats = {
  team: Team;
  side: Side;
  player: Player;
  points: number;
  rebounds: number;
  assists: number;
  made: number;
  attempted: number;
};
export type GameState = {
  status: "upcoming" | "live" | "final";
  quarter: number;
  clock: string;
  score: Score;
  quarters: Score[];
  events: Play[];
  box: PlayerStats[];
  leaders: PlayerStats[];
};
export type Snapshot = {
  now: number;
  games: Record<string, GameState>;
  live: Game[];
};
