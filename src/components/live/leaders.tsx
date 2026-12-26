"use client";

import { useMemo, useState } from "react";
import { createLeaders, type LeaderLine } from "@/lib/tournament/leaders";
import { useFeed } from "@/lib/tournament/store";
import { CategorySelect } from "@/components/category-select";
import { useCopy } from "./copy";
import { TeamCrest } from "./crest";
import { Name } from "@/components/name";

const everyone = createLeaders("all");
const LISTS = [["points", "points"], ["assists", "assists"], ["rebounds", "rebounds"], ["mvp", "index"]] as const;
// Centre of each player on the half court, in percent.
const SPOTS = { PG: [50, 84], SG: [18, 62], SF: [82, 62], PF: [28, 24], C: [68, 24] } as Record<string, [number, number]>;

/** The four current leaders in one row, for the top of the live page. */
export function LeaderStrip() {
  const t = useCopy();
  const leaders = useFeed(everyone);
  return (
    <dl className="grid min-[410px]:grid-cols-2 gap-x-4 gap-y-4 border-t border-white/20 pt-5 sm:gap-x-6 lg:grid-cols-4">
      {LISTS.map(([list, value]) => {
        const row = leaders[list][0];
        return row && (
          <a key={list} href="#leaders" className="group flex items-center gap-2 sm:gap-3">
            <TeamCrest team={row.team} className="h-10 w-9 sm:h-12 sm:w-11" />
            <div className="min-w-0">
              <dt className="text-sm text-snow/85">{t.lists[list]}</dt>
              <dd className="flex items-baseline gap-2 wrap-anywhere font-display text-lg leading-tight md:text-xl">
                <span className="decoration-accent underline-offset-4 group-hover:underline">{row.player.name}</span>
                <span className="text-accent tabular-nums">{row[value]}</span>
              </dd>
            </div>
          </a>
        );
      })}
    </dl>
  );
}

function List({ title, rows, value }: { title: string; rows: LeaderLine[]; value: "index" | "points" | "assists" | "rebounds" }) {
  const t = useCopy();
  return (
    <section>
      <h3 className="font-display text-2xl">{title}</h3>
      <ol className="mt-2 divide-y divide-white/15 border-t border-white/15">
        {rows.map((row, i) => (
          <li key={row.player.id} className="flex items-center gap-3 py-1.5">
            <span className="w-4 shrink-0 text-sm tabular-nums text-snow/80">{i + 1}</span>
            <TeamCrest team={row.team} className="h-8 w-7" />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="flex items-center gap-2">
                <span className="font-medium">{row.player.name}</span>
                {row.live && <span role="img" aria-label={t.playing} title={t.playing} className="size-1.5 shrink-0 rounded-full bg-accent" />}
              </span>
              <span className="block text-xs text-snow/80"><Name>{row.team.name}</Name>, {row.team.category}</span>
            </span>
            <span className={"font-display text-2xl tabular-nums " + (i ? "" : "text-accent")}>{row[value]}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function BestFive({ rows }: { rows: LeaderLine[] }) {
  const t = useCopy();
  return (
    <section className="@container flex flex-col">
      <h3 className="font-display text-2xl">{t.five}</h3>
      <div className="relative mt-3 w-full overflow-hidden rounded-card @min-[26rem]:aspect-[15/14] @min-[26rem]:min-h-[29rem] @min-[26rem]:bg-[#b97a3c]">
        <svg aria-hidden viewBox="0 0 15 14" className="absolute inset-0 hidden size-full @min-[26rem]:block" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth=".06">
          <rect x="5.05" width="4.9" height="5.8" fill="#004aad" fillOpacity=".55" />
          <circle cx="7.5" cy="5.8" r="1.8" />
          <path d="M.9 0V2.99A6.75 6.75 0 0 0 14.1 2.99V0M6.6 1.2H8.4M5.7 14a1.8 1.8 0 0 1 3.6 0" />
          <circle cx="7.5" cy="1.575" r=".225" />
        </svg>
        <ul className="@max-[26rem]:divide-y @max-[26rem]:divide-white/20 @max-[26rem]:border-y @max-[26rem]:border-white/20">
          {rows.map((row) => {
            const [left, top] = SPOTS[row.player.position];
            return (
              <li key={row.player.position} style={{ left: left + "%", top: top + "%" }}
                className="flex items-center gap-3 py-2 @min-[26rem]:absolute @min-[26rem]:w-[32%] @min-[26rem]:-translate-x-1/2 @min-[26rem]:-translate-y-1/2 @min-[26rem]:flex-col @min-[26rem]:gap-0 @min-[26rem]:py-0 @min-[26rem]:text-center">
                <TeamCrest team={row.team} className="h-[clamp(40px,10cqi,64px)] w-[clamp(36px,9cqi,60px)] drop-shadow-md" />
                <span className="mt-1 max-w-full rounded-input bg-ink px-2 py-1 leading-snug wrap-anywhere">
                  <span className="block text-sm font-medium">{row.player.name}</span>
                  <span className="block text-xs text-snow/75">{t.positions[row.player.position as keyof typeof t.positions]} <span className="font-medium text-accent tabular-nums">{row.index}</span></span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function LeadersBoard() {
  const t = useCopy();
  const [category, setCategory] = useState("all");
  const select = useMemo(() => (category === "all" ? everyone : createLeaders(category)), [category]);
  const leaders = useFeed(select);
  return (
    <section id="leaders" className="scroll-mt-16 bg-ink py-10 text-snow md:py-12">
      <div className="container-edge mx-auto">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-4xl uppercase leading-tight md:text-5xl">{t.leadersTitle}</h2>
            <p className="mt-1 text-sm text-snow/85">{t.demo}. {t.indexNote}</p>
          </div>
          <CategorySelect tone="dark" label={t.category} labelClassName="sr-only" all={t.allCategories}
            value={category} onChange={setCategory} className="w-full sm:w-80" />
        </div>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5"><BestFive rows={leaders.five} /></div>
          <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:col-span-7">
            {LISTS.map(([list, value]) => <List key={list} title={t.lists[list]} rows={leaders[list]} value={value} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
