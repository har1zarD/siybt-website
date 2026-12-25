"use client";

import { memo } from "react";
import type { PlayerStats } from "@/lib/tournament/types";
import { useCopy } from "./copy";
import { TeamLink } from "./score";

const PlayerRow = memo(function PlayerRow({ line, team }: { line: PlayerStats; team: boolean }) {
  return (
    <tr>
      <th scope="row" className="py-3 pr-2 text-left font-sans wrap-anywhere text-sm font-medium">
        <span className="mr-1 font-mono text-xs text-ink/75">#{line.player.number}</span> {line.player.name}
        {team && <span className="mt-1 block text-xs text-ink/75"><TeamLink team={line.team} /></span>}
      </th>
      <td className="font-display text-xl">{line.points}</td>
      <td>{line.rebounds}</td><td>{line.assists}</td>
      <td>{line.made}/{line.attempted}</td>
    </tr>
  );
});

export function PlayerTable({ rows, teams = false }: { rows: PlayerStats[]; teams?: boolean }) {
  const t = useCopy();
  return (
    <table className="w-full text-right font-mono text-xs tabular-nums sm:text-sm">
      <thead className="border-b border-line-strong text-xs uppercase tracking-wide text-ink/75">
        <tr>
          <th className="py-3 text-left">{t.player}</th>
          <th className="pl-2" title={t.points}>{t.pts}</th>
          <th className="pl-2" title={t.rebounds}>{t.reb}</th>
          <th className="pl-2" title={t.assists}>{t.ast}</th>
          <th className="pl-2">{t.shots}</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {rows.map((row) => <PlayerRow key={row.player.id} line={row} team={teams} />)}
      </tbody>
    </table>
  );
}
