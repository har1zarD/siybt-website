"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, CalendarDays, LayoutGrid, Printer, Search, Shield, X } from "lucide-react";
import { CATEGORIES, COURTS, EVENT } from "@/lib/facts";
import { CLUBS_PLAYING, DAYS, teamsOf } from "@/lib/tournament/schedule";
import type { Club, Day } from "@/lib/tournament/types";
import { useLang } from "@/i18n/lang";
import { useWords } from "@/lib/words";
import { CategorySelect } from "./category-select";
import { useCopy } from "./live/copy";
import { Select } from "./select";
import { TabStrip } from "./schedule/tab-strip";
import { CategoryView } from "./schedule/category-view";
import { ClubGrid, ClubView } from "./schedule/club-view";
import { DayView } from "./schedule/day-view";
import { useCategoryLabel } from "./schedule/parts";

type View = { kind: "category"; code: string } | { kind: "day"; day: Day | "all" } | { kind: "club"; club: Club | null };

// Each view has its own address, the same in every language: ?view=u12-a, ?view=dan-22, ?view=klubovi, ?view=klub-bosna; all days need none.
// What is chosen inside a view follows in the same address: &category=U14&court=Malak.
// The server reads the address, so a reload sends the same view and nothing changes after it.
const categoryName = (code: string) => code.toLowerCase();
const dayName = (day: Day | "all") => day === "all" ? "" : "dan-" + EVENT.days[day];
const DAY_TABS = ["all", ...DAYS] as const;
const clubsName = "klubovi";
const clubName = (slug: string) => "klub-" + slug;
const CODES = CATEGORIES.map(({ code }) => code);

const VIEWS = [
  { kind: "day", icon: CalendarDays, name: dayName("all") },
  { kind: "category", icon: LayoutGrid, name: categoryName(CATEGORIES[0].code) },
  { kind: "club", icon: Shield, name: clubsName },
] as const;

function parse(name: string): View {
  const day = DAY_TABS.find((item) => dayName(item) === name);
  if (day) return { kind: "day", day };
  const club = CLUBS_PLAYING.find(({ slug }) => clubName(slug) === name);
  if (club || name === clubsName) return { kind: "club", club: club ?? null };
  const category = CATEGORIES.find(({ code }) => categoryName(code) === name);
  // The page opens with every game of the tournament.
  return category ? { kind: "category", code: category.code } : { kind: "day", day: "all" };
}

const changed = "schedule:view";
function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  window.addEventListener(changed, listener);
  return () => {
    window.removeEventListener("hashchange", listener);
    window.removeEventListener(changed, listener);
  };
}

function BrowseTabs({ view, open }: { view: Exclude<View, { kind: "club" }>; open: (name: string) => void }) {
  const t = useTranslations("schedule");
  const words = useWords();
  const lang = useLang();
  const tab = "min-h-11 min-w-11 rounded-input px-3 text-primary transition hover:bg-paper-warm active:scale-95 aria-pressed:bg-primary aria-pressed:text-snow aria-pressed:shadow-[inset_0_-3px_var(--color-accent)] focus-visible:-outline-offset-4 focus-visible:outline-primary aria-pressed:focus-visible:outline-accent";
  return (
    <TabStrip active={view.kind === "day" ? view.day : view.code} label={t(`views.${view.kind}`)}>
      {view.kind === "day" ? DAY_TABS.map((day) => (
        <button key={day} type="button" aria-pressed={day === view.day} onClick={() => open(dayName(day))} className={`${tab} font-semibold`}>
          {day === "all" ? t("allDays") : t(`days.${day}.tab`)}
        </button>
      )) : (["M", "F"] as const).map((gender) => {
        const title = gender === "M" ? words.boys : words.girls;
        return (
          <div key={gender} role="group" aria-label={title} className="flex items-center gap-1 last:ml-3 last:border-l last:border-line-strong last:pl-4">
            <span aria-hidden className="text-eyebrow mr-1 text-ink/70">{title}</span>
            {CATEGORIES.filter((c) => c.gender === gender).map(({ code, label, name }) => (
              <button key={code} type="button" aria-label={name[lang]} aria-pressed={code === view.code} onClick={() => open(categoryName(code))}
                className={`${tab} font-display text-xl font-normal`}>{label}</button>
            ))}
          </div>
        );
      })}
    </TabStrip>
  );
}

function ClubSearch({ query, onQuery, category, onCategory }: {
  query: string; onQuery: (value: string) => void; category: string; onCategory: (value: string) => void;
}) {
  const t = useTranslations("schedule");
  const words = useWords();
  const search = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-2 py-1.5 sm:gap-3">
      <div className="relative min-w-0 flex-1 sm:max-w-md">
        <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink/70" />
        <input ref={search} type="search" aria-label={t("searchClub")} placeholder={t("searchClub")}
          value={query} onChange={(e) => onQuery(e.target.value)}
          className="h-12 w-full rounded-input border border-primary/55 bg-snow pl-9 pr-1 text-base not-placeholder-shown:pr-11 placeholder:text-sm placeholder:text-ink/70 hover:border-ink focus:border-ink [&::-webkit-search-cancel-button]:hidden" />
        {query && (
          <button type="button" aria-label={words.clearSearch} onClick={() => { onQuery(""); search.current?.focus(); }}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-input hover:bg-paper active:bg-accent">
            <X aria-hidden className="size-4" />
          </button>
        )}
      </div>
      <CategorySelect label={t("filterCategory")} labelClassName="sr-only" all={t("allCategories")}
        value={category} onChange={onCategory} className="w-[48%] max-w-60" />
    </div>
  );
}

export function ScheduleBoard() {
  const t = useTranslations("schedule");
  const labels = useCopy();
  const categoryLabel = useCategoryLabel();
  const search = useSearchParams();
  // Addresses from before 31 December 2026 named the view after a #. The server cannot see that part: null until the browser has read it.
  const hash = useSyncExternalStore<string | null>(subscribe, () => window.location.hash, () => null);
  const name = search.get("view") ?? hash?.slice(1) ?? "";
  const view = parse(name);
  const board = useRef<HTMLElement>(null);
  const [query, setQuery] = useState("");
  const teams = view.kind === "club" && view.club ? teamsOf(view.club) : [];
  // What is chosen inside the view. A value the view does not have counts as none.
  const chosen = <T extends string>(key: string, among: readonly T[]) => among.find((item) => item === search.get(key)) ?? "all";
  const category = chosen("category", CODES);
  const court = chosen("court", COURTS);
  const team = chosen("team", teams.map(({ id }) => id));
  const clubDay = chosen("day", DAYS);

  const go = (params: URLSearchParams) => {
    const address = params.toString();
    window.history.replaceState(null, "", window.location.pathname + (address && "?" + address));
    window.dispatchEvent(new Event(changed));
  };

  /** Another view. What was chosen inside the last one does not follow. */
  const open = (next: string) => {
    go(new URLSearchParams(next && { view: next }));
    if (board.current!.getBoundingClientRect().top < 64) board.current!.scrollIntoView();
  };

  const choose = (key: string) => (value: string) => {
    const params = new URLSearchParams(search.toString());
    if (name) params.set("view", name);
    if (value === "all") params.delete(key); else params.set(key, value);
    go(params);
  };
  const reset = () => go(new URLSearchParams(name && { view: name }));

  return (
    <section ref={board} data-ready={hash === null ? undefined : ""} className="schedule-board -scroll-mt-4 [--schedule-top:11rem]">
      <div className="sticky top-16 z-30 bg-snow shadow-card print:hidden">
        <div className="bg-ink text-snow">
          <div className="container-edge mx-auto flex h-14 items-center justify-between gap-2">
            <div role="group" aria-label={t("browse")} className="flex min-w-0 items-center gap-1 max-sm:flex-1">
              {VIEWS.map(({ kind, icon: Icon, name }) => (
                <button key={kind} type="button" aria-pressed={view.kind === kind} onClick={() => { if (view.kind !== kind) open(name); }}
                  className="inline-flex min-h-11 flex-auto items-center justify-center gap-2 rounded-input px-1.5 text-sm font-semibold transition hover:bg-snow/15 active:scale-95 aria-pressed:bg-accent aria-pressed:text-ink sm:px-5 sm:text-base">
                  <Icon aria-hidden className="size-4 max-[28rem]:hidden" />{t(`views.${kind}`)}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => window.print()} aria-label={t("download")} title={t("download")}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-input border border-snow/50 text-sm font-semibold transition hover:bg-snow hover:text-ink active:scale-95 active:bg-accent sm:px-4">
              <Printer aria-hidden className="size-4" /><span className="max-sm:hidden">{t("download")}</span>
            </button>
          </div>
        </div>
        <div className="container-edge mx-auto">
          {view.kind !== "club" ? <BrowseTabs view={view} open={open} />
            : !view.club ? <ClubSearch query={query} onQuery={setQuery} category={category} onCategory={choose("category")} />
            : (
              <div className="flex items-center gap-2 py-1.5 sm:gap-3">
                <button type="button" onClick={() => open(clubsName)} aria-label={t("allClubs")}
                  className="inline-flex min-h-12 min-w-11 shrink-0 items-center justify-center gap-2 rounded-input bg-primary text-sm font-semibold text-snow transition hover:bg-ink active:scale-95 sm:px-4">
                  <ArrowLeft aria-hidden className="size-4" /><span className="max-sm:hidden">{t("allClubs")}</span>
                </button>
                {teams.length > 1 && (
                  <Select label={t("filterCategory")} labelClassName="sr-only" closeLabel={labels.close}
                    value={team} onChange={choose("team")} className="min-w-0 flex-1 sm:max-w-56"
                    options={[{ value: "all", label: t("allCategories") }, ...teams.map((item) => ({ value: item.id, label: categoryLabel(item.category) }))]} />
                )}
                <Select<Day | "all"> label={t("filterDay")} labelClassName="sr-only" closeLabel={labels.close}
                  value={clubDay} onChange={choose("day")} className="min-w-0 flex-1 sm:max-w-56"
                  options={[{ value: "all", label: t("allDays") }, ...DAYS.map((day) => ({ value: day, label: t(`days.${day}.tab`) }))]} />
              </div>
            )}
        </div>
      </div>

      {/* The day views set their own edges: the table of all days runs across the whole window. */}
      <div className={`py-6 md:py-8 lg:pb-14 print:p-0 ${view.kind === "day" ? "" : "container-edge mx-auto"}`}>
        {view.kind === "category" ? <CategoryView code={view.code} />
          : view.kind === "day" ? <DayView day={view.day} category={category} court={court} onChoose={choose} onReset={reset} />
          : view.club ? <ClubView club={view.club} team={team} day={clubDay} onReset={reset} />
          : <ClubGrid query={query} category={category} onOpen={(slug) => open(clubName(slug))}
              onReset={() => { setQuery(""); reset(); }} />}
      </div>
    </section>
  );
}
