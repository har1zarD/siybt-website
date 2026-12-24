import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { CATEGORIES, COURTS, CRESTS } from "../src/lib/facts";
import { isLiveDate } from "../src/lib/tournament/phase";
import { CLOCK_MS, gameAt } from "../src/lib/tournament/possessions";
import { createFeed, INITIAL, snapshotAt } from "../src/lib/tournament/mock";
import { createFinishTracker } from "../src/lib/tournament/finishes";
import { GAMES, TEAMS, gameById, leadersFor, standings, teamKnown, timelines, topScorers } from "../src/lib/tournament/schedule";
import { createLeaders, playerIndex, POSITIONS } from "../src/lib/tournament/leaders";
import type { Game } from "../src/lib/tournament/types";

const lastEnd = Math.max(...GAMES.map((game) => game.end));
const completed = snapshotAt(lastEnd);

test("home live mode starts and ends at Sarajevo midnight", () => {
  assert.equal(isLiveDate(Date.parse("2027-01-20T22:59:59.999Z")), false);
  assert.equal(isLiveDate(Date.parse("2027-01-20T23:00:00Z")), true);
  assert.equal(isLiveDate(Date.parse("2027-01-24T22:59:59.999Z")), true);
  assert.equal(isLiveDate(Date.parse("2027-01-24T23:00:00Z")), false);
});

test("80 demo teams are announced clubs with their crests, five per age group, with 960 invented players", () => {
  assert.equal(CATEGORIES.length, 16);
  assert.equal(TEAMS.length, 80);
  assert.equal(new Set(TEAMS.map((team) => team.id)).size, 80);
  // Every club plays, and none enters the same age group twice.
  assert.equal(new Set(TEAMS.map((team) => team.name)).size, 36);
  for (const { code, gender } of CATEGORIES) {
    const draw = TEAMS.filter((team) => team.category === code);
    assert.equal(new Set(draw.map((team) => team.name)).size, 5);
    if (gender === "M") assert.ok(draw.every((team) => !team.name.startsWith("ŽKK")));
  }
  for (const team of TEAMS) {
    assert.equal(team.crest, `/clubs/${CRESTS[team.name]}.webp`);
    assert.ok(existsSync(`public${team.crest}`));
    assert.equal(new Set(team.players.map((p) => p.number)).size, 12);
  }
  const players = TEAMS.flatMap((team) => team.players);
  assert.equal(new Set(players.map((p) => p.name)).size, 960);
  assert.equal(new Set(players.map((p) => p.id)).size, 960);
});

test("208 fixtures run Friday–Sunday on nine courts, with time for breaks", () => {
  const dates = { fri: "2027-01-22", sat: "2027-01-23", sun: "2027-01-24" };
  assert.equal(GAMES.length, 208);
  assert.equal(gameById.size, GAMES.length);
  assert.equal(new Set(GAMES.map((game) => game.venue)).size, 9);
  const previous = new Map<string, number>();
  for (const game of GAMES) {
    assert.notEqual(game.home.id, game.away.id);
    assert.equal(game.home.category, game.category);
    assert.equal(game.away.category, game.category);
    assert.ok(COURTS.includes(game.venue));
    assert.equal(game.minutes, 10);
    assert.equal(game.start, Date.parse(dates[game.day] + "T" + game.time + ":00+01:00"));
    assert.ok(game.time >= "08:00" && game.end <= Date.parse(dates[game.day] + "T21:30:00+01:00"));
    for (const key of [game.venue, game.home.id, game.away.id]) {
      const gap = game.start - (previous.get(key) ?? 0);
      assert.ok(gap >= (game.venue === key ? 5 : 120) * 60_000, game.id);
      previous.set(key, game.end);
    }
  }
});

function winner(game: Game) {
  const [h, a] = completed.games[game.id].score;
  return h > a ? game.home : game.away;
}

test("every team plays all four opponents, rankings feed the semis, unknown finalists stay hidden", () => {
  for (const { code } of CATEGORIES) {
    const games = GAMES.filter((game) => game.category === code);
    const table = standings(code, INITIAL);
    assert.equal(table.length, 5);
    for (const row of table) {
      const fixtures = games.filter((g) => g.stage === "group" && [g.home, g.away].includes(row.team));
      assert.equal(row.played, 4);
      assert.equal(fixtures.length, 4);
      assert.equal(new Set(fixtures.map((g) => g.home === row.team ? g.away : g.home)).size, 4);
      assert.equal(row.wins, fixtures.filter((g) => winner(g) === row.team).length);
      assert.equal(row.losses, 4 - row.wins);
      assert.equal(row.scored, fixtures.reduce((sum, g) => sum + INITIAL.games[g.id].score[g.home === row.team ? 0 : 1], 0));
      assert.equal(row.diff, row.scored - row.allowed);
    }
    const semis = games.filter((g) => g.stage === "semifinal");
    assert.equal(semis.length, 2);
    assert.deepEqual(semis.flatMap((g) => [g.home, g.away]), [0, 3, 1, 2].map((i) => table[i].team));
    const final = games.find((g) => g.stage === "final")!;
    for (const side of [0, 1] as const) {
      assert.equal(teamKnown(final, side, INITIAL), false);
      assert.equal(teamKnown(final, side, completed), true);
      assert.equal(side ? final.away : final.home, winner(semis[side]));
    }
  }
});

test("scores, quarter totals, shot positions, player stats and all tied leaders agree", () => {
  let ties = 0;
  let extraPeriods = 0;
  for (const game of GAMES) {
    const state = completed.games[game.id];
    assert.equal(state.clock, "00:00");
    assert.equal(state.status, "final");
    assert.notEqual(state.score[0], state.score[1]);
    const running = [0, 0];
    for (const play of state.events) {
      assert.equal(play.points, play.made ? play.value : 0);
      running[play.side] += play.points;
      assert.deepEqual(play.score, running);
      assert.ok(play.x >= 0 && play.x <= 15 && play.y >= 0 && play.y <= 14);
      const three = Math.abs(play.x - 7.5) > 6.6 || Math.hypot(play.x - 7.5, play.y - 1.575) > 6.75;
      assert.equal(play.value === 3, three);
    }
    for (const side of [0, 1]) {
      const lines = state.box.filter((line) => line.side === side);
      assert.equal(lines.length, 12);
      assert.equal(state.score[side], running[side]);
      assert.equal(state.score[side], lines.reduce((sum, line) => sum + line.points, 0));
      assert.equal(state.score[side], state.quarters.reduce((sum, q) => sum + q[side], 0));
    }
    for (const row of state.box) {
      const attempts = state.events.filter((event) => event.player === row.player);
      assert.equal(row.attempted, attempts.length);
      assert.equal(row.made, attempts.filter((play) => play.made).length);
      assert.equal(row.points, attempts.reduce((sum, play) => sum + play.points, 0));
      assert.equal(row.rebounds, state.events.filter((play) => play.rebound === row.player).length);
      assert.equal(row.assists, state.events.filter((play) => play.assist === row.player).length);
    }
    const max = Math.max(...state.box.map((row) => row.points));
    assert.deepEqual(state.leaders, state.box.filter((row) => row.points === max));
    if (state.leaders.length > 1) ties++;
    extraPeriods += state.quarter - 4;
  }
  assert.ok(ties > 0 && extraPeriods > 0);
});

test("the clock resets every ten minutes, with five-minute overtimes and no future possessions", () => {
  for (const game of GAMES) {
    const timeline = timelines[game.id];
    let offset = 0;
    const stateAt = (ms: number) => gameAt(game, timeline, game.start + ms);
    assert.equal(stateAt(-1).status, "upcoming");
    for (let quarter = 1; quarter <= completed.games[game.id].quarter; quarter++) {
      const start = stateAt(offset);
      assert.equal(start.quarter, quarter);
      assert.equal(start.clock, quarter <= 4 ? "10:00" : "05:00");
      assert.deepEqual(start.quarters.at(-1), [0, 0]);
      if (quarter > 4) assert.equal(start.score[0], start.score[1]);
      offset += (quarter <= 4 ? 600 : 300) * CLOCK_MS;
      const before = stateAt(offset - 1);
      assert.equal(before.clock, "00:01");
      assert.ok(before.events.every((play) => play.elapsed * CLOCK_MS < offset));
    }
    assert.equal(stateAt(offset).status, "final");
  }
});

test("a clock tick preserves unrelated rows, scores, draw leaders and events", () => {
  const feed = createFeed();
  const select = leadersFor(INITIAL.live[0].category);
  const initial = select(INITIAL);
  const seen = new Map<string, number>();
  for (const game of GAMES.filter((g) => g.category === INITIAL.live[0].category)) {
    for (const p of INITIAL.games[game.id].events) {
      seen.set(p.player.id, (seen.get(p.player.id) ?? 0) + p.points);
    }
  }
  initial.forEach((line) => assert.equal(line.points, seen.get(line.player.id)));
  feed.advance(1);
  assert.equal(select(feed.snapshot()), initial);
  feed.advance(249);
  const now = feed.snapshot();
  assert.equal(now.live, INITIAL.live);
  assert.equal(now.games[GAMES[0].id], INITIAL.games[GAMES[0].id]);
  const game = now.live.find((g) => now.games[g.id].events.length === INITIAL.games[g.id].events.length)!;
  const before = INITIAL.games[game.id];
  const after = now.games[game.id];
  assert.notEqual(before.clock, after.clock);
  assert.equal(before.events, after.events);
  assert.equal(before.score, after.score);
  assert.equal(before.box, after.box);
  assert.equal(before.quarters, after.quarters);
  feed.advance(10_000);
  assert.deepEqual(select(feed.snapshot()), topScorers(feed.snapshot(), INITIAL.live[0].category));
});

test("first paint contains eight live games and each scorer popup is emitted once across replays", () => {
  const feed = createFeed();
  assert.equal(feed.snapshot(), INITIAL);
  assert.equal(INITIAL.live.length, 8);
  const storage = new Map<string, string>();
  const persistent = () => ({
    setItem: (key: string, value: string) => storage.set(key, value),
    getItem: (key: string) => storage.get(key) ?? null,
  });
  const track = createFinishTracker(persistent);
  const privateTrack = createFinishTracker(() => { throw new Error("No storage"); });
  const previous = INITIAL.live;
  feed.advance(79_999);
  assert.equal(feed.snapshot().games[previous[0].id].status, "live");
  feed.advance(1);
  const now = feed.snapshot();
  assert.equal(now.games[previous[0].id].status, "final");
  for (const tracker of [track, privateTrack]) {
    const ended = tracker(previous, now);
    assert.equal(ended.length, 1);
    assert.equal(ended[0].game, previous[0]);
    assert.ok(ended[0].state.leaders.length);
    assert.deepEqual(tracker(previous, now), []);
  }
  assert.deepEqual(createFinishTracker(persistent)(previous, now), []);
  for (let i = 0; i < 1000 && feed.snapshot().now < lastEnd; i++) feed.advance(10_000);
  assert.equal(feed.snapshot().now, lastEnd);
  feed.advance(250);
  assert.equal(feed.snapshot(), INITIAL);
});

test("live leaders and the best five add up from the box scores and only change with them", () => {
  const select = createLeaders("all");
  const feed = createFeed();
  const first = select(INITIAL);
  feed.advance(1);
  assert.equal(select(feed.snapshot()), first);
  feed.advance(60_000);
  const now = feed.snapshot();
  const boards = select(now);
  assert.deepEqual(boards, createLeaders("all")(now));
  const total = (id: string, key: "points" | "assists" | "rebounds") => GAMES
    .filter((g) => now.games[g.id].status !== "upcoming")
    .reduce((sum, g) => sum + (now.games[g.id].box.find((row) => row.player.id === id)?.[key] ?? 0), 0);
  for (const key of ["points", "assists", "rebounds"] as const) {
    const best = Math.max(...TEAMS.flatMap((team) => team.players.map((p) => total(p.id, key))));
    assert.equal(boards[key][0][key], best);
    assert.equal(boards[key].length, 5);
    for (const row of boards[key]) assert.equal(row[key], total(row.player.id, key));
  }
  assert.deepEqual(boards.five.map((row) => row.player.position), [...POSITIONS]);
  assert.ok(boards.five.includes(boards.mvp[0]));
  assert.ok(boards.mvp.every((row, i, rows) => row.index === playerIndex(row) && (!i || rows[i - 1].index >= row.index)));
});
