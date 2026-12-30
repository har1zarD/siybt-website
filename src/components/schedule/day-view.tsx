import { useTranslations } from "next-intl";
import { ArrowUpRight, Trophy } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { COURTS, STREAMED } from "@/lib/facts";
import { scoreOf } from "@/lib/tournament/results";
import { CEREMONIES, GAMES } from "@/lib/tournament/schedule";
import type { Day, Game } from "@/lib/tournament/types";
import { cn } from "@/lib/utils";
import { CategorySelect } from "../category-select";
import { matchHref, useCopy } from "../live/copy";
import { Select } from "../select";
import { AllDays } from "./all-days";
import { CeremonyCell, CeremonyRow, EmptyState, FilterReset, GameRow, GamesByDay, SideLabel, StreamBadge, useCategoryLabel } from "./parts";
import { Name } from "@/components/name";

/** `crests` shows the crests on every screen; a narrow grid of courts has no room for them. */
export function GridGame({ game, crests }: { game: Game; crests?: boolean }) {
  const t = useTranslations("schedule");
  const label = useCategoryLabel();
  const score = scoreOf(game.id);
  const final = game.stage === "f";
  return (
    <Link href={matchHref(game)} prefetch={false}
      className="group flex h-full min-h-11 flex-col gap-1.5 px-1.5 py-2.5 text-[0.8125rem] leading-tight wrap-anywhere transition-colors hover:bg-accent/20 focus-visible:-outline-offset-3 focus-visible:outline-primary active:bg-accent/40 xl:px-2.5 print:gap-0.5 print:p-1 print:text-[8pt]">
      <span className="flex items-start justify-between gap-1 font-bold text-primary">
        {label(game.category)}
        {final ? <Trophy aria-hidden className="size-3.5 shrink-0" /> :
          <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-ink/65 transition-transform motion-safe:group-hover:translate-x-0.5 print:hidden" />}
      </span>
      {game.sides.map((side, i) => (
        <span key={i} className="flex items-center justify-between gap-1 font-semibold">
          <SideLabel side={side} className={cn("gap-1.5 print:[&_img]:hidden", !crests && "max-xl:[&_img]:hidden")} />
          {score && <b className="tabular-nums">{score[i]}</b>}
        </span>
      ))}
      <span className="mt-auto flex flex-wrap items-center justify-between gap-x-1 gap-y-0.5 pt-1 text-xs text-ink/75 print:pt-0 print:text-[7pt]">
        <span className={final ? "rounded-sm bg-accent px-1.5 py-0.5 font-bold text-ink" : undefined}>
          {game.stage === "group" ? game.groups[0] : t(`stages.${game.stage}`)}
        </span>
        <span className="whitespace-nowrap tabular-nums">{t("number", { n: game.id })}</span>
      </span>
    </Link>
  );
}

export function CourtGrid({ games, courts }: { games: Game[]; courts: string[] }) {
  const t = useTranslations("schedule");
  const ceremonies = CEREMONIES.filter((item) => item.day === games[0]?.day);
  const times = [...new Set([...games, ...ceremonies].map((item) => item.time))].sort();
  return (
    <div role="region" aria-label={t("byCourt")} className="schedule-courts hidden lg:block print:block">
      <table className="w-full table-fixed border-separate border-spacing-0 text-left">
        <caption className="sr-only">{t("byCourt")}</caption>
        <thead>
          <tr className="text-sm leading-tight text-snow print:text-[9pt]">
            <th scope="col" className="sticky print:static top-[var(--schedule-top)] z-10 w-18 rounded-tl-sm bg-primary px-2 py-3 font-semibold print:w-14 print:py-1.5">{t("start")}</th>
            {courts.map((name) => (
              <th key={name} scope="col" className="sticky print:static top-[var(--schedule-top)] z-10 border-l border-snow/25 bg-primary px-2 py-3 font-semibold wrap-anywhere last:rounded-tr-sm print:p-1">
                <span className="flex flex-wrap items-center gap-1.5"><Name>{name}</Name><StreamBadge court={name} /></span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {times.map((time) => (
            <tr key={time} className="break-inside-avoid">
              <th scope="row" className="border-t border-line-strong bg-paper px-2 py-2.5 align-top font-display text-xl font-normal text-primary tabular-nums print:py-1 print:text-base">{time}</th>
              {courts.map((name) => {
                const game = games.find((item) => item.time === time && item.court === name);
                const ceremony = ceremonies.find((item) => item.time === time && item.court === name);
                return (
                  <td key={name} className={cn("h-px border-t border-l border-line-strong p-0 align-top", !game && !ceremony && "bg-paper/70", (ceremony || game?.stage === "f") && "bg-accent/20")}>
                    {game && <GridGame game={game} />}
                    {ceremony && <CeremonyCell ceremony={ceremony} />}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The whole day as a grid of courts, filtered games as a list. Phones always get the list. */
function DayGames({ games, courts, category, court }: {
  games: Game[]; courts: string[]; category: string; court: string;
}) {
  const categoryLabel = useCategoryLabel();
  const filtered = category !== "all" || court !== "all";
  return (
    <section className="mt-6 rounded-card border border-line-strong bg-snow print:mt-3">
      {filtered ? (
        <div className="schedule-heading">
          <h3>{category !== "all" && categoryLabel(category)}{category !== "all" && court !== "all" && " · "}{court !== "all" && <Name>{court}</Name>}</h3>
          <StreamBadge court={court} />
        </div>
      ) : <CourtGrid games={games} courts={courts} />}
      <ul className={cn("divide-y divide-line-strong", !filtered && "lg:hidden print:hidden")}>
        {games.map((game) => <GameRow key={game.id} game={game} category={category === "all"} court={court === "all"} />)}
        {category === "all" && CEREMONIES.filter((item) => item.day === games[0].day && (court === "all" || item.court === court))
          .map((item) => <CeremonyRow key={item.name} ceremony={item} />)}
      </ul>
    </section>
  );
}

export function DayView({ day, category, court, onChoose, onReset }: {
  day: Day | "all"; category: string; court: string; onChoose: (key: "category" | "court") => (value: string) => void; onReset: () => void;
}) {
  const t = useTranslations("schedule");
  const labels = useCopy();
  const all = GAMES.filter((game) => day === "all" || game.day === day);
  const inCategory = (game: Game) => category === "all" || game.category === category;
  const onCourt = (game: Game) => court === "all" || game.court === court;
  const games = all.filter((game) => inCategory(game) && onCourt(game));
  const courtsIn = (list: Game[]) => COURTS.filter((name) => list.some((game) => game.court === name));
  const filtered = category !== "all" || court !== "all";
  const filterLabel = "mb-1.5 block text-sm font-semibold text-primary";
  return (
    <>
      <style media="print">{"@page { size: A4 landscape; margin: 8mm; }"}</style>
      <div className="container-edge mx-auto print:px-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 className="text-[clamp(2rem,3.8vw,4rem)]">{day === "all" ? t("allDays") : t(`days.${day}.title`)}</h2>
          {all.length > 0 && <p className="text-ink/80 md:text-lg">{day === "all" ? `${t("gameCount", { n: all.length })} · ${courtsIn(all).length} ${t("counters.courts")}`
            : t("dayLead", { n: all.length, courts: courtsIn(all).length, time: all[0].time })}</p>}
        </div>

        <div className="relative mt-5 flex flex-wrap items-end has-[dialog[open]]:z-40 gap-3 border-t border-line-strong pt-4 print:hidden">
          <CategorySelect label={t("filterCategory")} labelClassName={filterLabel} all={t("allCategories")}
            codes={new Set(all.filter(onCourt).map((game) => game.category))}
            value={category} onChange={onChoose("category")} className="min-w-0 flex-1 basis-36 sm:max-w-64" />
          <Select label={t("filterCourt")} labelClassName={filterLabel} closeLabel={labels.close}
            value={court} onChange={onChoose("court")} className="min-w-0 flex-1 basis-36 sm:max-w-64"
            options={[{ value: "all", label: t("allCourts") }, ...courtsIn(all.filter(inCategory)).map((name) => ({ value: name, label: STREAMED.includes(name) ? `${name} · ${t("live")}` : name }))]} />
          {filtered && <FilterReset count={t("gameCount", { n: games.length })} onReset={onReset} />}
        </div>

        {games.length === 0 ? <EmptyState>{t("noGames")}</EmptyState> : day !== "all" ? (
          <DayGames games={games} courts={courtsIn(games)} category={category} court={court} />
        ) : filtered && <div className="mt-6"><GamesByDay games={games} category={category === "all"} /></div>}
      </div>
      {day === "all" && !filtered && games.length > 0 && <AllDays />}
    </>
  );
}
