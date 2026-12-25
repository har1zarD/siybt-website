"use client";

import { memo } from "react";
import { Link } from "@/i18n/navigation";
import { useFeed } from "@/lib/tournament/store";
import type { Game } from "@/lib/tournament/types";
import { matchHref, useCopy } from "./copy";
import { TeamCrest } from "./crest";
import { Clock, MatchArrow, Score } from "./score";
import { Name } from "@/components/name";

/* The card sizes its names and score from its own width, so the longest club name always fits
   on whole words. Under 17.5rem the clubs go one per line with the score beside both. */
const sides = "grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-balance font-display text-lg uppercase leading-tight @min-[17.5rem]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] @min-[17.5rem]:gap-2 @min-[17.5rem]:text-[clamp(16px,5.8cqi,24px)]";
const club = "min-w-0 min-h-[2lh] wrap-anywhere @max-[17.5rem]:flex @max-[17.5rem]:items-center @max-[17.5rem]:gap-3 @min-[17.5rem]:self-stretch @min-[17.5rem]:min-h-[calc(4rem+3lh)] @min-[31rem]:min-h-[calc(4rem+2lh)]";
const crest = "block h-9 w-8 @min-[17.5rem]:mb-2 @min-[17.5rem]:h-14 @min-[17.5rem]:w-12";
const score = "min-w-[3em] text-center text-[clamp(24px,8vw,30px)] @max-[17.5rem]:col-start-2 @max-[17.5rem]:row-span-2 @max-[17.5rem]:row-start-1 @min-[17.5rem]:text-[clamp(24px,9cqi,36px)]";
const away = "@max-[17.5rem]:col-start-1 @max-[17.5rem]:row-start-2 @min-[17.5rem]:text-right";

const GameCard = memo(function GameCard({ game }: { game: Game }) {
  const t = useCopy();
  return (
    <li className="flex min-w-0">
      <Link href={matchHref(game)} prefetch={false}
        className="game-card flex min-w-0 flex-1 flex-col rounded-card border-hairline bg-snow p-4 transition-colors hover:border-ink/50 active:bg-paper-warm md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-eyebrow">
          <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-accent" />{game.category}</span>
          <Clock game={game} />
        </div>
        <div className="@container my-5 grid flex-1">
          <div className={sides}>
            <span className={club}><TeamCrest team={game.home} className={crest} /><Name>{game.home.name}</Name></span>
            <span className={score}><Score game={game} /></span>
            <span className={club + " " + away}><TeamCrest team={game.away} className={crest + " @min-[17.5rem]:ml-auto"} /><Name>{game.away.name}</Name></span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-line-strong pt-3 text-sm text-ink/80">
          <span>{game.venue} · {t.stages[game.stage]}</span>
          <MatchArrow />
        </div>
      </Link>
    </li>
  );
});

export function LiveBoard() {
  const t = useCopy();
  const live = useFeed((s) => s.live);
  return (
    <section className="container-edge mx-auto py-9 md:py-12">
      <h2 className="text-eyebrow-section mb-6">{live.length ? t.now + " · " + live.length : t.finished}</h2>
      <ul className="grid auto-rows-fr gap-4 md:grid-cols-2 xl:grid-cols-3">
        {live.map((game) => <GameCard key={game.id} game={game} />)}
      </ul>
    </section>
  );
}
