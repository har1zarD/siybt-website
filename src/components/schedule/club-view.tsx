import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { normalize } from "@/lib/data";
import { CLUBS_PLAYING, GAMES, gamesFor, isTeam, teamsOf } from "@/lib/tournament/schedule";
import type { Club, Day } from "@/lib/tournament/types";
import { TeamCrest } from "../live/crest";
import { EmptyState, FilterReset, GamesByDay, ScheduleNote, useCategoryLabel } from "./parts";
import { Name } from "@/components/name";

export function ClubGrid({ query, category, onOpen, onReset }: {
  query: string; category: string; onOpen: (slug: string) => void; onReset: () => void;
}) {
  const t = useTranslations("schedule");
  const label = useCategoryLabel();
  const clubs = CLUBS_PLAYING.filter((club) =>
    normalize(club.name).includes(normalize(query)) && (category === "all" || teamsOf(club).some((team) => team.category === category))
  );
  const count = t("clubCount", { n: clubs.length });
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line-strong pb-4">
        <h2 className="text-[clamp(2rem,3.8vw,4rem)]">{t("allClubs")}</h2>
        {query || category !== "all" ? <FilterReset count={count} onReset={onReset} /> :
          <span className="font-semibold text-primary">{count}</span>}
      </div>
      {clubs.length === 0 ? <EmptyState>{t("noClubs")}</EmptyState> : (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 print:grid-cols-4">
          {clubs.map((club) => (
            <li key={club.slug} className="flex min-w-0 break-inside-avoid">
              <button type="button" onClick={() => onOpen(club.slug)}
                className="group flex w-full min-w-0 flex-col items-center rounded-card border border-line-strong bg-snow px-3 pt-5 text-center transition hover:border-primary hover:shadow-card focus-visible:border-primary active:bg-paper-warm motion-safe:active:scale-[0.98] print:pt-2">
                <TeamCrest club={club} size={96} className="size-16 md:size-20 print:size-12" />
                <span className="mt-4 mb-3 font-display text-lg leading-tight text-balance wrap-anywhere uppercase md:text-xl print:my-1 print:text-base"><Name>{club.name}</Name></span>
                <span className="mt-auto flex w-full items-center justify-between gap-2 border-t border-line-strong py-2.5 text-left text-sm leading-snug font-medium text-primary print:py-1">
                  <span className="flex flex-wrap gap-x-2 gap-y-1">
                    {teamsOf(club).map((team) => (
                      <span key={team.id} className={team.category === category ? "rounded-sm bg-accent px-1 text-ink" : undefined}>{label(team.category)}</span>
                    ))}
                  </span>
                  <span className="grid size-7 shrink-0 place-items-center rounded-sm bg-paper transition-colors group-hover:bg-primary group-hover:text-accent group-focus-visible:bg-primary group-focus-visible:text-accent group-active:bg-ink print:hidden">
                    <ArrowRight aria-hidden className="size-4" />
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function ClubView({ club, team, day, onReset }: {
  club: Club; team: string; day: Day | "all"; onReset: () => void;
}) {
  const t = useTranslations("schedule");
  const label = useCategoryLabel();
  const teams = teamsOf(club);
  const own = new Set(teams.filter((item) => team === "all" || item.id === team).flatMap(gamesFor));
  const games = GAMES.filter((game) => own.has(game) && (day === "all" || game.day === day));
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line-strong pb-5">
        <div className="flex min-w-0 items-center gap-4 md:gap-6">
          <TeamCrest club={club} size={112} className="size-18 rounded-card border border-line-strong bg-snow p-2 md:size-24" />
          <div className="min-w-0">
            <h2 className="text-[clamp(2rem,3.8vw,4rem)]"><Name>{club.name}</Name></h2>
            <p className="mt-1 leading-relaxed text-primary">{teams.map((item) => `${label(item.category)} (${item.group})`).join(" · ")}</p>
          </div>
        </div>
        {(team !== "all" || day !== "all") && <FilterReset count={t("gameCount", { n: games.length })} onReset={onReset} />}
      </div>
      {games.some((game) => !game.sides.some(isTeam)) && <ScheduleNote>{t("placementNote")}</ScheduleNote>}
      {games.length === 0 ? <EmptyState>{t("noGames")}</EmptyState> : <GamesByDay games={games} category />}
    </>
  );
}
