"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CATEGORIES, COURTS, EVENT } from "@/lib/facts";
import { GAMES } from "@/lib/tournament/schedule";
import type { Game } from "@/lib/tournament/types";
import { useFeed } from "@/lib/tournament/store";
import { matchHref, useCopy } from "./live/copy";
import { Score, SideName } from "./live/score";
import { cn } from "@/lib/utils";
import { Download } from "lucide-react";

const DAYS = ["thu", "fri", "sat", "sun"] as const;

function LiveBanner() {
  const t = useCopy();
  const liveMatch = useFeed((s) => s.live[0]);
  return (
    <div className="mb-8 flex flex-wrap items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-accent)] bg-[var(--color-accent)]/8 px-5 py-3 text-sm">
      <Link href="/live" className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em]">
        <span className="h-2 w-2 rounded-full bg-[var(--color-accent)]" /> {t.live} · {t.demo}
      </Link>
      {liveMatch && (
        <>
          <Link href={matchHref(liveMatch)} className="font-medium hover:underline">
            {liveMatch.home.name} <Score game={liveMatch} /> {liveMatch.away.name}
          </Link>
          <span className="text-[var(--color-ink)]/60">· {liveMatch.venue} · {liveMatch.category}</span>
        </>
      )}
      <Link href="/results" className="ml-auto text-eyebrow hover:underline">{t.results} ↗</Link>
    </div>
  );
}

export function ScheduleBoard() {
  const t = useTranslations("schedule");
  const locale = useLocale();
  const labels = useCopy();
  const [day, setDay] = useState<(typeof DAYS)[number]>("fri");
  const [cat, setCat] = useState<string>("all");
  const [venue, setVenue] = useState<string>("all");

  // Offer only choices that have games, so a filter never leads to an empty list.
  const { categories, courts, court, rows } = useMemo(() => {
    const ofDay = GAMES.filter((m) => m.day === day);
    const categories = CATEGORIES.filter((c) => ofDay.some((m) => m.category === c.code));
    const category = categories.some((c) => c.code === cat) ? cat : "all";
    const inCategory = ofDay.filter((m) => category === "all" || m.category === category);
    const courts = COURTS.filter((name) => inCategory.some((m) => m.venue === name));
    const court = courts.some((name) => name === venue) ? venue : "all";
    return { categories, courts, court, rows: inCategory.filter((m) => court === "all" || m.venue === court) };
  }, [day, cat, venue]);

  return (
    <section className="container-edge mx-auto py-16 md:py-24">
      <LiveBanner />

      {/* day tabs */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--color-line-strong)] pb-4">
        <div className="flex gap-1 overflow-x-auto">
          {DAYS.map((d) => (
            <button
              key={d}
              onClick={() => setDay(d)}
              aria-pressed={day === d}
              className={cn(
                "rounded-[var(--radius-sm)] px-3 sm:px-5 py-3 text-left transition-colors",
                day === d
                  ? "bg-[var(--color-ink)] text-[var(--color-snow)]"
                  : "text-[var(--color-ink)]/60 hover:text-[var(--color-ink)]"
              )}
            >
              <div className="font-display text-xl leading-none">{labels.days[d]}</div>
              <div className="mt-1 font-mono text-[10px] tracking-[0.2em] opacity-75">{EVENT.days[d]}.01</div>
            </button>
          ))}
        </div>
        <button
          onClick={() => window.print()}
          className="group print:hidden inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-ink)] px-4 py-2 text-[11px] uppercase tracking-[0.18em] hover:bg-[var(--color-ink)] hover:text-[var(--color-snow)] transition-colors"
        >
          <Download className="h-3.5 w-3.5" /> {t("download")}
        </button>
      </div>

      {/* filters */}
      {day !== "thu" && <div className="mt-6 grid gap-3 md:grid-cols-2">
        <FilterSelect
          label={t("filterCategory")}
          value={categories.some((c) => c.code === cat) ? cat : "all"}
          onChange={setCat}
          options={[{ v: "all", l: t("all") }, ...categories.map((c) => ({ v: c.code, l: `${c.code} - ${locale === "bs" ? c.label : c.en}` }))]}
        />
        <FilterSelect
          label={t("filterVenue")}
          value={court}
          onChange={setVenue}
          options={[{ v: "all", l: t("all") }, ...courts.map((v) => ({ v, l: v }))]}
        />
      </div>}

      {/* matches list */}
      <ul className="mt-10 divide-y divide-[var(--color-line-strong)] border-y border-[var(--color-line-strong)]">
        {day === "thu" ? (
          <li className="py-6 font-display text-2xl tracking-tight">{labels.arrivals}</li>
        ) : rows.length === 0 ? (
          <li className="py-12 text-center text-[var(--color-ink)]/60">{t("empty")}</li>
        ) : (
          rows.map((game) => <ScheduleRow key={game.id} game={game} />)
        )}
      </ul>
    </section>
  );
}

function ScheduleRow({ game }: { game: Game }) {
  const status = useFeed((s) => s.games[game.id].status);
  return (
    <li className={cn("break-inside-avoid hover:bg-[var(--color-paper-warm)]", status === "live" && "bg-[var(--color-accent)]/8")}>
      <Link href={matchHref(game)} prefetch={false}
        className="group grid grid-cols-12 items-center gap-3 px-2 py-5 print:py-2">
        <div className="col-span-3 font-mono text-xl tabular-nums md:col-span-2">{game.time}</div>
        <div className="col-span-3 font-mono text-[10px] tracking-[0.18em] uppercase text-[var(--color-ink)]/60 md:col-span-2">{game.category}</div>
        <div className="col-span-12 row-start-2 font-display text-xl tracking-tight md:col-span-5 md:row-auto md:text-2xl">
          <SideName game={game} side={0} />
          <span className="px-2 text-[var(--color-ink)]/60">
            {status === "upcoming" ? "×" : <Score game={game} />}
          </span>
          <SideName game={game} side={1} />
        </div>
        <div className="col-span-6 text-right text-sm text-[var(--color-ink)]/70 md:col-span-3">{game.venue}</div>
      </Link>
    </li>
  );
}

function FilterSelect({
  label, value, onChange, options,
}: { label: string; value: string; onChange: (v: string) => void; options: Array<{ v: string; l: string }> }) {
  return (
    <label className="block">
      <span className="text-eyebrow text-[var(--color-ink)]/55">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 block w-full rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] bg-[var(--color-snow)] px-4 py-3 text-sm focus:border-[var(--color-accent)] outline-none"
      >
        {options.map((o) => (
          <option key={o.v} value={o.v}>{o.l}</option>
        ))}
      </select>
    </label>
  );
}
