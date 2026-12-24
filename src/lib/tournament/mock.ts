import { CLOCK_MS, gameAt } from "./possessions";
import { GAMES, timelines } from "./schedule";
import type { Game, Snapshot } from "./types";

export function snapshotAt(now: number, previous?: Snapshot): Snapshot {
  const games: Snapshot["games"] = {};
  const live: Game[] = [];
  for (const game of GAMES) {
    const state = gameAt(game, timelines[game.id], now, previous?.games[game.id]);
    games[game.id] = state;
    if (state.status === "live") live.push(game);
  }
  const same = previous && live.length === previous.live.length &&
    live.every((game, i) => game === previous.live[i]);
  return { games, now, live: same ? previous.live : live };
}

// A fixed demo origin keeps the prerender, hydration and first paint in sync.
const sunday = GAMES.filter((game) => game.day === "sun");
export const INITIAL = snapshotAt(sunday[0].start + 52 * 60_000);
const lastEnd = Math.max(...sunday.map((game) => game.end));

export function createFeed() {
  const listeners = new Set<() => void>();
  let current = INITIAL;
  return {
    snapshot: () => current,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    advance(ms: number) {
      if (ms <= 0) return;
      // Four seconds of game clock per real second. Skip the break before
      // the finals, then publish the last result before the loop restarts.
      const next = current.now + ms * 4 * CLOCK_MS / 1000;
      if (current.now === lastEnd) current = INITIAL;
      else {
        const running = sunday.find((game) => game.end > next);
        current = snapshotAt(running ? Math.max(next, running.start) : lastEnd, current);
      }
      listeners.forEach((listener) => listener());
    },
  };
}
