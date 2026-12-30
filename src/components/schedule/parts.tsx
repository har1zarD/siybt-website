"use client";

import { Fragment, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { useLinkStatus } from "next/link";
import { ArrowUpRight, Info, LoaderCircle, PartyPopper, SearchX, Trophy, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { CATEGORIES, STREAMED } from "@/lib/facts";
import { scoreOf } from "@/lib/tournament/results";
import { type CEREMONIES, DAYS, DRAWS, isTeam, meeting, teamsIn } from "@/lib/tournament/schedule";
import type { Club, Game, Side, Team } from "@/lib/tournament/types";
import { cn } from "@/lib/utils";
import { dateLabel, matchHref, useCopy } from "../live/copy";
import { TeamCrest } from "../live/crest";
import { Name } from "@/components/name";

export function useCategoryLabel() {
  const t = useTranslations("schedule");
  return (code: string) => {
    const { label, gender } = CATEGORIES.find((c) => c.code === code)!;
    return gender === "F" ? `${label} ${t("girls")}` : label;
  };
}

/** The birth year and draws of a category, such as "2012-A i B". */
export function useYears() {
  const t = useTranslations("schedule");
  return (code: string) => DRAWS[code].years.replace("&", t("and"));
}

/** The name of a side, or the place it waits for. */
export function useSideText() {
  const t = useTranslations("schedule");
  return (side: Side) => {
    if (isTeam(side)) return side.club.name;
    if ("group" in side) return t("rank", side);
    return t(side.won ? "winner" : "loser", { n: side.semifinal });
  };
}

export function ClubLabel({ club, className }: { club: Club; className?: string }) {
  return <span className={cn("inline-flex min-w-0 items-center gap-2", className)}><TeamCrest club={club} /><Name>{club.name}</Name></span>;
}

export function SideLabel({ side, className }: { side: Side; className?: string }) {
  const text = useSideText();
  if (isTeam(side)) return <ClubLabel club={side.club} className={className} />;
  return <span className={cn("inline-block text-ink/75", className)}>{text(side)}</span>;
}

export function TeamLink({ team }: { team: Team }) {
  return (
    <Link href={{ pathname: "/live/team/[id]", params: { id: team.id } }} prefetch={false}
      className="inline-flex min-w-0 max-w-full items-center align-middle wrap-anywhere decoration-accent underline-offset-4 hover:underline"><ClubLabel club={team.club} /></Link>
  );
}

export function StreamBadge({ court }: { court: string }) {
  const t = useTranslations("schedule");
  if (!STREAMED.includes(court)) return null;
  return <span className="inline-block rounded-sm bg-accent px-1.5 py-1 text-xs leading-none font-bold text-ink [print-color-adjust:exact]">{t("live")}</span>;
}

export function MatchArrow() {
  const { pending } = useLinkStatus();
  return (
    <span aria-hidden className="match-arrow" data-pending={pending || undefined}>
      {pending ? <LoaderCircle className="size-4 motion-safe:animate-spin" /> : <ArrowUpRight className="size-5" />}
    </span>
  );
}

export function useStageLabel() {
  const t = useTranslations("schedule");
  return ({ stage, groups }: Game) => stage === "group" ? t("group", { group: groups[0] }) : t(`stages.${stage}`);
}

export function FilterReset({ count, onReset }: { count: string; onReset: () => void }) {
  const t = useTranslations("schedule");
  return (
    <div className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1 print:hidden">
      <span role="status" className="font-semibold text-primary tabular-nums">{count}</span>
      <button type="button" onClick={onReset}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-input px-2 text-sm font-semibold underline decoration-accent decoration-2 underline-offset-4 transition hover:bg-accent/25 active:scale-95">
        <X aria-hidden className="size-4" />{t("reset")}
      </button>
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="mt-6 grid justify-items-center gap-4 rounded-card border border-line-strong bg-snow px-5 py-14 text-center text-lg font-medium">
      <SearchX aria-hidden className="size-9 text-primary" />
      {children}
    </div>
  );
}

export function ScheduleNote({ children }: { children: ReactNode }) {
  return (
    <p className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed text-primary">
      <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

function Matchup({ game }: { game: Game }) {
  const score = scoreOf(game.id);
  return (
    <span className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 leading-snug font-semibold wrap-anywhere schedule-sides">
      <SideLabel side={game.sides[0]} className="flex-row-reverse justify-self-end text-right" />
      {score ? <b className="match-score bg-paper font-display text-lg font-normal whitespace-nowrap tabular-nums">{score.join(" – ")}</b>
        : <span className="text-ink/65">–</span>}
      <SideLabel side={game.sides[1]} />
    </span>
  );
}

/** With `court` off, the category takes the place of the court. */
export function GameRow({ game, category = false, court = true }: { game: Game; category?: boolean; court?: boolean }) {
  const t = useTranslations("schedule");
  const stage = useStageLabel();
  const label = useCategoryLabel();
  const final = game.stage === "f";
  return (
    <li className="schedule-game break-inside-avoid">
      <Link href={matchHref(game)} prefetch={false}
        className={cn("match-link grid items-center", final && "bg-accent/20 [print-color-adjust:exact]")}>
        <span className="font-display text-2xl leading-tight text-primary tabular-nums print:text-lg schedule-time">{game.time}</span>
        <Matchup game={game} />
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium wrap-anywhere schedule-court">
          {court ? <><Name>{game.court}</Name><StreamBadge court={game.court} /></> : <b className="font-bold text-primary">{label(game.category)}</b>}
        </span>
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs leading-snug text-ink/75 schedule-stage">
          {category && court && <b className="font-bold text-primary">{label(game.category)}</b>}
          {final ? (
            <span className="inline-flex items-center gap-1 rounded-sm bg-accent px-2 py-1 font-bold text-ink">
              <Trophy aria-hidden className="size-3.5" />{stage(game)}
            </span>
          ) : stage(game)}
        </span>
        <span className="font-mono text-xs whitespace-nowrap text-ink/70 schedule-number">{t("number", { n: game.id })}</span>
        <MatchArrow />
      </Link>
    </li>
  );
}

type Ceremony = (typeof CEREMONIES)[number];
const hours = ({ time, end }: Ceremony) => end ? `${time} – ${end}` : time;

/** A ceremony in the grid of courts: built as a game is, and tinted as a final is. */
export function CeremonyCell({ ceremony }: { ceremony: Ceremony }) {
  const t = useTranslations("schedule");
  return (
    <div className="flex h-full flex-col gap-1.5 px-1.5 py-2.5 text-[0.8125rem] leading-tight wrap-anywhere xl:px-2.5 print:gap-0.5 print:p-1 print:text-[8pt]">
      <span className="flex items-start justify-between gap-1 font-bold text-primary">
        {t(`ceremonies.${ceremony.name}`)}
        <PartyPopper aria-hidden className="size-3.5 shrink-0" />
      </span>
      <span className="mt-auto flex pt-1 text-xs print:pt-0 print:text-[7pt]">
        <span className="rounded-sm bg-accent px-1.5 py-0.5 font-bold whitespace-nowrap text-ink tabular-nums">{hours(ceremony)}</span>
      </span>
    </div>
  );
}

/** A ceremony in a list of games, in the columns of a game. */
export function CeremonyRow({ ceremony }: { ceremony: Ceremony }) {
  const t = useTranslations("schedule");
  return (
    <li className="schedule-game break-inside-avoid">
      <div className="schedule-ceremony grid items-center bg-accent/20 [print-color-adjust:exact]">
        <span className="font-display text-2xl leading-tight text-primary tabular-nums print:text-lg schedule-time">{ceremony.time}</span>
        <b className="leading-snug font-semibold wrap-anywhere schedule-sides">{t(`ceremonies.${ceremony.name}`)}</b>
        <span className="min-w-0 text-sm font-medium wrap-anywhere schedule-court"><Name>{ceremony.court}</Name></span>
        <span className="flex text-xs leading-snug schedule-stage">
          <span className="inline-flex items-center gap-1 rounded-sm bg-accent px-2 py-1 font-bold whitespace-nowrap text-ink tabular-nums">
            <PartyPopper aria-hidden className="size-3.5" />{hours(ceremony)}
          </span>
        </span>
      </div>
    </li>
  );
}

export function GamesByDay({ games, category }: { games: readonly Game[]; category?: boolean }) {
  const t = useTranslations("schedule");
  return DAYS.map((day) => {
    const ofDay = games.filter((game) => game.day === day);
    if (!ofDay.length) return null;
    return (
      <section key={day} className="mt-6 rounded-card border border-line-strong bg-snow first:mt-0 print:mt-3">
        <div className="schedule-heading">
          <h3>{t(`days.${day}.title`)}</h3>
          <span className="text-sm font-medium text-snow/90">{t("gameCount", { n: ofDay.length })}</span>
        </div>
        <ul className="divide-y divide-line-strong">
          {ofDay.map((game) => <GameRow key={game.id} game={game} category={category} />)}
        </ul>
      </section>
    );
  });
}

export function Panel({ title, as: Heading = "h3", children }: { title: ReactNode; as?: "h2" | "h3"; children: ReactNode }) {
  return (
    <section className="min-w-0 break-inside-avoid rounded-card border border-line-strong bg-snow">
      <div className="schedule-heading"><Heading>{title}</Heading></div>
      {children}
    </section>
  );
}

/** Who plays whom and when: every team of the group against every other. */
export function CrossTable({ group }: { group: string }) {
  const t = useTranslations("schedule");
  const labels = useCopy();
  const teams = teamsIn(group);
  return (
    <Panel title={t("group", { group })}>
      <div tabIndex={0} role="region" aria-label={t("meetings", { group })} className="schedule-matrix relative overflow-x-auto rounded-b-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary print:overflow-visible">
        <table className="w-full border-collapse text-center text-sm">
          <caption className="sr-only">{t("meetings", { group })}</caption>
          <thead>
            <tr className="border-b border-line-strong">
              <th scope="col" className="sticky print:static left-0 z-10 bg-paper px-3 py-2 text-left font-semibold text-primary md:px-4">{t("team")}</th>
              {teams.map((team) => (
                <th key={team.id} scope="col" className="min-w-14 border-l border-line bg-paper/60 px-1 py-2">
                  <TeamCrest club={team.club} className="mx-auto size-8" /><span className="sr-only"><Name>{team.club.name}</Name></span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line-strong">
            {teams.map((team) => (
              <tr key={team.id}>
                <th scope="row" className="sticky print:static left-0 z-10 w-28 min-w-28 bg-snow px-2 py-1 text-left text-[0.8125rem] leading-tight font-semibold sm:w-[31%] sm:min-w-36 md:px-3 md:text-sm"><TeamLink team={team} /></th>
                {teams.map((other) => <Fragment key={other.id}>{cell(team, other)}</Fragment>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );

  function cell(team: Team, other: Team) {
    if (team === other) return <td aria-hidden className="border-l border-line bg-paper-warm [print-color-adjust:exact]" />;
    const game = meeting(team, other);
    if (!game) return <td className="border-l border-line px-1 text-xs leading-tight text-ink/70">{t("noGame")}</td>;
    const score = scoreOf(game.id);
    return (
      <td className="border-l border-line p-0">
        <Link href={matchHref(game)} prefetch={false} title={`${dateLabel(labels, game.day)}, ${game.time}, ${game.court}`}
          className="flex min-h-14 print:min-h-9 flex-col items-center justify-center gap-0.5 px-1 leading-tight font-semibold tabular-nums transition-colors hover:bg-accent/25 focus-visible:-outline-offset-3 focus-visible:outline-primary active:bg-accent">
          <b className="font-mono text-xs font-medium text-ink/70">{labels.days[game.day]}</b>
          {score ? (game.sides[0] === team ? score : [score[1], score[0]]).join(":") : game.time}
        </Link>
      </td>
    );
  }
}
