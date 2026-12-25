"use client";

import { memo, type ReactNode } from "react";
import Image from "next/image";
import { useLinkStatus } from "next/link";
import { ArrowUpRight, LoaderCircle } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { EVENT } from "@/lib/facts";
import { HERO_IMAGES } from "@/lib/hero-images";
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
      <Image src={page === "results" ? HERO_IMAGES.results : HERO_IMAGES.live} alt="" fill preload sizes="100vw" className="-z-20 object-cover object-[50%_35%]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-ink/90 via-ink/70 to-ink/45" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-transparent to-ink/50" />
      <div className="container-edge mx-auto pb-7 pt-24 md:pb-8 md:pt-28">
        <div className="flex flex-wrap items-center justify-between gap-3 text-eyebrow">
          <span className="text-accent"><Name>{EVENT.name}</Name> · {t.demo}</span>
          <div className="flex items-center gap-4">
            <span className="hidden text-snow/85 md:inline">{EVENT.dateNumeric}</span>
            <ReplayButton compact />
          </div>
        </div>
        <div className="my-5 flex flex-wrap items-end justify-between gap-4 md:my-7">
          <h1 className="text-giant" lang={page === "team" ? "en" : undefined}>{title}</h1>
          <p className="max-w-sm text-base leading-relaxed text-snow/90">{t.explanation}</p>
        </div>
        {children}
        <nav className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/25 pt-4 text-eyebrow md:gap-8">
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
  const { quarter, clock } = useFeed((s) => s.games[game.id]);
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
      className="inline-flex min-w-0 max-w-full items-center gap-2 align-middle wrap-anywhere decoration-accent underline-offset-4 hover:underline"><TeamCrest team={team} /><Name>{team.name}</Name></Link>
  );
}

function KnockoutSide({ game, side, children }: { game: Game; side: Side; children: ReactNode }) {
  const t = useCopy();
  const known = useFeed((s) => teamKnown(game, side, s));
  return known ? children : <>{t.winner} {side + 1}</>;
}

export function SideName({ game, side, link = false, reverse = false }: { game: Game; side: Side; link?: boolean; reverse?: boolean }) {
  const team = side === 0 ? game.home : game.away;
  const name = link ? <TeamLink team={team} /> : (
    <span className={"inline-flex max-w-full items-center gap-2 align-middle wrap-anywhere " + (reverse ? "flex-row-reverse @max-lg:flex-row" : "")}>
      <TeamCrest team={team} /><Name>{team.name}</Name>
    </span>
  );
  return game.stage === "group" ? name : <KnockoutSide game={game} side={side}>{name}</KnockoutSide>;
}

export function MatchArrow() {
  const { pending } = useLinkStatus();
  return (
    <span aria-hidden className="match-arrow" data-pending={pending || undefined}>
      {pending ? <LoaderCircle className="size-4 motion-safe:animate-spin" /> : <ArrowUpRight className="size-5" />}
    </span>
  );
}

export const Fixture = memo(function Fixture({ game, compact }: { game: Game; compact?: boolean }) {
  const t = useCopy();
  const status = useFeed((s) => s.games[game.id].status);
  return (
    <li>
      <Link href={matchHref(game)} prefetch={false}
        className={`match-link grid items-center gap-y-2.5 py-4 ${compact ? "" : "lg:grid-cols-[minmax(7rem,1fr)_minmax(0,5fr)_minmax(8rem,1fr)] lg:gap-x-5"}`}>
        <span className="font-mono text-[0.8125rem] leading-relaxed text-ink/75">
          {dateLabel(t, game.day)} <span className="font-semibold text-ink">{game.time}</span>
        </span>
        <div className="@container min-w-0">
          <div className={sides + " gap-x-3 gap-y-2 font-display text-lg leading-tight uppercase @min-lg:text-xl @min-3xl:text-2xl"}>
            <span className="min-w-0"><SideName game={game} side={0} /></span>
            <span className={sidesScore + " match-score"}>
              {status === "upcoming" ? <span className="text-ink/65">×</span> : <Score game={game} />}
            </span>
            <span className={"min-w-0 text-right " + sidesAway}><SideName game={game} side={1} reverse /></span>
          </div>
        </div>
        <div className={`flex flex-wrap gap-x-3 gap-y-0.5 text-sm text-ink/75 ${compact ? "" : "lg:flex-col lg:items-end lg:text-right"}`}>
          <span className="font-medium text-ink">{game.venue}</span>
          <span>{status === "live" ? <Clock game={game} /> : t.stages[game.stage]}</span>
        </div>
        <MatchArrow />
      </Link>
    </li>
  );
});
