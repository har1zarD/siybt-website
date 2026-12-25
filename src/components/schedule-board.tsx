"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CATEGORIES, COURTS, EVENT } from "@/lib/facts";
import { GAMES } from "@/lib/tournament/schedule";
import type { Game } from "@/lib/tournament/types";
import { useFeed } from "@/lib/tournament/store";
import { matchHref, useCopy } from "./live/copy";
import { MatchArrow, Score, SideName, sides, sidesAway, sidesHome, sidesScore } from "./live/score";
import { CategorySelect } from "./category-select";
import { Select } from "./select";
import { cn } from "@/lib/utils";
import { Download } from "lucide-react";

const filterLabel = "mb-1.5 block text-sm text-[var(--color-ink)]/70";
const DAYS = ["thu", "fri", "sat", "sun"] as const;

function LiveBanner() {
  const t = useCopy();
  const liveMatch = useFeed((s) => s.live[0]);
  return (
    <div className="mb-10 flex flex-wrap items-center gap-x-8 gap-y-4 rounded-[var(--radius-md)] bg-[var(--color-ink)] px-5 py-4 text-[var(--color-snow)] md:px-7 md:py-5 print:hidden">
      <Link href="/live" className="leading-tight">
        <span className="flex items-center gap-2 font-medium">
          <span className="h-2 w-2 rounded-full bg-[var(--color-accent)] animate-pulse-dot" /> {t.live}
        </span>
        <span className="mt-1 block text-sm text-snow/85">
          {t.demo}{liveMatch && <>, {liveMatch.venue}, {liveMatch.category}</>}
        </span>
      </Link>
      <Link href="/results" className="ml-auto text-sm text-[var(--color-snow)]/75 underline decoration-[var(--color-snow)]/30 underline-offset-4 hover:decoration-[var(--color-accent)] md:order-last">{t.results}</Link>
      {liveMatch && (
        <div className="@container basis-full min-w-0 md:basis-0 md:grow"><Link href={matchHref(liveMatch)} className={sides + " gap-3 border-t border-white/15 pt-4 font-display text-lg leading-tight md:gap-5 md:border-0 md:pt-0 md:text-2xl"}>
          <span className={"text-right " + sidesHome}><SideName game={liveMatch} side={0} reverse /></span>
          <span className={"text-3xl text-[var(--color-accent)] md:text-4xl " + sidesScore}><Score game={liveMatch} /></span>
          <span className={sidesAway}><SideName game={liveMatch} side={1} /></span>
        </Link></div>
      )}
    </div>
  );
}

export function ScheduleBoard() {
  const t = useTranslations("schedule");
  const labels = useCopy();
  const [day, setDay] = useState<(typeof DAYS)[number]>("fri");
  const [cat, setCat] = useState<string>("all");
  const [venue, setVenue] = useState<string>("all");

  // Offer only choices that have games, so a filter never leads to an empty list.
  const { categories, courts, court, slots } = useMemo(() => {
    const ofDay = GAMES.filter((m) => m.day === day);
    const categories = CATEGORIES.filter((c) => ofDay.some((m) => m.category === c.code));
    const category = categories.some((c) => c.code === cat) ? cat : "all";
    const inCategory = ofDay.filter((m) => category === "all" || m.category === category);
    const courts = COURTS.filter((name) => inCategory.some((m) => m.venue === name));
    const court = courts.some((name) => name === venue) ? venue : "all";
    const slots = new Map<string, Game[]>();
    for (const game of inCategory) {
      if (court !== "all" && game.venue !== court) continue;
      const slot = slots.get(game.time);
      if (slot) slot.push(game);
      else slots.set(game.time, [game]);
    }
    return { categories, courts, court, slots: [...slots] };
  }, [day, cat, venue]);

  return (
    <section className="container-edge mx-auto py-10 md:py-14">
      <LiveBanner />

      {/* day tabs */}
      <div className="flex items-end justify-between gap-6 border-b border-[var(--color-line-strong)] pb-4">
        <div className="grid flex-1 grid-cols-4 gap-1 md:flex md:flex-none">
          {DAYS.map((d) => (
            <button
              key={d}
              onClick={() => setDay(d)}
              aria-pressed={day === d}
              className={cn(
                "rounded-[var(--radius-sm)] px-2 py-3 text-center transition-colors md:px-5",
                day === d
                  ? "bg-[var(--color-ink)] text-[var(--color-snow)]"
                  : "text-ink/80 hover:bg-snow hover:text-ink"
              )}
            >
              <div className="font-display text-xl leading-tight md:text-2xl">{labels.days[d]}</div>
              <div className="mt-1 text-sm tabular-nums">{EVENT.days[d]}.01.</div>
            </button>
          ))}
        </div>
        <button
          onClick={() => window.print()}
          className="hidden items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-ink)] px-4 py-2.5 text-sm transition-colors hover:bg-[var(--color-ink)] hover:text-[var(--color-snow)] md:inline-flex print:hidden"
        >
          <Download className="h-4 w-4" /> {t("download")}
        </button>
      </div>

      {/* filters */}
      {day !== "thu" && <div className="mt-5 grid grid-cols-2 gap-3 print:hidden">
        <CategorySelect
          label={t("filterCategory")}
          labelClassName={filterLabel}
          value={categories.some((c) => c.code === cat) ? cat : "all"}
          onChange={setCat}
          categories={categories}
          all={t("all")}
        />
        <Select
          label={t("filterVenue")}
          labelClassName={filterLabel}
          closeLabel={labels.close}
          value={court}
          onChange={setVenue}
          options={[{ value: "all", label: t("all") }, ...courts.map((v) => ({ value: v, label: v }))]}
        />
      </div>}

      {/* matches, grouped by tip-off time */}
      {day === "thu" ? (
        <p className="mt-8 border-y border-[var(--color-line-strong)] py-6 font-display text-2xl tracking-tight">{labels.arrivals}</p>
      ) : slots.length === 0 ? (
        <p className="mt-8 border-y border-[var(--color-line-strong)] py-12 text-center text-[var(--color-ink)]/60">{t("empty")}</p>
      ) : (
        <div className="mt-8 border-t border-[var(--color-line-strong)]">
          {slots.map(([time, games]) => (
            <section key={time} className="border-b border-[var(--color-line-strong)] py-3 md:grid md:grid-cols-[6rem_minmax(0,1fr)] md:py-4">
              <h3 className="px-3 pb-1 pt-2 text-2xl tabular-nums md:pt-3 md:text-3xl">{time}</h3>
              <ul className="divide-y divide-[var(--color-line)]">
                {games.map((game) => <ScheduleRow key={game.id} game={game} />)}
              </ul>
            </section>
          ))}
        </div>
      )}
    </section>
  );
}

function ScheduleRow({ game }: { game: Game }) {
  const t = useCopy();
  const status = useFeed((s) => s.games[game.id].status);
  return (
    <li className="break-inside-avoid">
      <Link href={matchHref(game)} prefetch={false}
        className={cn(
          "match-link grid grid-cols-2 items-center gap-x-3 gap-y-2 py-3 md:grid-cols-[3rem_minmax(0,1fr)_8rem] print:py-1",
          status === "live" && "bg-[var(--color-accent)]/12",
        )}>
        <span className="font-mono text-sm font-semibold text-ink/80">{game.category}</span>
        <span className="text-right text-sm text-ink/80 md:order-last">
          {status === "live" && <span className="mr-2 inline-flex items-center gap-1.5 font-medium text-[var(--color-ink)]"><span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]" />{t.live}</span>}
          {game.venue}
        </span>
        <span className="@container col-span-2 min-w-0 md:col-span-1"><span className={sides + " gap-x-3 gap-y-2 font-display text-lg leading-tight @min-lg:text-xl @min-3xl:text-2xl"}>
          <span className={"text-right " + sidesHome}><SideName game={game} side={0} reverse /></span>
          <span className={sidesScore + " match-score"}>
            {status === "upcoming" ? <span className="text-ink/65">–</span> : <Score game={game} />}
          </span>
          <span className={sidesAway}><SideName game={game} side={1} /></span>
        </span></span>
        <MatchArrow />
      </Link>
    </li>
  );
}
