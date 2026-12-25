import { CATEGORIES, COURTS, EVENT } from "../facts";
import { start } from "./phase";
import { CLOCK_MS, formatClock, simulate, type Timeline } from "./possessions";
import { makeTeams } from "./teams";
import type { Game, PlayerStats, Score, Side, Snapshot, Team } from "./types";

export const TEAMS = makeTeams();
export const GAMES: Game[] = [];
export const timelines: Record<string, Timeline> = {};

function book(
  day: Game["day"], slot: number, court: number, stage: Game["stage"],
  home: Team, away: Team, from?: [string, string],
) {
  const time = formatClock(slot);
  const id = day + "-" + time.replace(":", "") + "-" + (court + 1);
  const dayOffset = EVENT.days[day] - EVENT.days.thu;
  const tipoff = start + dayOffset * 86_400_000 + slot * 60_000;
  const minutes = EVENT.quarterMinutes;
  const seed = Math.imul(tipoff / 60_000 + court * 101, 0x9e3779b1);
  const timeline = simulate(seed, minutes, home, away);
  timelines[id] = timeline;
  const game: Game = {
    id, day, time, stage, home, away, from, minutes,
    venue: COURTS[court], category: home.category,
    start: tipoff, end: tipoff + timeline.seconds * CLOCK_MS,
  };
  GAMES.push(game);
  return game;
}

// One five-team pool per draw. Each pair meets once. Each team plays twice
// per day on Friday and Saturday, with at least three games in between.
const pairs = {
  fri: [[0, 1], [2, 3], [4, 0], [1, 2], [3, 4]],
  sat: [[0, 2], [4, 1], [3, 0], [2, 4], [1, 3]],
};
const groupGames = new Map<string, Game[]>();
for (const [i, { code }] of CATEGORIES.entries()) {
  const games: Game[] = [];
  groupGames.set(code, games);
  const group = TEAMS.filter((team) => team.category === code);
  for (const day of ["fri", "sat"] as const) {
    const court = Math.floor(i / 2) + (day === "fri" ? 0 : 1);
    pairs[day].forEach(([a, b], j) => {
      games.push(book(day, 8 * 60 + (2 * j + i % 2) * 75, court, "group", group[a], group[b]));
    });
  }
}

function finalScore(game: Game) {
  return timelines[game.id].plays.at(-1)!.score;
}

function winner(game: Game) {
  const [home, away] = finalScore(game);
  return home > away ? game.home : game.away;
}

export function standings(category: string, snapshot?: Snapshot) {
  const table = new Map(TEAMS.filter((t) => t.category === category).map((team) => [
    team.id, { team, played: 0, wins: 0, losses: 0, scored: 0, allowed: 0, diff: 0 },
  ]));
  for (const game of groupGames.get(category) ?? []) {
    if (snapshot && snapshot.games[game.id].status !== "final") continue;
    const score: Score = snapshot ? snapshot.games[game.id].score : finalScore(game);
    [game.home, game.away].forEach((team, side) => {
      const row = table.get(team.id)!;
      row.played++;
      if (score[side] > score[1 - side]) row.wins++;
      else row.losses++;
      row.scored += score[side];
      row.allowed += score[1 - side];
      row.diff = row.scored - row.allowed;
    });
  }
  return [...table.values()].sort((a, b) => b.wins - a.wins || b.diff - a.diff || b.scored - a.scored);
}

// Sunday semifinals and finals. Stagger courts so the demo has an ongoing
// mix of first and second halves, with breaks before the title games.
CATEGORIES.forEach(({ code }, i) => {
  const court = Math.floor(i / 2);
  const slot = 9 * 60 + court * 6 + (i % 2) * 75;
  const [a, b, c, d] = standings(code).map((row) => row.team);
  const first = book("sun", slot, court, "semifinal", a, d);
  const second = book("sun", slot + 150, court, "semifinal", b, c);
  book("sun", slot + 375 + (i % 2) * 15, court, "final", winner(first), winner(second), [first.id, second.id]);
});

GAMES.sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
export const gameById = new Map(GAMES.map((g) => [g.id, g]));

export function teamKnown(game: Game, side: Side, snapshot: Snapshot) {
  if (game.stage === "group") return true;
  if (game.from) return snapshot.games[game.from[side]].status === "final";
  return groupGames.get(game.category)!.every((g) => snapshot.games[g.id].status === "final");
}

export function topScorers(snapshot: Snapshot, category: string) {
  const totals = new Map<string, PlayerStats>();
  for (const game of GAMES) {
    if (game.category !== category) continue;
    const state = snapshot.games[game.id];
    if (state.status === "upcoming") continue;
    for (const row of state.box) {
      const total = totals.get(row.player.id);
      if (!total) totals.set(row.player.id, { ...row });
      else {
        total.points += row.points;
        total.rebounds += row.rebounds;
        total.assists += row.assists;
        total.made += row.made;
        total.attempted += row.attempted;
      }
    }
  }
  return [...totals.values()].filter((row) => row.points > 0).sort((a, b) => b.points - a.points);
}

// Cache by the exact box scores for this draw. Changes to another draw and
// clock-only ticks leave the selection unchanged.
export function leadersFor(category: string) {
  const games = GAMES.filter((g) => g.category === category);
  let boxes: PlayerStats[][] = [];
  let leaders: PlayerStats[] = [];
  return (snapshot: Snapshot) => {
    if (games.some((game, i) => snapshot.games[game.id].box !== boxes[i])) {
      boxes = games.map((game) => snapshot.games[game.id].box);
      const previous = new Map(leaders.map((row) => [row.player.id, row]));
      leaders = topScorers(snapshot, category).map((row) => {
        const old = previous.get(row.player.id);
        return old && old.points === row.points && old.assists === row.assists &&
          old.rebounds === row.rebounds && old.attempted === row.attempted ? old : row;
      });
    }
    return leaders;
  };
}
