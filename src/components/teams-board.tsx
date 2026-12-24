"use client";

import { useState } from "react";
import { useWords } from "@/lib/words";
import { useLang } from "@/i18n/lang";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ANNOUNCED_CLUBS, findClubs } from "@/lib/data";
import { COUNTRIES } from "@/lib/facts";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight, Search } from "lucide-react";
import { NumberTicker } from "./number-ticker";
import { Name } from "@/components/name";

export function TeamsBoard() {
  const t = useTranslations("teams");
  const [query, setQuery] = useState("");
  const common = useTranslations("common");
  const lang = useLang();
  const w = useWords();
  const [sort, setSort] = useState("announced");
  const [country, setCountry] = useState<string>("all");

  const selected = COUNTRIES.find((c) => c.code === country);
  const rows = findClubs(query, country, sort, lang);

  return (
    <section className="container-edge mx-auto py-16 md:py-24">
      {/* counter */}
      <div className="grid gap-6 border-b border-[var(--color-line-strong)] pb-10 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <div className="mt-3 flex items-baseline gap-3">
            <span className="font-mono text-7xl tabular-nums leading-none">
              <NumberTicker value={rows.length} />
            </span>
            <span className="font-mono text-3xl text-[var(--color-ink)]/55 tabular-nums">{t("of")} {ANNOUNCED_CLUBS.length}</span>
          </div>
        </div>
        <div className="md:col-span-5">
          <div className="h-2 w-full overflow-hidden rounded-[2px] bg-[var(--color-line-strong)]">
            <div
              className="h-full origin-left bg-[var(--color-accent)] motion-safe:transition-transform"
              style={{ transform: `scaleX(${rows.length / ANNOUNCED_CLUBS.length})` }}
            />
          </div>
          <Link href="/schedule" className="mt-6 inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-ink)] px-5 py-3 text-[11px] uppercase tracking-[0.18em] hover:bg-[var(--color-ink)] hover:text-[var(--color-snow)] transition-colors">
            {common("viewSchedule")} <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* filters */}
      <div className="mt-10 grid gap-3 md:grid-cols-12">
        <label className="md:col-span-5 relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink)]/40" />
          <input
            type="search"
            aria-label={t("search")}
            placeholder={t("search")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] bg-[var(--color-snow)] py-3 pl-9 pr-4 text-sm focus:border-[var(--color-accent)] outline-none"
          />
        </label>
        <select aria-label={w.sortBy} value={sort} onChange={(e) => setSort(e.target.value)} className="md:col-span-3 rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] bg-[var(--color-snow)] px-3 py-3 text-sm">
          <option value="announced">{w.byCountry}</option>
          <option value="asc">{w.club} A–Z</option>
          <option value="desc">{w.club} Z–A</option>
        </select>
        <select aria-label={t("filterCountry")} value={country} onChange={(e) => setCountry(e.target.value)} className="md:col-span-4 rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] bg-[var(--color-snow)] px-3 py-3 text-sm">
          <option value="all">{t("filterCountry")}</option>
          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c[lang]}</option>)}
        </select>
      </div>

      {selected && (
        <p className="mt-10 max-w-3xl text-xl leading-relaxed text-[var(--color-ink)]/80">{selected.intro[lang]}</p>
      )}

      {/* grid */}
      <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {rows.length === 0 ? (
          <div className="col-span-full py-16 text-center text-[var(--color-ink)]/55">{t("empty")}</div>
        ) : (
          rows.map((tm) => (
            <article
              key={tm.name}
              className="group rounded-[var(--radius-md)] border border-[var(--color-line-strong)] bg-[var(--color-snow)] p-4 motion-safe:transition-transform motion-safe:hover:-translate-y-1.5 md:p-6"
            >
              <div className="relative h-20 md:h-28">
                <Image src={tm.crest} alt="" fill sizes="180px" className="object-contain object-left" />
              </div>
              <h3 className="mt-5 font-display text-xl leading-tight tracking-tight md:mt-6 md:text-3xl"><Name>{tm.name}</Name></h3>
              <div className="mt-2 text-sm text-[var(--color-ink)]/65">{tm.country[lang]}</div>
              <span className="mt-6 block h-px w-12 origin-left scale-x-0 bg-[var(--color-accent)] motion-safe:transition-transform duration-500 group-hover:scale-x-100" />
            </article>
          ))
        )}
      </div>
    </section>
  );
}
