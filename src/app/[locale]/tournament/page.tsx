import { JsonLd } from "@/components/json-ld";
import { eventNode, faqNode, pageJsonLd, pageMetadata } from "@/lib/seo";
import { langOf } from "@/i18n/lang";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/page-hero";
import { Countdown } from "@/components/countdown";
import { EVENT } from "@/lib/facts";
import { Categories } from "@/components/sections/categories";
import { About } from "@/components/sections/about";
import { Editions } from "@/components/sections/editions";
import { CtaBlock } from "@/components/sections/cta-block";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/tournament", (await params).locale);
}

export default async function TournamentPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("tournament");

  const lang = langOf(locale);
  const faqs: Array<{ q: string; a: string }> = [
    { q: t("faq.q1"), a: t("faq.a1") },
    { q: t("faq.q2"), a: t("faq.a2") },
    { q: t("faq.q3"), a: t("faq.a3") },
    { q: t("faq.q4"), a: t("faq.a4") },
  ];

  return (
    <>
      <PageHero
        eyebrow={EVENT.title[lang]}
        title={t("title")}
        lead={t("lead")}
        variant="tournament"
        index={1}
      />

      <section className="border-y border-line-strong bg-paper-warm">
        <div className="container-edge mx-auto grid items-center gap-5 py-6 md:grid-cols-2 md:gap-8 md:py-8">
          <div>
            <div className="text-eyebrow-soft text-ochre">{t("countdownLabel")}</div>
            <h2 className="mt-2 text-[clamp(1.625rem,3vw,3.25rem)] leading-tight">{EVENT.date[lang]}</h2>
          </div>
          <Countdown tone="ink" />
        </div>
      </section>

      <About of="about" />

      <Categories tournament />

      {/* games + format */}
      <section className="bg-[var(--color-ink)] text-[var(--color-snow)] py-12 md:py-20">
        <div className="container-edge mx-auto grid gap-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="text-eyebrow-soft text-accent">{t("games")}</div>
            <h3 className="mt-2 text-big">{t("gamesTitle")}</h3>
            <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
              <li className="flex items-baseline justify-between gap-4 py-4">
                <span className="text-base">{t("minimum")}</span>
                <span className="shrink-0 font-mono text-xl tabular-nums sm:text-2xl text-[var(--color-accent)]">{EVENT.minGames}</span>
              </li>
              <li className="flex items-baseline justify-between gap-4 py-4">
                <span className="text-base">{t("duration")}</span>
                <span className="shrink-0 font-mono text-xl tabular-nums sm:text-2xl text-[var(--color-accent)]">{EVENT.quarters}×{EVENT.quarterMinutes} min</span>
              </li>
              <li className="flex items-baseline justify-between gap-4 py-4">
                <span className="text-base">{t("courts")}</span>
                <span className="shrink-0 font-mono text-xl tabular-nums sm:text-2xl text-[var(--color-accent)]">{EVENT.courts}</span>
              </li>
            </ul>
          </div>
          <div className="md:col-span-6">
            <div className="text-eyebrow-soft text-accent">{t("format")}</div>
            <h3 className="mt-2 text-big">{t("formatTitle")}</h3>
            <p className="mt-6 text-[var(--color-snow)]/75 leading-relaxed">{t("formatBody")}</p>
            <div className="mt-8 grid gap-3 min-[400px]:grid-cols-2">
              {(["thu", "fri", "sat", "sun"] as const).map((d) => (
                <div key={d} className="rounded-[var(--radius-md)] border border-white/10 p-4">
                  <div className="text-eyebrow text-snow/80">{t(`formatDays.${d}.day`)}</div>
                  <div className="mt-2 font-display text-2xl">{t(`formatDays.${d}.label`)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Editions />

      {/* rules + faq */}
      <section className="container-edge mx-auto py-12 md:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="text-eyebrow-soft text-ochre">{t("rules")}</div>
            <h3 className="mt-2 text-big text-[var(--color-ink)]">{t("rulesTitle")}</h3>
            <p className="mt-6 text-ink/80 leading-relaxed">{t("rulesBody", { referees: EVENT.referees[lang] })}</p>
          </div>
          <div className="md:col-span-7">
            <ul className="mt-6 divide-y divide-[var(--color-line-strong)] border-y border-[var(--color-line-strong)]">
              {faqs.map((f, i) => (
                <li key={i} className="py-6">
                  <details className="group">
                    <summary className="flex items-baseline justify-between text-lg font-medium">
                      {f.q}
                      <span className="ml-4 font-mono text-xl text-ochre transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-3 max-w-2xl text-ink/80 leading-relaxed">{f.a}</p>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <CtaBlock />
      <JsonLd data={await pageJsonLd("/tournament", locale, [await eventNode(locale), faqNode(faqs)])} />
    </>
  );
}
