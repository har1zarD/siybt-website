import { FaqSection } from "@/components/faq";
import { JsonLd } from "@/components/json-ld";
import { pageJsonLd, pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/page-hero";
import { OrganiserContact } from "@/components/organiser-contact";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/contact", (await params).locale);
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contact");
  const nav = await getTranslations("nav");

  return (
    <>
      <PageHero eyebrow={nav("contact")} title={t("title")} lead={t("lead")} variant="contact" index={9} />
      <OrganiserContact />
      <FaqSection route="/contact" />
      <JsonLd data={await pageJsonLd("/contact", locale)} />
    </>
  );
}
