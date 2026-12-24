"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { feed } from "@/lib/tournament/store";
import { GAMES } from "@/lib/tournament/schedule";
import { createFinishTracker, type Finish } from "@/lib/tournament/finishes";
import { useCopy } from "./copy";
import { TeamCrest } from "./crest";
import { Name } from "@/components/name";

const finishes = createFinishTracker(() => localStorage);

export default function Spotlight({ active, replay, clearReplay }: {
  active: boolean; replay: number; clearReplay: () => void;
}) {
  const [queue, setQueue] = useState<Finish[]>([]);
  useEffect(() => {
    if (!active) return;
    let previous = feed.snapshot().live;
    return feed.subscribe(() => {
      const snapshot = feed.snapshot();
      if (previous === snapshot.live) return;
      const ended = finishes(previous, snapshot);
      previous = snapshot.live;
      if (ended.length) setQueue((items) => [...items, ...ended]);
    });
  }, [active]);

  if (replay) return <ReplayDialog key={replay} close={clearReplay} />;
  if (!active || !queue.length) return null;
  return <ScorerDialog key={queue[0].game.id} {...queue[0]} close={() => setQueue((items) => items.slice(1))} />;
}

function ReplayDialog({ close }: { close: () => void }) {
  // A new finish can enter the queue while this replay is still open.
  const [finish] = useState<Finish>(() => {
    const { games } = feed.snapshot();
    const game = GAMES.filter((g) => games[g.id].status === "final").sort((a, b) => b.end - a.end)[0];
    return { game, state: games[game.id] };
  });
  return <ScorerDialog {...finish} close={close} />;
}

function ScorerDialog({ game, state, close }: Finish & { close: () => void }) {
  const t = useCopy();
  const dialog = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog ref={dialog} aria-labelledby="scorer-title" data-lenis-prevent
      className="m-auto max-h-[90svh] w-[min(92vw,48rem)] rounded-card bg-transparent text-snow backdrop:bg-ink/80 print:hidden"
      onCancel={(e) => { e.preventDefault(); close(); }}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <motion.div initial={reduced ? false : { opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
        className="relative isolate overflow-hidden rounded-card bg-ink">
        <div aria-hidden className="absolute inset-0 -z-10 grid-court" />
        <div className="flex items-center justify-between gap-3 bg-accent py-3 pl-5 pr-2 text-ink sm:px-9">
          <span className="text-eyebrow">{game.category} · {t.stages[game.stage]} · {t.demo}</span>
          <button onClick={close} aria-label={t.close} className="p-2"><X /></button>
        </div>
        <div className="px-5 py-7 sm:p-10">
          <h2 id="scorer-title" className="text-eyebrow-section text-accent">{state.leaders.length > 1 ? t.tie : t.top}</h2>
          {state.leaders.map(({ team, player, points, rebounds, assists }) => (
            <div key={player.id} className="border-b border-white/20 py-6">
              <p className="font-display text-[clamp(29px,7vw,80px)] uppercase leading-[1.12]">
                <span className="text-accent">#{player.number}</span> <Name>{player.name}</Name>
              </p>
              <p className="mt-3 flex items-center gap-3 text-lg text-white/80"><TeamCrest team={team} className="h-11 w-10" /><Name>{team.name}</Name></p>
              <dl className="mt-5 grid grid-cols-3 divide-x divide-white/20 text-center">
                {[[t.points, points], [t.rebounds, rebounds], [t.assists, assists]].map(([name, value]) => (
                  <div key={name} className="flex flex-col-reverse">
                    <dt className="mt-2 font-mono text-[10px] uppercase tracking-wider sm:text-sm">{name}</dt>
                    <dd className="font-display text-5xl text-accent sm:text-7xl">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
          <p className="mt-5 text-center text-eyebrow text-white/65">{t.final}</p>
          <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center font-display text-lg uppercase sm:text-3xl">
            <span><TeamCrest team={game.home} className="mx-auto mb-2 block h-14 w-12" /><Name>{game.home.name}</Name></span>
            <span className="text-3xl text-accent sm:text-5xl">{state.score.join(" – ")}</span>
            <span><TeamCrest team={game.away} className="mx-auto mb-2 block h-14 w-12" /><Name>{game.away.name}</Name></span>
          </div>
        </div>
      </motion.div>
    </dialog>
  );
}
