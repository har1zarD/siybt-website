import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { CATEGORIES, COURTS, EVENT, STREAMED } from "../src/lib/facts";
import {
  CLUBS_PLAYING, DRAWS, GAMES, TEAMS, findGame, findTeam, gamesFor, isTeam, skippedPairs, standings, teamsIn,
} from "../src/lib/tournament/schedule";

test("the schedule has 158 numbered games for 79 teams of 37 clubs", () => {
  assert.equal(GAMES.length, 158);
  assert.deepEqual(GAMES.map((game) => game.id), Array.from({ length: 158 }, (_, i) => i + 1));
  assert.equal(TEAMS.length, 79);
  assert.equal(TEAMS.length, EVENT.teams);
  assert.equal(new Set(TEAMS.map((team) => team.id)).size, 79);
  assert.equal(CLUBS_PLAYING.length, 37);
  assert.ok(CLUBS_PLAYING.every((club) => existsSync(`public${club.crest}`)));
  assert.deepEqual(Object.keys(DRAWS), CATEGORIES.map((category) => category.code));
});

test("each day has the organiser's number of games, in Sarajevo time", () => {
  const count = (day: string) => GAMES.filter((game) => game.day === day).length;
  assert.deepEqual(["thu", "fri", "sat", "sun"].map(count), [16, 46, 60, 36]);
  assert.equal(new Date(findGame("1")!.start).toISOString(), "2027-01-21T15:00:00.000Z");
});

test("a court has one game at a time and every court is in use", () => {
  assert.equal(new Set(GAMES.map((game) => `${game.start} ${game.court}`)).size, GAMES.length);
  assert.deepEqual(new Set(GAMES.map((game) => game.court)), new Set(COURTS));
  assert.ok(STREAMED.every((court) => COURTS.includes(court)));
});

test("a team has at least three hours between the starts of its known games", () => {
  for (const team of TEAMS) {
    const starts = GAMES.filter((game) => game.sides.includes(team)).map((game) => game.start).sort((a, b) => a - b);
    for (let i = 1; i < starts.length; i++) assert.ok(starts[i] - starts[i - 1] >= 3 * 3_600_000, team.id);
  }
});

test("everyone meets everyone in a group, except three pairs in 2015-B", () => {
  const skipped = Object.values(DRAWS).flatMap(({ groups }) => groups.flatMap(skippedPairs));
  assert.deepEqual(skipped.map((pair) => pair.map((team) => team.club.slug)), [["irmak", "cubi"], ["probasket", "triglav"], ["feniks", "pezinok"]]);
  assert.ok(skipped.flat().every((team) => team.group === "2015-B"));
});

test("every side is a team of the game's groups or a place in them", () => {
  for (const game of GAMES) {
    for (const side of game.sides) {
      if (isTeam(side)) assert.ok(game.groups.includes(side.group));
      else if ("group" in side) assert.ok(game.groups.includes(side.group) && side.rank <= teamsIn(side.group).length);
      else assert.ok(GAMES.some((other) => other.stage === `sf${side.semifinal}` && other.category === game.category && other.start < game.start));
    }
  }
});

test("a team page lists its own games and the placement games of its group", () => {
  const team = findTeam("mne-team-2010-a")!;
  assert.deepEqual(gamesFor(team).filter((game) => !game.sides.includes(team)).map((game) => game.stage), ["f", "p3"]);
  assert.equal(findTeam("realway-2010-a"), undefined);
  assert.equal(findGame("159"), undefined);
});

test("a group table lists every team of the group", () => {
  for (const { groups } of Object.values(DRAWS)) {
    for (const group of groups) assert.deepEqual(new Set(standings(group).map((row) => row.team)), new Set(teamsIn(group)));
  }
});
