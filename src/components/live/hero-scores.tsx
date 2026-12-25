"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useFeed } from "@/lib/tournament/store";
import { matchHref, useCopy } from "./copy";
import { TeamCrest } from "./crest";
import { Clock, Score } from "./score";

export default function HeroScores() {
  const t = useCopy();
  const live = useFeed((s) => s.live);
  const [index, setIndex] = useState(0);
  const pages = Math.ceil(live.length / 2);
  const page = index < pages ? index : 0;
  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-accent">
        <Link href="/live" className="font-mono text-xs uppercase tracking-wider">{t.live} · {t.demo}</Link>
        {pages > 1 && (
          <div className="flex items-center gap-1 font-mono text-xs">
            <button aria-label="←" onClick={() => setIndex((page + pages - 1) % pages)} className="grid size-9 place-items-center rounded-input hover:bg-white/15"><ChevronLeft size={15} /></button>
            {page + 1}/{pages}
            <button aria-label="→" onClick={() => setIndex((page + 1) % pages)} className="grid size-9 place-items-center rounded-input hover:bg-white/15"><ChevronRight size={15} /></button>
          </div>
        )}
      </div>
      {live.slice(page * 2, page * 2 + 2).map((game) => (
        <Link key={game.id} href={matchHref(game)} prefetch={false} title={game.home.name + " × " + game.away.name}
          className="flex flex-wrap items-center justify-between gap-2 border-t border-white/20 py-2 font-display text-lg uppercase hover:text-accent">
          <span className="flex items-center gap-1.5"><TeamCrest team={game.home} />{game.home.code} <span className="text-accent"><Score game={game} /></span> {game.away.code}<TeamCrest team={game.away} /></span>
          <span className="text-xs"><Clock game={game} /></span>
        </Link>
      ))}
      {!live.length && <Link href="/results">{t.results}</Link>}
    </div>
  );
}
