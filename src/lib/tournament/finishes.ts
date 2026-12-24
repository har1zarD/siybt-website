import type { Game, GameState, Snapshot } from "./types";

export type Finish = { game: Game; state: GameState };

// The page may revisit the same match, switch languages or loop the demo.
// Mark games by stable fixture ID, never by a player or by the current clock.
export function createFinishTracker(storage: () => Pick<Storage, "getItem" | "setItem">) {
  const shown = new Set<string>();
  return (previous: Game[], { games, live }: Snapshot) => {
    const ended: Finish[] = [];
    if (previous === live) return ended;
    for (const game of previous) {
      const state = games[game.id];
      if (state.status !== "final" || shown.has(game.id)) continue;
      shown.add(game.id);
      const key = "winter.scorer." + game.id;
      try {
        const persistent = storage();
        if (persistent.getItem(key)) continue;
        persistent.setItem(key, "1");
      } catch { /* Keep deduplicating in memory when storage is blocked. */ }
      ended.push({ game, state });
    }
    return ended;
  };
}
