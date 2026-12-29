"use client";

import { useTranslations } from "next-intl";
import { ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useNow } from "@/lib/tournament/now";
import { LIVE, RESULTS, scoreOf } from "@/lib/tournament/results";
import { GAMES, isTeam } from "@/lib/tournament/schedule";
import type { Game } from "@/lib/tournament/types";
import { Name } from "@/components/name";
import { useCategoryLabel, useSideText } from "../schedule/parts";
import { useAutoplay } from "./autoplay";
import { matchHref, useCopy } from "./copy";
import { TeamCrest } from "./crest";

function StripGame({ game, live }: { game: Game; live: boolean }) {
  const t = useCopy();
  const label = useCategoryLabel();
  const text = useSideText();
  const score = scoreOf(game.id);
  const quarter = LIVE[game.id]?.quarter;
  return (
    <li className="flex min-w-0 grow shrink-0 basis-[86%] snap-start border-y border-r border-white/20 last:border-r-0 sm:basis-[46%] xl:basis-1/4">
      <Link href={matchHref(game)} prefetch={false}
        className="group relative min-w-0 flex-1 p-3 before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:origin-left before:scale-x-0 before:bg-accent before:transition-transform before:duration-300 before:ease-out hover:bg-white/8 hover:before:scale-x-100 focus-visible:bg-white/8 focus-visible:shadow-none focus-visible:-outline-offset-4 active:bg-white/15 md:px-5 md:py-4">
        <span className="flex flex-wrap items-center gap-x-2 text-xs sm:text-sm">
          <b className="font-semibold text-accent">{label(game.category)}</b>
          <span className="text-snow/80"><Name>{game.court}</Name></span>
          <span className="ml-auto flex items-center gap-2 font-semibold">
            {RESULTS[game.id] ? t.ended : live && <><span aria-hidden className="live-dot text-live-bright" />{quarter ? t.quarter(quarter) : t.live}</>}
            <ArrowUpRight aria-hidden className="size-5 text-snow/60 transition-transform group-hover:text-accent motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
          </span>
        </span>
        <span className="mt-2 grid gap-1.5 md:mt-3 md:gap-2">
          {game.sides.map((side, i) => (
            <span key={i} className="flex min-h-9 items-center gap-2 md:gap-3">
              {isTeam(side) && <TeamCrest club={side.club} size={72} onDark className="size-9" />}
              <span className="min-w-0 flex-1 font-display text-lg leading-tight uppercase wrap-anywhere sm:text-xl">{isTeam(side) ? <Name>{text(side)}</Name> : text(side)}</span>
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
  const games = [...current, ...next].slice(0, 9);
  if (games.length < 4) games.push(...finished.slice(0, 4 - games.length));
  const row = useAutoplay(games.length);
  if (!games.length) return null;
  const live = current.length > 0;
  const playing = live || next.length > 0;
  return (
    <section className="bg-ink text-snow">
      <div className="container-edge mx-auto py-4 md:py-8">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex min-w-0 flex-col gap-x-4 gap-y-1 text-[clamp(1rem,4.9vw,1.5rem)] sm:flex-row sm:flex-wrap sm:items-baseline sm:text-2xl md:text-3xl">
            <span className={next.length ? "max-sm:font-mono max-sm:text-xs max-sm:font-semibold max-sm:tracking-widest" : "flex items-center gap-3 max-sm:text-2xl"}>
              {live && <span aria-hidden className="live-dot size-3 text-live-bright" />}
              {live ? t.now : next.length ? t.next : t.results}
            </span>
            {next.length > 0 && <span className="text-accent">{schedule(`days.${next[0].day}.title`)} · {next[0].time}</span>}
          </h2>
          <div className="flex shrink-0 gap-2">
            {row.overflows && (
              <button type="button" onClick={row.toggle} aria-label={row.paused ? t.play : t.pause}
                className="press-button w-11 px-0! motion-reduce:hidden" data-tone="light" data-size="sm">
                {row.paused ? <Play aria-hidden fill="currentColor" /> : <Pause aria-hidden fill="currentColor" />}
              </button>
            )}
            <Link href={playing ? "/live" : "/results"} className="press-button max-sm:px-3 max-sm:[&>svg]:hidden" data-tone="light" data-size="sm">
              {playing ? t.live : t.results}<ArrowRight aria-hidden />
            </Link>
          </div>
        </div>
        <ul ref={row.ref} className="snap-row mt-3 flex [--edge:clamp(1rem,4.5vw,5rem)] max-xl:-mx-(--edge) max-xl:scroll-px-(--edge) max-xl:px-(--edge) md:mt-5">
          {games.map((game) => <StripGame key={game.id} game={game} live={current.includes(game)} />)}
        </ul>
      </div>
    </section>
  );
}
