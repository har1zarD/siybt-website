"use client";

import { memo, useState } from "react";
import { EVENT } from "@/lib/facts";
import { gameById } from "@/lib/tournament/schedule";
import { useFeed } from "@/lib/tournament/store";
import type { Game, Play, Side } from "@/lib/tournament/types";
import { dateLabel, period, useCopy } from "./copy";
import { TeamCrest } from "./crest";
import { Clock, LiveHeading, Score, SideName, TeamLink } from "./score";
import { PlayerTable } from "./stats";
import { Name } from "@/components/name";

function QuarterScores({ game }: { game: Game }) {
  const t = useCopy();
  const quarters = useFeed((s) => s.games[game.id].quarters);
  const columns = Array.from({ length: Math.max(quarters.length, EVENT.quarters) }, (_, i) => i);
  return (
    <table className="w-full text-right font-mono text-xs tabular-nums md:text-base [&_td]:pl-3 [&_th+th]:pl-3 md:[&_td]:pl-5 md:[&_th+th]:pl-5">
      <caption className="mb-5 text-left"><span className="text-eyebrow-section">{t.recap}</span></caption>
      <thead className="border-b border-line-strong text-ink/75">
        <tr>
          <th className="py-3 text-left">{t.team}</th>
          {columns.map((i) => <th key={i}>{period(t, i + 1)}</th>)}
          <th>{t.total}</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line-strong">
        {[game.home, game.away].map((team, side) => (
          <tr key={team.id}>
            <th scope="row" className="min-w-32 py-4 text-left font-display leading-tight text-lg font-normal uppercase md:text-2xl">
              <TeamLink team={team} />
            </th>
            {columns.map((i) => <td key={i}>{quarters[i]?.[side] ?? "–"}</td>)}
            <td className="font-display text-2xl">{quarters.reduce((sum, q) => sum + q[side], 0)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function BoxScore({ game }: { game: Game }) {
  const t = useCopy();
  const rows = useFeed((s) => s.games[game.id].box);
  return (
    <section className="mt-14 border-t border-line-strong pt-10">
      <h2 className="text-big">{t.box}</h2>
      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
        {[game.home, game.away].map((team, side) => (
          <div key={team.id}>
            <h3 className="mb-3 text-2xl"><TeamLink team={team} /></h3>
            <PlayerTable rows={rows.filter((line) => line.side === side)} />
          </div>
        ))}
      </div>
    </section>
  );
}

const EventRow = memo(function EventRow({ play, game }: { play: Play; game: Game }) {
  const t = useCopy();
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 py-3 text-sm wrap-anywhere">
      <span className="font-mono text-xs leading-5 text-ink/65">
        {period(t, play.quarter)} {play.clock}
        <span className="mt-1 flex items-center gap-1.5"><TeamCrest team={play.side ? game.away : game.home} />{(play.side ? game.away : game.home).code}</span>
      </span>
      <div>
        <p className="font-medium">#{play.player.number} {play.player.name}</p>
        <p className="text-[0.8125rem] leading-relaxed text-ink/80">
          {[t.ft, t.two, t.three][play.value - 1]} · {play.made ? t.made : t.missed}
          {play.assist && <span className="block">{t.assisted} · {play.assist.name}</span>}
          {play.rebound && <span className="block">{t.rebound} · {play.rebound.name}</span>}
        </p>
      </div>
      <span className="font-display text-lg tabular-nums">{play.score.join(" – ")}</span>
    </li>
  );
});

function PlayByPlay({ game }: { game: Game }) {
  const t = useCopy();
  const events = useFeed((s) => s.games[game.id].events);
  return (
    <section>
      <h2 className="mb-5 text-eyebrow-section">{t.plays}</h2>
      <ol tabIndex={0} aria-label={t.plays}
        className="max-h-96 divide-y divide-line overflow-y-auto overscroll-contain border-y border-line-strong pr-2">
        {events.slice().reverse().map((play) => <EventRow key={play.id} play={play} game={game} />)}
      </ol>
    </section>
  );
}

const Shot = memo(function Shot({ play }: { play: Play }) {
  const t = useCopy();
  return (
    <g transform={"translate(" + play.x + " " + play.y + ")"}>
      <title>{`${play.player.name} · ${period(t, play.quarter)} ${play.clock} · ${play.made ? t.made : t.missed}`}</title>
      {play.made
        ? <circle r=".145" className="fill-accent stroke-ink" strokeWidth=".03" />
        : <path d="M-.11 -.11 L.11 .11 M-.11 .11 L.11 -.11" className="stroke-snow" strokeWidth=".06" />}
    </g>
  );
});

function ShotMap({ game }: { game: Game }) {
  const t = useCopy();
  const [side, setSide] = useState<Side>(0);
  const events = useFeed((s) => s.games[game.id].events);
  const shots = events.filter((p) => p.side === side);
  const made = shots.filter((p) => p.made).length;
  return (
    <section>
      <h2 className="mb-5 text-eyebrow-section">{t.map}</h2>
      <div className="rounded-card bg-ink p-4 text-snow md:p-6">
        <div className="mb-5 grid grid-cols-2 gap-2" role="group" aria-label={t.selection}>
          {[game.home, game.away].map((team, i) => (
            <button key={team.id} aria-pressed={side === i} onClick={() => setSide(i as Side)}
              className="flex items-center justify-center gap-2 rounded-input wrap-anywhere max-sm:flex-col border border-white/30 px-2 py-2 text-sm aria-pressed:bg-accent aria-pressed:text-ink">
              <TeamCrest team={team} /><Name>{team.name}</Name>
            </button>
          ))}
        </div>
        <svg role="img" aria-label={t.map + " · " + (side ? game.away : game.home).name} viewBox="-.1 -.1 15.2 14.2"
          className="mx-auto w-full max-w-md">
          <g fill="none" stroke="currentColor" strokeWidth=".045" opacity=".5">
            <rect width="15" height="14" />
            <rect x="5.05" width="4.9" height="5.8" />
            <circle cx="7.5" cy="5.8" r="1.8" />
            <path d="M.9 0V2.99A6.75 6.75 0 0 0 14.1 2.99V0 M6.6 1.2H8.4 M5.7 14a1.8 1.8 0 0 1 3.6 0" />
            <circle cx="7.5" cy="1.575" r=".225" />
          </g>
          {shots.map((play) => <Shot key={play.id} play={play} />)}
        </svg>
        <div className="mt-4 flex justify-between gap-2 font-mono text-xs">
          <span className="text-accent">● {t.made} {made}</span><span>× {t.missed} {shots.length - made}</span>
        </div>
      </div>
    </section>
  );
}

export function Match({ id }: { id: string }) {
  const t = useCopy();
  const game = gameById.get(id)!;
  const status = useFeed((s) => s.games[id].status);
  return (
    <>
      <LiveHeading page="match" title={t.match}>
        <div className="flex flex-wrap justify-between gap-3 border-t border-white/20 pt-5 font-mono text-xs uppercase tracking-wider">
          <span>{game.category} · {t.stages[game.stage]} · {dateLabel(t, game.day)} · {game.time}</span>
          <span>{game.venue}</span>
        </div>
        <div className="mt-7 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-center font-display text-[clamp(16px,4vw,66px)] uppercase leading-tight sm:gap-3 max-sm:[&_a]:flex-col">
          <span><SideName game={game} side={0} link /></span>
          <span className="text-[clamp(27px,7.5vw,120px)] text-accent">{status === "upcoming" ? "×" : <Score game={game} />}</span>
          <span><SideName game={game} side={1} link /></span>
        </div>
        <p className="mt-4 text-center text-eyebrow text-accent">
          {t[status]} {status === "live" && <Clock game={game} />}
        </p>
      </LiveHeading>
      <div className="container-edge mx-auto py-12 md:py-16">
        {status === "upcoming" ? <p>{t.pending}</p> : (
          <>
            <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
              <div className="min-w-0 space-y-12">
                <div className="overflow-x-auto"><QuarterScores game={game} /></div>
                <PlayByPlay game={game} />
              </div>
              <ShotMap game={game} />
            </div>
            <BoxScore game={game} />
          </>
        )}
      </div>
    </>
  );
}
