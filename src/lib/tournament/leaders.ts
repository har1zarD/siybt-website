import { GAMES } from "./schedule";
import type { PlayerStats, Snapshot } from "./types";

export type LeaderLine = PlayerStats & { index: number; live: boolean };
export type Leaders = Record<"mvp" | "points" | "assists" | "rebounds", LeaderLine[]> & { five: LeaderLine[] };

export const POSITIONS = ["PG", "SG", "SF", "PF", "C"] as const;
const TOP = 5;

// Points, rebounds and assists, minus missed shots.
export function playerIndex(row: PlayerStats) {
  return row.points + row.rebounds + row.assists - (row.attempted - row.made);
}

function add(totals: Map<string, PlayerStats>, box: PlayerStats[]) {
  for (const row of box) {
    const total = totals.get(row.player.id);
    totals.set(row.player.id, total ? {
      ...total,
      points: total.points + row.points,
      rebounds: total.rebounds + row.rebounds,
      assists: total.assists + row.assists,
      made: total.made + row.made,
      attempted: total.attempted + row.attempted,
    } : row);
  }
}

/** Tournament totals for one category or "all". Finished games are summed once, then only live boxes are added. */
export function createLeaders(category: string) {
  const games = GAMES.filter((game) => category === "all" || game.category === category);
  let finals = -1;
  let base = new Map<string, PlayerStats>();
  let boxes: PlayerStats[][] = [];
  let result: Leaders | undefined;

  return (snapshot: Snapshot): Leaders => {
    const live = games.filter((game) => snapshot.games[game.id].status === "live").map((game) => snapshot.games[game.id].box);
    const ended = games.filter((game) => snapshot.games[game.id].status === "final");
    if (result && ended.length === finals && live.length === boxes.length && live.every((box, i) => box === boxes[i])) return result;
    if (ended.length !== finals) {
      finals = ended.length;
      base = new Map();
      for (const game of ended) add(base, snapshot.games[game.id].box);
    }
    boxes = live;
    const totals = new Map(base);
    const playing = new Set(live.flatMap((box) => box.map((row) => row.team.id)));
    for (const box of live) add(totals, box);
    const lines = [...totals.values()].map((row) => ({ ...row, index: playerIndex(row), live: playing.has(row.team.id) }));
    const ranked = (key: "index" | "points" | "assists" | "rebounds") => lines
      .filter((row) => row[key] > 0)
      .sort((a, b) => b[key] - a[key] || b.index - a.index || a.player.id.localeCompare(b.player.id));
    const mvp = ranked("index");
    result = {
      mvp: mvp.slice(0, TOP),
      points: ranked("points").slice(0, TOP),
      assists: ranked("assists").slice(0, TOP),
      rebounds: ranked("rebounds").slice(0, TOP),
      five: POSITIONS.flatMap((position) => mvp.find((row) => row.player.position === position) ?? []),
    };
    return result;
  };
}
