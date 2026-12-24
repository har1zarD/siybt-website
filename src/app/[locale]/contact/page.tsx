import { pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/page-hero";
import { OrganiserContact } from "@/components/organiser-contact";
import { ContactForm } from "@/components/contact-form";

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

      <section className="container-edge mx-auto py-16 md:py-24 grid gap-12 md:grid-cols-12">
        <OrganiserContact showLogo />
        <div className="md:col-span-7">
          <ContactForm />
        </div>
      </section>
    </>
  );
}
