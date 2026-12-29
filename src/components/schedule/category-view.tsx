import { useTranslations } from "next-intl";
import { DRAWS, GAMES, skippedPairs, teamsIn } from "@/lib/tournament/schedule";
import { useCopy } from "../live/copy";
import { Name } from "../name";
import { CrossTable, GamesByDay, ScheduleNote, useCategoryLabel, useYears } from "./parts";

export function CategoryView({ code }: { code: string }) {
  const t = useTranslations("schedule");
  const nav = useTranslations("nav");
  const labels = useCopy();
  const label = useCategoryLabel();
  const years = useYears();
  const { groups, format } = DRAWS[code];
  const games = GAMES.filter((game) => game.category === code);
  const skipped = groups.flatMap(skippedPairs).map((pair) => pair.map((team) => team.club.name).join(" – ")).join(", ");
  const counts = [[nav("teams"), groups.flatMap(teamsIn).length], [labels.fixtures, games.length]] as const;
  const single = groups.length === 1;

  return (
    <>
      <div className="mb-6 grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-3 lg:grid-cols-[auto_1fr_auto] lg:gap-x-8 print:mb-3">
        <h2 className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[clamp(2.25rem,3.8vw,4rem)] leading-tight">
          {label(code)}
          <span className="border-l-3 border-accent pl-3 font-mono text-base font-semibold text-primary md:text-xl">{years(code)}</span>
        </h2>
        <p className="max-w-3xl leading-relaxed text-ink/80 max-lg:col-span-full max-lg:row-start-2 print:text-sm">{t(`formats.${format}`)}</p>
        <dl className="flex gap-3 divide-x divide-line-strong sm:gap-6">
          {counts.map(([title, count]) => (
            <div key={title} className="flex flex-col items-center first:pr-3 sm:first:pr-6">
              <dt className="text-sm font-medium text-ink/75">{title}</dt>
              <dd className="font-display text-2xl text-primary md:text-3xl">{count}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={single ? "grid items-start gap-6 xl:grid-cols-[minmax(0,46fr)_minmax(0,54fr)] print:block" : "space-y-7 print:space-y-4"}>
        <div className={single ? "schedule-draw min-w-0 print:mb-4" : "grid items-start gap-5 lg:grid-cols-2 print:block print:space-y-3"}>
          {groups.map((group) => <CrossTable key={group} group={group} />)}
          {skipped && <ScheduleNote>{t("skipped", { pairs: "" })}<Name>{skipped}</Name></ScheduleNote>}
        </div>
        <div className="min-w-0">
          <GamesByDay games={games} />
        </div>
      </div>
    </>
  );
}
