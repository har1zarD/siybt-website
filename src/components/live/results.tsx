"use client";

import { useMemo, useState } from "react";
import { CATEGORIES } from "@/lib/facts";
import { GAMES, leadersFor, standings } from "@/lib/tournament/schedule";
import { useFeed } from "@/lib/tournament/store";
import { CategorySelect } from "@/components/category-select";
import { useCopy } from "./copy";
import { Fixture, TeamLink } from "./score";
import { PlayerTable } from "./stats";

function GroupTable({ category }: { category: string }) {
  const t = useCopy();
  // The demo starts on Sunday. The Friday and Saturday group games are final.
  const table = standings(category);
  return (
    <section>
      <h2 className="text-eyebrow-section mb-5">{t.table}</h2>
      <table className="w-full text-right font-mono text-xs tabular-nums md:text-sm [&_td]:pl-2 [&_th+th]:pl-2 sm:[&_td]:pl-3 sm:[&_th+th]:pl-3">
        <thead className="border-b border-line-strong text-xs uppercase text-ink/75">
          <tr>
            <th className="py-3 text-left">{t.team}</th>
            {([["played", "playedShort"], ["wins", "winsShort"], ["losses", "lossesShort"], ["diff", "diffShort"]] as const).map(([full, short]) => (
              <th key={full}><span aria-hidden className="sm:hidden">{t[short]}</span><span className="max-sm:sr-only">{t[full]}</span></th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {table.map(({ team, played, wins, losses, diff }, i) => (
            <tr key={team.id}>
              <th scope="row" className="py-4 text-left font-sans leading-snug text-sm font-medium md:text-base">
                <span className="flex items-center gap-2"><span className="w-3 shrink-0 font-mono text-xs text-ink/75">{i + 1}</span><TeamLink team={team} /></span>
              </th>
              <td>{played}</td><td>{wins}</td><td>{losses}</td><td>{diff > 0 ? "+" : ""}{diff}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Leaders({ category }: { category: string }) {
  const t = useCopy();
  const select = useMemo(() => leadersFor(category), [category]);
  const leaders = useFeed(select);
  return (
    <section>
      <h2 className="text-eyebrow-section mb-5">{t.leaders}</h2>
      <PlayerTable rows={leaders.slice(0, 10)} teams />
    </section>
  );
}

export function Results() {
  const t = useCopy();
  const [category, setCategory] = useState(CATEGORIES[0].code);
  const fixtures = GAMES.filter((game) => game.category === category);
  const groups = fixtures.filter((game) => game.stage === "group");
  const knockout = fixtures.filter((game) => game.stage !== "group");
  return (
    <div className="container-edge mx-auto py-12 md:py-16">
      <CategorySelect label={t.category} labelClassName="mb-2 block text-eyebrow text-ink/75"
        value={category} onChange={setCategory} className="mb-10 max-w-md" />
      <div className="grid min-w-0 gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="min-w-0 space-y-12">
          <GroupTable category={category} />
          <section>
            <h2 className="text-eyebrow-section mb-5">{t.knockout}</h2>
            <ul className="divide-y divide-line-strong border-y border-line-strong">
              {knockout.map((game) => <Fixture key={game.id} game={game} compact />)}
            </ul>
          </section>
        </div>
        <Leaders category={category} />
      </div>
      <h2 className="text-big mb-6 mt-16">{t.stages.group}</h2>
      <ul className="divide-y divide-line-strong border-y border-line-strong">
        {groups.map((game) => <Fixture key={game.id} game={game} />)}
      </ul>
    </div>
  );
}
