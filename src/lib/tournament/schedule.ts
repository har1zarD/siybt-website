import data from "./fixtures.json";
import { SLOT_MINUTES, tipoff } from "./phase";
import { RESULTS } from "./results";
import type { Club, Day, Format, Game, Side, Stage, Team } from "./types";

export const DRAWS = data.draws as Record<string, { years: string; format: Format; groups: string[] }>;
export const DAYS: readonly Day[] = ["thu", "fri", "sat", "sun"];

const clubs = new Map<string, Club>(
  Object.entries(data.clubs).map(([slug, name]) => [slug, { slug, name, crest: `/clubs/${slug}.webp` }])
);
const byName = (name: string) => name.replace(/^(KK|ŽKK|BK|BC|OKK) /, "");
export const CLUBS_PLAYING = [...clubs.values()].sort((a, b) => byName(a.name).localeCompare(byName(b.name), "bs"));

const groupTeams = new Map<string, Team[]>();
for (const [category, { groups }] of Object.entries(DRAWS)) {
  for (const group of groups) {
    groupTeams.set(group, (data.groups as Record<string, string[]>)[group].map((slug) => ({
      id: `${slug}-${group.toLowerCase()}`, club: clubs.get(slug)!, category, group,
    })));
  }
}
export const TEAMS = [...groupTeams.values()].flat();
export const teamsIn = (group: string) => groupTeams.get(group)!;
export const teamsOf = (club: Club) => TEAMS.filter((team) => team.club === club);

function side(text: string, groups: string[]): Side {
  const rank = /^(\d)\. (.+)$/.exec(text);
  if (rank) return { rank: Number(rank[1]), group: rank[2] };
  const semifinal = /^([WL])([12])$/.exec(text);
  if (semifinal) return { semifinal: Number(semifinal[2]), won: semifinal[1] === "W" };
  return groups.flatMap(teamsIn).find((team) => team.club.slug === text)!;
}

export const GAMES: readonly Game[] = data.games.map(({ id, day, time, court, groups, stage, home, away }) => {
  const start = tipoff(day as Day, time);
  return {
    id, time, court, groups, start,
    day: day as Day,
    stage: stage as Stage,
    end: start + SLOT_MINUTES * 60_000,
    category: teamsIn(groups[0])[0].category,
    sides: [side(home, groups), side(away, groups)],
  };
});

/** Ceremonies stand in the schedule next to the games. `end` is there only when the organiser has set it. */
export const CEREMONIES: readonly { name: "opening" | "closing"; day: Day; time: string; end?: string; court: string }[] = [
  { name: "opening", day: "fri", time: "22:00", end: "22:30", court: "Hills 3" },
  { name: "closing", day: "sun", time: "15:00", court: "Hills 3" },
];

export const isTeam = (item: Side): item is Team => "club" in item;
export const findGame = (id: string) => GAMES.find((game) => String(game.id) === id);
export const findTeam = (id: string) => TEAMS.find((team) => team.id === id);

/** The team's own games, and the placement games of its group that wait for the standings. */
export function gamesFor(team: Team) {
  return GAMES.filter((game) => game.sides.some((item) =>
    isTeam(item) ? item === team : "group" in item ? item.group === team.group : game.groups.includes(team.group)
  ));
}

export function meeting(a: Team, b: Team) {
  return GAMES.find((game) => game.stage === "group" && game.sides.includes(a) && game.sides.includes(b));
}

/** Pairs of a group that have no game against each other. */
export function skippedPairs(group: string) {
  const teams = teamsIn(group);
  return teams.flatMap((a, i) => teams.slice(i + 1).filter((b) => !meeting(a, b)).map((b) => [a, b] as const));
}

/** Only group games count for the ranking. */
export function standings(group: string) {
  const table = new Map(teamsIn(group).map((team) => [team, { team, played: 0, wins: 0, losses: 0, scored: 0, diff: 0 }]));
  for (const game of GAMES) {
    const score = RESULTS[game.id];
    if (!score || game.stage !== "group" || game.groups[0] !== group) continue;
    game.sides.forEach((team, i) => {
      const row = table.get(team as Team)!;
      row.played++;
      if (score[i] > score[1 - i]) row.wins++;
      else row.losses++;
      row.scored += score[i];
      row.diff += score[i] - score[1 - i];
    });
  }
  return [...table.values()].sort((a, b) => b.wins - a.wins || b.diff - a.diff || b.scored - a.scored);
}
