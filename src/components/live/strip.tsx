"use client";

import { useTranslations } from "next-intl";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useNow } from "@/lib/tournament/now";
import { LIVE, RESULTS, scoreOf } from "@/lib/tournament/results";
import { GAMES, isTeam } from "@/lib/tournament/schedule";
import type { Game } from "@/lib/tournament/types";
import { Name } from "@/components/name";
import { useCategoryLabel, useSideText } from "../schedule/parts";
import { matchHref, useCopy } from "./copy";
import { TeamCrest } from "./crest";

function StripGame({ game, live }: { game: Game; live: boolean }) {
  const t = useCopy();
  const label = useCategoryLabel();
  const text = useSideText();
  const score = scoreOf(game.id);
  const quarter = LIVE[game.id]?.quarter;
  return (
    <li className="flex min-w-0 bg-ink max-sm:nth-4:hidden sm:max-xl:last:odd:col-span-2">
      <Link href={matchHref(game)} prefetch={false}
        className="group relative min-w-0 flex-1 px-4 py-4 transition-colors duration-200 before:absolute before:inset-x-0 before:-top-px before:h-0.5 before:origin-left before:scale-x-0 before:bg-accent before:transition-transform before:duration-300 before:ease-out hover:bg-white/8 hover:before:scale-x-100 focus-visible:bg-white/8 focus-visible:-outline-offset-4 active:bg-white/15 md:px-5">
        <span className="flex items-center gap-2 text-sm">
          <b className="font-semibold text-accent">{label(game.category)}</b>
          <span className="min-w-0 truncate text-snow/80"><Name>{game.court}</Name></span>
          <span className="ml-auto flex shrink-0 items-center gap-2.5 font-semibold">
            {RESULTS[game.id] ? t.ended : live && <><span aria-hidden className="live-dot text-live-bright" />{quarter ? t.quarter(quarter) : t.live}</>}
            <ArrowUpRight aria-hidden className="size-5 text-snow/60 transition group-hover:text-accent motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
          </span>
        </span>
        <span className="mt-3 grid gap-2">
          {game.sides.map((side, i) => (
            <span key={i} className="flex min-h-9 items-center gap-3">
              {isTeam(side) && <TeamCrest club={side.club} size={72} onDark className="size-9" />}
              <span className="min-w-0 flex-1 font-display text-xl leading-tight uppercase wrap-anywhere"><Name>{text(side)}</Name></span>
              {score && <span className="font-display text-2xl leading-none text-accent tabular-nums">{score[i]}</span>}
            </span>
          ))}
        </span>
      </Link>
    </li>
  );
}

/** The games on court with the latest results, or the next games while nobody plays. */
export function LiveStrip() {
  const t = useCopy();
  const schedule = useTranslations("schedule");
  const now = useNow();
  const current = GAMES.filter((game) => game.start <= now && now < game.end);
  const upcoming = GAMES.filter((game) => game.start > now);
  const next = current.length ? [] : upcoming.filter((game) => game.start === upcoming[0].start);
  const finished = GAMES.filter((game) => game.end <= now && RESULTS[game.id]).reverse();
  const games = [...current, ...next, ...finished];
  if (!games.length) return null;
  const live = current.length > 0;
  const playing = live || next.length > 0;
  return (
    <section className="bg-ink text-snow">
      <div className="container-edge mx-auto py-7 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <h2 className="flex flex-wrap items-baseline gap-x-4 text-2xl md:text-3xl">
            <span className="flex items-center gap-4">
              {live && <span aria-hidden className="live-dot size-3 text-live-bright" />}
              {live ? t.now : next.length ? t.next : t.results}
            </span>
            {next.length > 0 && <span className="whitespace-nowrap text-accent">{schedule(`days.${next[0].day}.title`)} · {next[0].time}</span>}
          </h2>
          <Link href={playing ? "/live" : "/results"} className="press-button" data-tone="light" data-size="sm">
            {playing ? t.live : t.results}<ArrowRight aria-hidden />
          </Link>
        </div>
        <ul className="mt-5 grid gap-px border-y border-white/20 bg-white/20 sm:grid-cols-2 xl:auto-cols-fr xl:grid-flow-col xl:grid-cols-none">
          {games.slice(0, 4).map((game) => <StripGame key={game.id} game={game} live={current.includes(game)} />)}
        </ul>
      </div>
    </section>
  );
}
