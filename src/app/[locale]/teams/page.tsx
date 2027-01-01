import { FaqSection } from "@/components/faq";
import { JsonLd } from "@/components/json-ld";
import { pageJsonLd, pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/page-hero";
import { TeamsBoard } from "@/components/teams-board";
import { EVENT } from "@/lib/facts";

const counts = { teams: EVENT.teams, clubs: EVENT.clubs, countries: EVENT.countries };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/teams", (await params).locale);
}

export default async function TeamsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("teams");
  const nav = await getTranslations("nav");
  return (
    <>
      <PageHero eyebrow={nav("teams")} title={t("title")} lead={t("lead", counts)} variant="teams" index={5} />
      <TeamsBoard />
      <FaqSection route="/teams" />
      <JsonLd data={await pageJsonLd("/teams", locale)} />
    </>
  );
}
