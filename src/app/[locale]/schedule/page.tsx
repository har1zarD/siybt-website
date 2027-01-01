import { FaqSection } from "@/components/faq";
import { JsonLd } from "@/components/json-ld";
import { pageJsonLd, pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/page-hero";
import { ScheduleBoard } from "@/components/schedule-board";
import { CLUBS_PLAYING, GAMES, TEAMS } from "@/lib/tournament/schedule";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/schedule", (await params).locale);
}

const counters = { teams: TEAMS.length, clubs: CLUBS_PLAYING.length, games: GAMES.length, courts: new Set(GAMES.map((game) => game.court)).size };

export default async function SchedulePage({ params, searchParams }: {
  params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  // The address says which view is open. Reading it here has the server draw that view, so a reload does not start from all days.
  await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("schedule");
  const nav = await getTranslations("nav");

  return (
    <div className="schedule-page">
      <div className="print:hidden">
        <PageHero eyebrow={nav("schedule")} title={t("title")} lead={t("lead")} meta={t("tip")} variant="schedule" index={2}>
          <dl className="mt-6 flex divide-x divide-white/40">
            {(["teams", "clubs", "games", "courts"] as const).map((key) => (
              <div key={key} className="flex flex-1 flex-col-reverse items-center px-2 first:pl-0 md:flex-none md:px-6">
                <dt className="mt-1 text-eyebrow text-snow/90">{t(`counters.${key}`)}</dt>
                <dd className="font-display text-[clamp(1.75rem,2.8vw,3rem)] leading-tight tabular-nums">{counters[key]}</dd>
              </div>
            ))}
          </dl>
        </PageHero>
      </div>
      <ScheduleBoard />
      <section className="border-t border-line-strong bg-paper-warm print:hidden">
        <div className="container-edge mx-auto py-9 md:py-12">
          <h2 className="border-l-3 border-accent pl-3 text-2xl md:text-3xl">{t("guideTitle")}</h2>
          <ul className="mt-6 grid gap-5 leading-relaxed text-ink/85 md:grid-cols-3 md:gap-8">
            {(["0", "1", "2"] as const).map((key) => (
              <li key={key} className="border-t border-line-strong pt-4">{t(`guide.${key}`)}</li>
            ))}
          </ul>
        </div>
      </section>
      <FaqSection route="/schedule" />
      <JsonLd data={await pageJsonLd("/schedule", locale)} />
    </div>
  );
}
