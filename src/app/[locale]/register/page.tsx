import { pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/page-hero";
import { EVENT } from "@/lib/facts";
import { OrganiserContact } from "@/components/organiser-contact";
import { Link } from "@/i18n/navigation";
import { Name } from "@/components/name";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/register", (await params).locale);
}

export default async function RegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("register");
  const nav = await getTranslations("nav");
  const Wizard = EVENT.registrationOpen ? (await import("@/components/register-wizard")).RegisterWizard : null;
  return (
    <>
      <PageHero eyebrow={nav("register")} title={t(EVENT.registrationOpen ? "openTitle" : "title")} lead={t(EVENT.registrationOpen ? "openLead" : "lead")} variant="register" index={9} />
      {Wizard ? <Wizard /> : (
        <section className="container-edge mx-auto py-16 md:py-24 grid gap-12 md:grid-cols-12">
          <OrganiserContact />
          <div className="md:col-span-7 self-start rounded-card border border-line-strong bg-snow p-8">
            <div className="text-eyebrow text-ink/55"><Name>{EVENT.name}</Name> · {EVENT.year}</div>
            <h2 className="mt-2 text-big">{t("title")}</h2>
            <p className="mt-4 text-ink/70">{t("lead")}</p>
            <Link className="mt-8 inline-block rounded-input bg-accent px-6 py-4 text-xs uppercase tracking-widest text-ink" href="/schedule">{nav("schedule")} →</Link>
          </div>
        </section>
      )}
    </>
  );
}
