"use client";

import { useTranslations } from "next-intl";
import { useNow } from "@/lib/tournament/now";
import { LIVE, RESULTS, scoreOf } from "@/lib/tournament/results";
import { findGame, GAMES, isTeam } from "@/lib/tournament/schedule";
import { STATS } from "@/lib/tournament/stats";
import type { Game, Side } from "@/lib/tournament/types";
import { Link } from "@/i18n/navigation";
import { GamesByDay, ScheduleNote, StreamBadge, useCategoryLabel, useSideText, useStageLabel } from "../schedule/parts";
import { dateLabel, useCopy } from "./copy";
import { TeamCrest } from "./crest";
import { LiveHeading } from "./heading";
import { BoxScore, QuarterScores, TeamStats, TopScorers } from "./stats";
import { Name } from "@/components/name";

function MatchSide({ side }: { side: Side }) {
  const text = useSideText();
  const name = "font-display text-[clamp(1.125rem,3vw,3rem)] leading-tight uppercase wrap-anywhere text-balance";
  if (!isTeam(side)) return <span className={name}>{text(side)}</span>;
  return (
    <Link href={{ pathname: "/live/team/[id]", params: { id: side.id } }} prefetch={false}
      className="group flex min-w-0 flex-col items-center gap-3 md:gap-5">
      <TeamCrest club={side.club} size={256} onDark className="size-18 transition-transform duration-300 motion-safe:group-hover:scale-105 md:size-32" />
      <span className={`${name} decoration-accent decoration-2 underline-offset-8 group-hover:underline`}><Name>{side.club.name}</Name></span>
    </Link>
  );
}

function Scoreboard({ game }: { game: Game }) {
  const t = useCopy();
  const now = useNow();
  const score = scoreOf(game.id);
  const quarter = LIVE[game.id]?.quarter;
  const live = game.start <= now && now < game.end;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 border-t border-white/20 pt-7 text-center md:gap-8">
      <MatchSide side={game.sides[0]} />
      <div>
        <p className="font-display text-[clamp(2.25rem,7vw,6.5rem)] leading-none whitespace-nowrap text-accent tabular-nums">{score?.join(" : ") ?? game.time}</p>
        <p className="mt-3 flex items-center justify-center gap-2 text-sm font-semibold md:text-lg">
          {RESULTS[game.id] ? t.ended : live ? <><span aria-hidden className="live-dot text-live-bright" />{quarter ? t.quarter(quarter) : t.live}</> : dateLabel(t, game.day)}
        </p>
      </div>
      <MatchSide side={game.sides[1]} />
    </div>
  );
}

export function Match({ id }: { id: string }) {
  const t = useCopy();
  const schedule = useTranslations("schedule");
  const stage = useStageLabel();
  const label = useCategoryLabel();
  const game = findGame(id)!;
  const others = GAMES.filter((item) => item !== game && item.groups.some((group) => game.groups.includes(group)));
  return (
    <>
      <LiveHeading page="match" title={`${label(game.category)} · ${schedule("number", { n: game.id })}`}>
        <Scoreboard game={game} />
        <dl className="mt-8 grid grid-cols-3 gap-3 border-t border-white/20 pt-5">
          {([
            [t.time, `${dateLabel(t, game.day)} · ${game.time}`],
            [t.court, <span key="court" className="flex flex-wrap items-center gap-2"><Name>{game.court}</Name><StreamBadge court={game.court} /></span>],
            [t.stage, stage(game)],
          ] as const).map(([name, value]) => (
            <div key={name}>
              <dt className="text-sm text-snow/80">{name}</dt>
              <dd className="mt-1 font-medium md:text-lg">{value}</dd>
            </div>
          ))}
        </dl>
      </LiveHeading>
      <div className="container-edge mx-auto py-8 md:py-12">
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <div className="grid gap-5"><QuarterScores game={game} /><TopScorers game={game} /></div>
          <TeamStats game={game} />
        </div>
        <h2 className="mt-12 text-3xl md:mt-16 md:text-5xl">{t.box}</h2>
        {!STATS[game.id] && <ScheduleNote>{t.pending}</ScheduleNote>}
        <div className="mt-5 grid gap-5 xl:grid-cols-2">
          <BoxScore game={game} side={0} /><BoxScore game={game} side={1} />
        </div>
        <h2 className="mt-12 mb-5 text-3xl md:mt-16 md:text-5xl">{game.groups.map((group) => schedule("group", { group })).join(" · ")}</h2>
        <GamesByDay games={others} />
      </div>
    </>
  );
}
