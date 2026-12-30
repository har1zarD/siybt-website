"use client";

import { useRef, useState } from "react";
import { useWords } from "@/lib/words";
import { useLang } from "@/i18n/lang";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ANNOUNCED_CLUBS, findClubs } from "@/lib/data";
import { COUNTRIES } from "@/lib/facts";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight, Search, X } from "lucide-react";
import { FLAGS } from "./flags";
import { useCopy } from "./live/copy";
import { Select } from "./select";
import { Name } from "@/components/name";
import { TEAMS } from "@/lib/tournament/schedule";
import { useCategoryLabel } from "./schedule/parts";

export function TeamsBoard() {
  const t = useTranslations("teams");
  const [query, setQuery] = useState("");
  const common = useTranslations("common");
  const lang = useLang();
  const w = useWords();
  const labels = useCopy();
  const categoryLabel = useCategoryLabel();
  const search = useRef<HTMLInputElement>(null);
  const [sort, setSort] = useState("announced");
  const [country, setCountry] = useState<string>("all");

  const selected = COUNTRIES.find((c) => c.code === country);
  const rows = findClubs(query, country, sort, lang);

  return (
    <section className="container-edge mx-auto py-10 md:py-14">
      {/* counter */}
      <div className="grid gap-6 border-b border-[var(--color-line-strong)] pb-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <div className="mt-3 flex items-baseline gap-3">
            <span className="font-mono text-6xl tabular-nums leading-none">
              {rows.length}
            </span>
            <span className="font-mono text-3xl text-ink/75 tabular-nums">{t("of")} {ANNOUNCED_CLUBS.length}</span>
          </div>
        </div>
        <div className="md:col-span-5">
          <div className="h-2 w-full overflow-hidden rounded-[2px] bg-[var(--color-line-strong)]">
            <div
              className="h-full origin-left bg-[var(--color-accent)] motion-safe:transition-transform"
              style={{ transform: `scaleX(${rows.length / ANNOUNCED_CLUBS.length})` }}
            />
          </div>
          <Link href="/schedule" className="phone-full mt-6 inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-ink)] px-5 py-3 text-sm font-medium uppercase tracking-wider hover:bg-[var(--color-ink)] hover:text-[var(--color-snow)] transition-colors">
            {common("viewSchedule")} <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* filters */}
      <div className="mt-10 grid gap-3 md:grid-cols-12">
        <div className="md:col-span-5 relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/65" />
          <input
            ref={search}
            type="search"
            aria-label={t("search")}
            placeholder={t("search")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] bg-[var(--color-snow)] h-12 pl-10 pr-12 text-base placeholder:text-ink/70 focus:border-ink [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button type="button" aria-label={w.clearSearch} onClick={() => { setQuery(""); search.current?.focus(); }}
              className="absolute inset-y-0 right-0 grid w-12 place-items-center text-[var(--color-ink)]/60 hover:text-[var(--color-ink)]">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Select
          label={w.sortBy} labelClassName="sr-only" closeLabel={labels.close} className="md:col-span-3"
          value={sort} onChange={setSort}
          options={[
            { value: "announced", label: w.byCountry },
            { value: "asc", label: `${w.club} A–Z` },
            { value: "desc", label: `${w.club} Z–A` },
          ]}
        />
        <Select
          label={t("filterCountry")} labelClassName="sr-only" closeLabel={labels.close} className="md:col-span-4"
          value={country} onChange={setCountry}
          options={[
            { value: "all", label: w.allCountries },
            ...COUNTRIES.map((c) => {
              const Flag = FLAGS[c.code];
              return { value: c.code, label: c[lang], icon: <Flag aria-hidden className="w-6 shrink-0 rounded-[2px]" /> };
            }),
          ]}
        />
      </div>

      {selected && (
        <p className="mx-auto mt-10 max-w-3xl text-balance text-center text-xl leading-relaxed text-[var(--color-ink)]/80">{selected.intro[lang]}</p>
      )}

      {/* A last row that is not full sits in the middle. */}
      <div className="mt-10 flex flex-wrap justify-center gap-3 [--cols:2] sm:[--cols:3] lg:[--cols:4] xl:[--cols:6] min-[125rem]:[--cols:9]">
        {rows.length === 0 ? (
          <div className="w-full py-16 text-center text-ink/75">{t("empty")}</div>
        ) : (
          rows.map((tm) => (
            <article
              key={tm.name}
              className="flex w-[calc((100%-(var(--cols)-1)*0.75rem)/var(--cols)-0.01px)] flex-col items-center rounded-[var(--radius-md)] border border-[var(--color-line-strong)] bg-[var(--color-snow)] px-3 py-5 text-center md:py-6"
            >
              <div className="relative h-20 w-full md:h-28">
                <Image src={tm.crest} alt="" width={112} height={112} className="absolute inset-0 size-full object-contain" />
              </div>
              <h3 className="mt-5 font-display text-balance text-xl leading-tight tracking-tight md:text-2xl"><Name>{tm.name}</Name></h3>
              {tm.country && <div className="mt-2 text-sm text-ink/75">{tm.country[lang]}</div>}
              <ul className="mt-auto flex flex-wrap justify-center gap-1.5 pt-4 text-sm font-medium text-primary">
                {TEAMS.filter((team) => team.club.crest === tm.crest).map((team) => (
                  <li key={team.id} className="rounded-sm bg-paper px-1.5 py-0.5">{categoryLabel(team.category)}</li>
                ))}
              </ul>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
