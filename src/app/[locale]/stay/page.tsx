import { pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/page-hero";
import { HotelsSection } from "@/components/hotels-section";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/stay", (await params).locale);
}

export default async function StayPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("stayPage");
  const nav = await getTranslations("nav");
  return (
    <>
      <PageHero eyebrow={nav("stay")} title={t("title")} lead={t("lead")} meta="04 / 09" variant="stay" index={4} />
      <HotelsSection />
    </>
  );
}
