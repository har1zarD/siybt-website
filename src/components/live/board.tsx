"use client";

import { memo } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useFeed } from "@/lib/tournament/store";
import type { Game } from "@/lib/tournament/types";
import { matchHref, useCopy } from "./copy";
import { TeamCrest } from "./crest";
import { Clock, Score } from "./score";
import { Name } from "@/components/name";

/* The card sizes its names and score from its own width, so the longest club name always fits
   on whole words. Under 17.5rem the clubs go one per line with the score beside both. */
const sides = "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-balance font-display text-lg uppercase leading-tight @min-[17.5rem]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] @min-[17.5rem]:gap-2 @min-[17.5rem]:text-[clamp(16px,5.8cqi,24px)]";
const club = "@max-[17.5rem]:flex @max-[17.5rem]:items-center @max-[17.5rem]:gap-3";
const crest = "block h-9 w-8 @min-[17.5rem]:mb-2 @min-[17.5rem]:h-14 @min-[17.5rem]:w-12";
const score = "text-[clamp(24px,8vw,30px)] @max-[17.5rem]:col-start-2 @max-[17.5rem]:row-span-2 @max-[17.5rem]:row-start-1 @min-[17.5rem]:text-[clamp(24px,9cqi,36px)]";
const away = "@max-[17.5rem]:col-start-1 @max-[17.5rem]:row-start-2 @min-[17.5rem]:text-right";

const GameCard = memo(function GameCard({ game }: { game: Game }) {
  const t = useCopy();
  return (
    <li>
      <Link href={matchHref(game)} prefetch={false}
        className="group block rounded-card border-hairline bg-snow p-5 hover:bg-paper-warm md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-eyebrow">
          <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-accent" />{game.category}</span>
          <Clock game={game} />
        </div>
        <div className="@container my-5"><div className={sides}>
          <span className={club}><TeamCrest team={game.home} className={crest} /><Name>{game.home.name}</Name></span>
          <span className={score}><Score game={game} /></span>
          <span className={club + " " + away}><TeamCrest team={game.away} className={crest + " @min-[17.5rem]:ml-auto"} /><Name>{game.away.name}</Name></span>
        </div></div>
        <div className="flex items-center justify-between gap-2 border-t border-line-strong pt-4 text-sm text-ink/70">
          <span>{game.venue} · {t.stages[game.stage]}</span>
          <ArrowUpRight className="size-5 motion-safe:transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
        </div>
      </Link>
    </li>
  );
});

export function LiveBoard() {
  const t = useCopy();
  const live = useFeed((s) => s.live);
  return (
    <section className="container-edge mx-auto py-12 md:py-16">
      <h2 className="text-eyebrow-section mb-6">{live.length ? t.now + " · " + live.length : t.finished}</h2>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {live.map((game) => <GameCard key={game.id} game={game} />)}
      </ul>
    </section>
  );
}
