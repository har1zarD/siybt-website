import { pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/page-hero";
import { ScheduleBoard } from "@/components/schedule-board";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/schedule", (await params).locale);
}

export default async function SchedulePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("schedule");
  const nav = await getTranslations("nav");

  return (
    <>
      <PageHero eyebrow={nav("schedule")} title={t("title")} lead={t("lead")} meta={t("tip")} variant="schedule" index={2} />
      <ScheduleBoard />
    </>
  );
}
