import { FaqSection } from "@/components/faq";
import { JsonLd } from "@/components/json-ld";
import { pageJsonLd, pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/page-hero";
import { OrganiserContact } from "@/components/organiser-contact";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/register", (await params).locale);
}

export default async function RegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("register");
  const nav = await getTranslations("nav");

  return (
    <>
      <PageHero eyebrow={nav("register")} title={t("title")} lead={t("lead")} variant="register" index={10} />
      <OrganiserContact />
      <FaqSection route="/register" />
      <JsonLd data={await pageJsonLd("/register", locale)} />
    </>
  );
}
