"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CATEGORIES } from "@/lib/facts";
import { DRAWS, GAMES, isTeam, standings } from "@/lib/tournament/schedule";
import { CategorySelect } from "@/components/category-select";
import { GamesByDay, Panel, TeamLink } from "../schedule/parts";
import { useCopy } from "./copy";

function GroupTable({ group }: { group: string }) {
  const t = useCopy();
  const schedule = useTranslations("schedule");
  return (
    <Panel title={schedule("group", { group })}>
      <table className="w-full text-right font-mono text-xs tabular-nums md:text-sm [&_td]:pl-2 [&_td:last-child]:pr-4 [&_th+th]:pl-2 [&_th:last-child]:pr-4 sm:[&_td]:pl-3 sm:[&_th+th]:pl-3">
        <caption className="sr-only">{t.table}</caption>
        <thead className="border-b border-line-strong text-xs uppercase text-ink/75">
          <tr>
            <th className="py-3 pl-4 text-left">{t.team}</th>
            {([["played", "playedShort"], ["wins", "winsShort"], ["losses", "lossesShort"], ["diff", "diffShort"]] as const).map(([full, short]) => (
              <th key={full}><span aria-hidden className="sm:hidden">{t[short]}</span><span className="max-sm:sr-only">{t[full]}</span></th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {standings(group).map(({ team, played, wins, losses, diff }) => (
            <tr key={team.id}>
              <th scope="row" className="py-3 pl-4 text-left font-sans text-sm leading-snug font-medium md:text-base"><TeamLink team={team} /></th>
              <td>{played}</td><td>{wins}</td><td>{losses}</td><td>{diff > 0 ? "+" : ""}{diff}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}

export function Results() {
  const t = useCopy();
  const [category, setCategory] = useState(CATEGORIES[0].code);
  const { groups } = DRAWS[category];
  const games = GAMES.filter((game) => game.category === category);
  const placement = games.filter((game) => !game.sides.every(isTeam));
  return (
    <div className="container-edge mx-auto py-12 md:py-16">
      <CategorySelect label={t.category} labelClassName="mb-2 block text-eyebrow text-ink/75"
        value={category} onChange={setCategory} className="mb-10 max-w-md" />
      <h2 className="text-eyebrow-section mb-5">{t.table}</h2>
      <div className="grid gap-4 xl:grid-cols-2">
        {groups.map((group) => <GroupTable key={group} group={group} />)}
      </div>
      {placement.length > 0 && (
        <section className="mt-14">
          <h2 className="text-big">{t.placement}</h2>
          <GamesByDay games={placement} />
        </section>
      )}
      <section className="mt-14">
        <h2 className="text-big">{t.fixtures}</h2>
        <GamesByDay games={games.filter((game) => game.sides.every(isTeam))} />
      </section>
    </div>
  );
}
