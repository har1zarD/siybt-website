import type { Game, GameState, Play, PlayerStats, Score, Side, Team } from "./types";

// One clock second occupies 1.5 seconds of the booked slot, including stoppages.
export const CLOCK_MS = 1_500;

function randomStream(seed: number) {
  // Xorshift stays at zero forever, producing a tie in every overtime.
  let state = (seed | 0) || 0x51b72027;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

export function formatClock(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function location(value: Play["value"], random: () => number): [number, number] {
  if (value === 1) return [7.5, 5.8];
  if (value === 3 && random() < 0.25) {
    // Behind one of the two straight sections, 90 cm inside the sideline.
    return [random() < 0.5 ? 0.5 : 14.5, 0.55 + random() * 2.4];
  }
  const arc = value === 3;
  const radius = arc ? 6.93 + 1.55 * random() : 0.5 + 5.95 * random() ** 2;
  const angle = (random() - 0.5) * (arc ? 1.9 : Math.PI);
  return [7.5 + Math.sin(angle) * radius, 1.575 + Math.cos(angle) * radius];
}

export type Timeline = { plays: Play[]; seconds: number };

export function simulate(seed: number, minutes: number, home: Team, away: Team): Timeline {
  const random = randomStream(seed);
  const teams = [home, away];
  const plays: Play[] = [];
  const score: Score = [0, 0];
  let seconds = 0;

  // The clock restarts for every five-minute overtime. A miss can keep the
  // ball with the attacking team. A shooting foul creates a pair of throws.
  for (let quarter = 1; quarter <= 4 || score[0] === score[1]; quarter++) {
    const length = quarter <= 4 ? minutes * 60 : 300;
    let side: Side = quarter % 2 === 1 ? 0 : 1;
    let tick = 0;
    while ((tick += 10 + Math.floor(13 * random())) <= length) {
      const players = teams[side].players;
      const index = random() < 0.48
        ? Math.floor(random() ** 1.6 * 5)
        : Math.floor(random() * players.length);
      const player = players[index];
      const roll = random();
      const value = roll < 0.08 ? 1 : roll < 0.3 ? 3 : 2;
      const accuracy = value === 1 ? 0.685 : value === 3 ? 0.305 : 0.475;
      const other: Side = side === 0 ? 1 : 0;
      let next = other;
      for (let shots = value === 1 ? 2 : 1; shots > 0; shots--) {
        const [x, y] = location(value, random);
        const made = random() < accuracy;
        const points = made ? value : 0;
        score[side] += points;
        const play: Play = {
          id: plays.length, quarter, side, player, elapsed: seconds + tick,
          clock: formatClock(length - tick), made, value, points,
          x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100,
          score: [score[0], score[1]],
        };
        if (made && value !== 1 && random() < 0.58) {
          const offset = 1 + Math.floor(random() * (players.length - 1));
          play.assist = players[(index + offset) % players.length];
        } else if (!made && shots === 1 && tick < length) {
          if (random() < 0.23) next = side;
          const roster = teams[next].players;
          play.reboundSide = next;
          play.rebound = roster[Math.floor(random() * roster.length)];
        }
        plays.push(play);
      }
      side = next;
    }
    seconds += length;
  }
  return { plays, seconds };
}

function emptyBox(team: Team, side: Side): PlayerStats[] {
  return team.players.map((player) => ({
    team, side, player, points: 0, rebounds: 0, assists: 0, made: 0, attempted: 0,
  }));
}

// Only reduce the visible prefix, never use the simulated future in live stats.
function statistics(game: Game, events: Play[], quarter: number) {
  const quarters = Array.from({ length: quarter }, (): Score => [0, 0]);
  const box = [...emptyBox(game.home, 0), ...emptyBox(game.away, 1)];
  const byId = new Map(box.map((line) => [line.player.id, line]));
  let max = 0;
  for (const event of events) {
    const { side, points, player, assist, rebound } = event;
    const row = byId.get(player.id)!;
    row.points += points;
    row.attempted++;
    if (event.made) row.made++;
    if (assist) byId.get(assist.id)!.assists++;
    if (rebound) byId.get(rebound.id)!.rebounds++;
    max = Math.max(max, row.points);
    quarters[event.quarter - 1][side] += points;
  }
  const score: Score = events.at(-1)?.score ?? [0, 0];
  const leaders = max ? box.filter((row) => row.points === max) : [];
  return { quarters, box, score, leaders, events };
}

export function gameAt(game: Game, timeline: Timeline, now: number, previous?: GameState): GameState {
  const status = now < game.start ? "upcoming" : now < game.end ? "live" : "final";
  if (previous && previous.status === status && status !== "live") return previous;
  const { plays, seconds } = timeline;
  const elapsed = Math.min(seconds, Math.max(0, Math.floor((now - game.start) / CLOCK_MS)));
  const period = game.minutes * 60;
  const index = Math.min(elapsed, seconds - 1);
  const quarter = index < period * 4 ? 1 + Math.floor(index / period) : 5 + Math.floor((index - period * 4) / 300);
  const clock = formatClock(period * Math.min(4, quarter) + Math.max(0, quarter - 4) * 300 - elapsed);
  if (previous?.status === status && previous.quarter === quarter && previous.clock === clock) return previous;

  let count = elapsed === seconds ? plays.length : 0;
  if (elapsed > 0) {
    while (count < plays.length && plays[count].elapsed <= elapsed) count++;
  }
  // Preserve object identity across clock ticks for every selector except clock.
  if (previous && previous.events.length === count) {
    if (previous.quarter === quarter) return { ...previous, status, clock };
    const quarters = previous.quarters.slice(0, quarter);
    while (quarters.length < quarter) quarters.push([0, 0]);
    return { ...previous, status, clock, quarter, quarters };
  }
  const events = count === plays.length ? plays : plays.slice(0, count);
  const next = statistics(game, events, quarter);
  if (previous && previous.score[0] === next.score[0] && previous.score[1] === next.score[1]) {
    next.score = previous.score;
    if (previous.quarter === quarter) next.quarters = previous.quarters;
  }
  // Rows for players outside the new possession do not need to repaint.
  if (previous) {
    next.box = next.box.map((line, i) => {
      const prev = previous.box[i];
      return line.points === prev.points && line.rebounds === prev.rebounds &&
        line.assists === prev.assists && line.attempted === prev.attempted ? prev : line;
    });
  }
  return { status, quarter, clock, ...next };
}
