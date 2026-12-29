"use client";

import { useTranslations } from "next-intl";
import { findTeam, gamesFor, isTeam } from "@/lib/tournament/schedule";
import { CrossTable, GamesByDay, useCategoryLabel } from "../schedule/parts";
import { useCopy } from "./copy";
import { TeamCrest } from "./crest";
import { LiveHeading } from "./heading";

export function TeamPageContent({ id }: { id: string }) {
  const t = useCopy();
  const schedule = useTranslations("schedule");
  const label = useCategoryLabel();
  const team = findTeam(id)!;
  const games = gamesFor(team);
  return (
    <>
      <LiveHeading page="team" title={team.club.name}>
        <TeamCrest club={team.club} size={96} className="mb-5 block h-28 w-24" />
        <p className="text-eyebrow text-accent">{label(team.category)} · {schedule("group", { group: team.group })}</p>
      </LiveHeading>
      <div className="container-edge mx-auto py-12 md:py-16">
        <h2 className="text-big">{t.fixtures}</h2>
        {games.some((game) => !game.sides.some(isTeam)) && <p className="mt-3 text-sm text-ink/80">{schedule("placementNote")}</p>}
        <GamesByDay games={games} />
        <div className="mt-14 max-w-4xl"><CrossTable group={team.group} /></div>
      </div>
    </>
  );
}
