"use client";

import { useTranslations } from "next-intl";
import { GAMES } from "@/lib/tournament/schedule";
import { useNow } from "@/lib/tournament/now";
import { GameRow } from "../schedule/parts";
import { useCopy } from "./copy";

/** The games of the current slot and the one after it, by the schedule. */
export function LiveBoard() {
  const t = useCopy();
  const schedule = useTranslations("schedule");
  const now = useNow();
  const current = GAMES.filter((game) => game.start <= now && now < game.end);
  const upcoming = GAMES.filter((game) => game.start > now);
  const next = upcoming.filter((game) => game.start === upcoming[0].start);
  return (
    <div className="container-edge mx-auto space-y-12 py-9 md:py-12">
      {current.length > 0 && (
        <section>
          <h2 className="text-eyebrow-section mb-4">{t.now} · {current.length}</h2>
          <ul className="divide-y divide-line border-y border-line-strong">
            {current.map((game) => <GameRow key={game.id} game={game} category />)}
          </ul>
        </section>
      )}
      {next.length > 0 && (
        <section>
          <h2 className="text-eyebrow-section mb-4">{t.next} · {schedule(`days.${next[0].day}.title`)}, {next[0].time}</h2>
          <ul className="divide-y divide-line border-y border-line-strong">
            {next.map((game) => <GameRow key={game.id} game={game} category />)}
          </ul>
        </section>
      )}
      {current.length + next.length === 0 && <h2 className="text-eyebrow-section">{t.finished}</h2>}
    </div>
  );
}
