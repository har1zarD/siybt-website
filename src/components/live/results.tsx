"use client";

import { useMemo, useState } from "react";
import { useLang } from "@/i18n/lang";
import { CATEGORIES } from "@/lib/facts";
import { GAMES, leadersFor, standings } from "@/lib/tournament/schedule";
import { useFeed } from "@/lib/tournament/store";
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
      <table className="w-full text-right font-mono text-xs tabular-nums md:text-sm [&_td]:pl-3 [&_th+th]:pl-3">
        <thead className="border-b border-line-strong text-[10px] uppercase text-ink/60 md:text-xs">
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
              <th scope="row" className="py-4 text-left font-sans text-sm font-medium md:text-base">
                <span className="flex items-center gap-2"><span className="w-3 shrink-0 font-mono text-xs text-ink/60">{i + 1}</span><TeamLink team={team} /></span>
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
  const lang = useLang();
  const [category, setCategory] = useState(CATEGORIES[0].code);
  const fixtures = GAMES.filter((game) => game.category === category);
  const groups = fixtures.filter((game) => game.stage === "group");
  const knockout = fixtures.filter((game) => game.stage !== "group");
  return (
    <div className="container-edge mx-auto py-12 md:py-16">
      <label className="mb-10 block max-w-md">
        <span className="text-eyebrow text-ink/55">{t.category}</span>
        <select value={category} onChange={(e) => setCategory(e.target.value)}
          className="mt-2 block w-full rounded-input border border-line-strong bg-snow px-4 py-3 text-sm focus:border-accent">
          {CATEGORIES.map((c) => <option key={c.code} value={c.code}>{c.code} · {c.name[lang]}</option>)}
        </select>
      </label>
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="space-y-12">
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
