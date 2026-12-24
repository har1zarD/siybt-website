"use client";

import { memo, type ReactNode } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { EVENT } from "@/lib/facts";
import { teamKnown } from "@/lib/tournament/schedule";
import { useFeed } from "@/lib/tournament/store";
import type { Game, Side, Team } from "@/lib/tournament/types";
import { dateLabel, matchHref, period, useCopy } from "./copy";
import { ReplayButton } from "./controls";
import { TeamCrest } from "./crest";
import { Name } from "@/components/name";

export function LiveHeading({ title, children, page }: {
  title: string; children?: ReactNode; page: "scores" | "results" | "match" | "team";
}) {
  const t = useCopy();
  return (
    <section className="relative isolate overflow-hidden bg-ink text-snow">
      <Image src={page === "results" ? "/photos/celebration-court.jpg" : "/photos/rebound.jpg"} alt="" fill preload sizes="100vw" className="-z-20 object-cover object-[50%_35%]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-ink/85 via-ink/50 to-ink/25" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-transparent to-ink/50" />
      <div className="container-edge mx-auto pb-8 pt-28 md:pb-10 md:pt-36">
        <div className="flex flex-wrap items-center justify-between gap-3 text-eyebrow">
          <span className="text-accent"><Name>{EVENT.name}</Name> · {t.demo}</span>
          <div className="flex items-center gap-4">
            <span className="hidden text-snow/65 md:inline">{EVENT.dateNumeric}</span>
            <ReplayButton compact />
          </div>
        </div>
        <div className="my-6 flex flex-wrap items-end justify-between gap-5 md:my-10">
          <h1 className="text-giant" lang={page === "team" ? "en" : undefined}>{title}</h1>
          <p className="max-w-xs text-sm leading-relaxed text-snow/70">{t.explanation}</p>
        </div>
        {children}
        <nav className="mt-8 flex flex-wrap gap-5 border-t border-white/20 pt-5 text-eyebrow md:gap-8">
          {([["/live", "scores", t.live], ["/results", "results", t.results], ["/schedule", "schedule", t.schedule]] as const).map(([path, key, label]) => (
            <Link key={key} href={path} aria-current={page === key ? "page" : undefined}
              className="hover:text-accent aria-[current=page]:text-accent">{label}</Link>
          ))}
        </nav>
      </div>
    </section>
  );
}

export function Clock({ game }: { game: Game }) {
  const t = useCopy();
  const quarter = useFeed((s) => s.games[game.id].quarter);
  const clock = useFeed((s) => s.games[game.id].clock);
  return <span aria-label={t.clock} className="whitespace-nowrap font-mono tabular-nums">{period(t, quarter)} {clock}</span>;
}

export function Score({ game }: { game: Game }) {
  const score = useFeed((s) => s.games[game.id].score);
  return <span className="whitespace-nowrap tabular-nums">{score.join(" – ")}</span>;
}

/** A game's two clubs and its score, inside an `@container`. Where the row is too narrow for
    both clubs side by side, each club gets its own line and the score sits beside both,
    so a long club name wraps between words and never inside one. */
export const sides = "grid grid-cols-[minmax(0,1fr)_auto] items-center @min-lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]";
export const sidesHome = "@max-lg:text-left";
export const sidesScore = "@max-lg:col-start-2 @max-lg:row-span-2 @max-lg:row-start-1";
export const sidesAway = "@max-lg:col-start-1 @max-lg:row-start-2 @max-lg:text-left";

export function TeamLink({ team }: { team: Team }) {
  return (
    <Link href={{ pathname: "/live/team/[id]", params: { id: team.id } }} prefetch={false}
      className="inline-flex items-center gap-2 align-middle hover:underline decoration-accent underline-offset-4"><TeamCrest team={team} /><Name>{team.name}</Name></Link>
  );
}

export function SideName({ game, side, link = false, reverse = false }: { game: Game; side: Side; link?: boolean; reverse?: boolean }) {
  const t = useCopy();
  const known = useFeed((s) => teamKnown(game, side, s));
  const team = side === 0 ? game.home : game.away;
  if (!known) return <>{t.winner} {side + 1}</>;
  if (link) return <TeamLink team={team} />;
  return (
    <span className={"inline-flex items-center gap-2 align-middle " + (reverse ? "flex-row-reverse @max-lg:flex-row" : "")}>
      <TeamCrest team={team} /><Name>{team.name}</Name>
    </span>
  );
}

export const Fixture = memo(function Fixture({ game, compact }: { game: Game; compact?: boolean }) {
  const t = useCopy();
  const status = useFeed((s) => s.games[game.id].status);
  return (
    <li>
      <Link href={matchHref(game)} prefetch={false}
        className={"grid items-center gap-2 py-5 hover:bg-paper-warm " + (compact ? "" : "md:grid-cols-[1fr_3fr_1fr_auto] md:gap-6 md:px-3")}>
        <span className="font-mono text-xs tracking-wide text-ink/70">{dateLabel(t, game.day)} · {game.time}</span>
        <div className="@container"><div className={"gap-3 font-display text-xl uppercase leading-tight md:text-2xl " + sides}>
          <span><SideName game={game} side={0} /></span>
          <span className={sidesScore}>{status === "upcoming" ? <span className="text-ink/45">×</span> : <Score game={game} />}</span>
          <span className={"text-right " + sidesAway}><SideName game={game} side={1} reverse /></span>
        </div></div>
        <div className="flex flex-wrap justify-between gap-2 text-xs text-ink/70 md:justify-end">
          <span>{game.venue}</span>
          <span>{status === "live" ? <Clock game={game} /> : t.stages[game.stage]}</span>
        </div>
        {!compact && <ArrowUpRight aria-hidden className="hidden size-5 md:block" />}
      </Link>
    </li>
  );
});
