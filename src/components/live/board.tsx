"use client";

import { memo } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useFeed } from "@/lib/tournament/store";
import type { Game } from "@/lib/tournament/types";
import { matchHref, useCopy } from "./copy";
import { TeamCrest } from "./crest";
import { Clock, Score } from "./score";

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
        <div className="my-5 grid grid-cols-[1fr_auto_1fr] items-center gap-2 whitespace-pre-line font-display text-xl uppercase leading-tight sm:text-2xl">
          <span><TeamCrest team={game.home} className="mb-2 block h-14 w-12" />{game.home.name.replace(" ", "\n")}</span>
          <span className="text-3xl sm:text-4xl"><Score game={game} /></span>
          <span className="text-right"><TeamCrest team={game.away} className="mb-2 ml-auto block h-14 w-12" />{game.away.name.replace(" ", "\n")}</span>
        </div>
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
