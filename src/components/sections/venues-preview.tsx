import { useTranslations } from "next-intl";
import { useWords } from "@/lib/words";
import { VENUES, VENUE_SUMMARY } from "@/lib/facts";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight } from "lucide-react";
import { Name } from "@/components/name";

export function VenuesPreview() {
  const w = useWords();
  const t = useTranslations("venuesSection");
  const v = useTranslations("venuesPage");
  const c = useTranslations("common");

  return (
    <section className="relative bg-[var(--color-paper-warm)] py-12 md:py-20">
      <div className="container-edge mx-auto">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="text-eyebrow-soft text-ochre">{t("eyebrow", VENUE_SUMMARY)}</div>
            <h2 className="mt-2 text-giant text-[var(--color-ink)]">{t("title")}</h2>
            <p className="mt-6 max-w-md text-ink/80 text-lg">{t("subtitle", VENUE_SUMMARY)}</p>
            <div className="mt-10">
              <Link
                href="/venues"
                className="group inline-flex items-center gap-3 rounded-[var(--radius-sm)] border border-[var(--color-ink)] px-6 py-3 text-sm font-medium uppercase tracking-wider text-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--color-snow)] transition-colors"
              >
                {c("viewAll")}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </Link>
            </div>
          </div>

          <div className="md:col-span-6">
            <ul className="divide-y divide-[var(--color-line-strong)] border-y border-[var(--color-line-strong)]">
              {VENUES.map((venue, i) => (
                <li key={venue.name} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 py-4">
                  <div className="font-mono text-xs text-ink/75">0{i + 1}</div>
                  <div className="min-w-0">
                    <div className="font-display text-xl leading-tight sm:text-2xl"><Name>{venue.name}</Name></div>
                    <div className="mt-1 text-sm text-ink/75">
                      <Name>{venue.address}</Name>
                    </div>
                  </div>
                  <div className="max-w-24 text-right font-mono text-sm tabular-nums">
                    {venue.courts} <span className="text-xs text-ink/75">
                      {venue.courts === 1 ? w.court : w.fibaCourts}
                    </span>{" "}
                    {venue.primary ? (
                      <span className="inline-block rounded-[2px] bg-[var(--color-accent)] px-2 py-0.5 text-xs font-medium uppercase tracking-wider text-[var(--color-ink)]">
                        {v("primary")}
                      </span>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
