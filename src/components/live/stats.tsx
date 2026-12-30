import { EVENT } from "@/lib/facts";
import { scoreOf } from "@/lib/tournament/results";
import { isTeam } from "@/lib/tournament/schedule";
import { playersOf, STATS, topScorers, totals } from "@/lib/tournament/stats";
import { STAT_KEYS, type Game, type PlayerLine, type Shots, type Side } from "@/lib/tournament/types";
import { cn } from "@/lib/utils";
import { Panel, useSideText } from "../schedule/parts";
import { useCopy } from "./copy";
import { TeamCrest } from "./crest";
import { Name } from "@/components/name";

const SIDES = [0, 1] as const;
const show = (value?: number | Shots) => value === undefined ? "–" : typeof value === "number" ? value : `${value.made}/${value.attempted}`;

function SideName({ side, onDark = false }: { side: Side; onDark?: boolean }) {
  const text = useSideText();
  return (
    <span className="inline-flex min-w-0 items-center gap-2.5 wrap-anywhere">
      {isTeam(side) && <TeamCrest club={side.club} onDark={onDark} className="size-8" size={64} />}<Name>{text(side)}</Name>
    </span>
  );
}

function Jersey({ number }: { number?: number }) {
  return (
    <span className={cn("grid h-9 w-10 shrink-0 place-items-center rounded-input font-display text-lg leading-none tabular-nums",
      number === undefined ? "border border-dashed border-ink/30 text-ink/60" : "bg-primary text-snow")}>{number ?? "–"}</span>
  );
}

function PlayerName({ player }: { player: PlayerLine }) {
  const t = useCopy();
  return player.name ? <Name>{player.name}</Name> : <span className="text-ink/70">{t.player} {player.number}</span>;
}

export function QuarterScores({ game }: { game: Game }) {
  const t = useCopy();
  const quarters = STATS[game.id]?.quarters ?? [];
  const columns = Array.from({ length: Math.max(quarters.length, EVENT.quarters) }, (_, i) => i);
  return (
    <Panel as="h2" title={t.byQuarter}>
      <div className="relative overflow-x-auto rounded-b-md">
        <table className="w-full text-center tabular-nums">
          <caption className="sr-only">{t.byQuarter}</caption>
          <thead className="bg-paper text-sm text-primary">
            <tr>
              <th scope="col" className="py-2.5 pl-3 text-left font-semibold md:pl-4">{t.team}</th>
              {columns.map((i) => (
                <th key={i} scope="col" aria-label={t.quarter(i + 1)} className="w-8 font-semibold md:w-[11%]">{i < EVENT.quarters ? i + 1 : t.overtimeShort}</th>
              ))}
              <th scope="col" className="w-16 px-1 font-semibold md:w-[17%]">{t.total}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-strong">
            {SIDES.map((side) => (
              <tr key={side}>
                <th scope="row" className="min-w-32 py-4 pr-1 pl-3 text-left text-sm leading-tight font-semibold md:pl-4 md:text-base"><SideName side={game.sides[side]} /></th>
                {columns.map((i) => <td key={i} className="md:text-lg">{quarters[i]?.[side] ?? "–"}</td>)}
                <td className="bg-paper px-2 font-display text-2xl text-primary md:text-3xl">{scoreOf(game.id)?.[side] ?? "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

export function TopScorers({ game }: { game: Game }) {
  const t = useCopy();
  return (
    <Panel as="h2" title={t.scorers}>
      <div className="grid grid-cols-2 divide-x divide-line-strong">
        {SIDES.map((side) => {
          const players = topScorers(playersOf(game.id, side), 3);
          return (
            <div key={side} className="min-w-0">
              <h3 className="flex min-h-13 items-center bg-paper px-3 py-2 font-sans text-sm leading-tight font-semibold tracking-normal normal-case md:px-4"><SideName side={game.sides[side]} /></h3>
              <ol className="divide-y divide-line-strong border-t border-line-strong">
                {[0, 1, 2].map((i) => (
                  <li key={i} className="flex min-h-15 items-center gap-3 px-3 py-2 text-sm leading-tight font-semibold md:px-4 md:text-base">
                    <Jersey number={players[i]?.number} />
                    <span className="min-w-0 flex-1 wrap-anywhere">{players[i] && <PlayerName player={players[i]} />}</span>
                    <span className="font-display text-2xl font-normal text-primary tabular-nums">{show(players[i]?.points)}</span>
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

const share = (value?: number | Shots) => value === undefined ? 0 : typeof value === "number" ? value : value.made / (value.attempted || 1);

export function TeamStats({ game }: { game: Game }) {
  const t = useCopy();
  const [home, away] = SIDES.map((side) => totals(playersOf(game.id, side)));
  return (
    <Panel as="h2" title={t.teamStats}>
      <div className="flex items-center justify-between gap-4 bg-paper px-4 py-2.5 text-sm leading-tight font-semibold md:px-5">
        <SideName side={game.sides[0]} /><span className="text-right"><SideName side={game.sides[1]} /></span>
      </div>
      <dl className="divide-y divide-line border-t border-line-strong px-4 md:px-5">
        {STAT_KEYS.filter((key) => key !== "points").map((key) => {
          const values = [share(home[key]), share(away[key])];
          const sum = values[0] + values[1];
          return (
            <div key={key} className="grid grid-cols-[4rem_minmax(0,1fr)_4rem] items-center gap-x-3 gap-y-2 py-3 tabular-nums">
              <dt className="col-start-2 row-start-1 text-center text-sm font-medium text-ink/80">{t.stats[key][1]}</dt>
              <dd className="col-start-1 row-start-1 font-display text-xl text-primary">{show(home[key])}</dd>
              <dd className="col-start-3 row-start-1 text-right font-display text-xl text-primary">{show(away[key])}</dd>
              <dd aria-hidden className="col-span-3 flex h-1.5 gap-1">
                {values.map((value, i) => (
                  <span key={i} style={{ flexGrow: sum ? value / sum : 1 }} className={cn("basis-0 rounded-full", !sum ? "bg-line" : i ? "bg-accent" : "bg-primary")} />
                ))}
              </dd>
            </div>
          );
        })}
      </dl>
    </Panel>
  );
}

export function BoxScore({ game, side }: { game: Game; side: 0 | 1 }) {
  const t = useCopy();
  const text = useSideText();
  const players = playersOf(game.id, side);
  const total = totals(players);
  const cell = "px-2 text-center";
  const sticky = "sticky left-0 z-10 px-3 text-left font-semibold md:px-4";
  return (
    <Panel title={<SideName side={game.sides[side]} onDark />}>
      <div tabIndex={0} role="region" aria-label={`${t.box} · ${text(game.sides[side])}`} className="relative overflow-x-auto rounded-b-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        <table className="w-full min-w-[38rem] text-sm tabular-nums">
          <caption className="sr-only">{t.box} · {text(game.sides[side])}</caption>
          <thead className="text-primary">
            <tr>
              <th scope="col" className={cn(sticky, "bg-paper py-2.5")}>{t.player}</th>
              {STAT_KEYS.map((key) => <th key={key} scope="col" className={cn(cell, "bg-paper font-semibold")}><abbr title={t.stats[key][1]} className="no-underline">{t.stats[key][0]}</abbr></th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {players.map((player) => (
              <tr key={player.number} className="group">
                <th scope="row" className={cn(sticky, "bg-snow py-1.5 transition-colors group-hover:bg-paper")}>
                  <span className="flex items-center gap-3 leading-tight"><Jersey number={player.number} /><PlayerName player={player} /></span>
                </th>
                {STAT_KEYS.map((key) => (
                  <td key={key} className={cn(cell, "transition-colors group-hover:bg-paper", key === "points" && "font-display text-xl text-primary")}>{show(player[key])}</td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot className="text-primary">
            <tr>
              <th scope="row" className={cn(sticky, "border-t border-line-strong bg-paper py-3")}>{t.total}</th>
              {STAT_KEYS.map((key) => <td key={key} className={cn(cell, "border-t border-line-strong bg-paper font-semibold", key === "points" && "font-display text-xl font-normal")}>{show(total[key])}</td>)}
            </tr>
          </tfoot>
        </table>
      </div>
    </Panel>
  );
}
