import { JsonLd } from "@/components/json-ld";
import { pageJsonLd, pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/page-hero";
import { VenuesGallery } from "@/components/venues-gallery";
import { VenuesMap } from "@/components/venues-map";
import { Link } from "@/i18n/navigation";
import { VENUE_SUMMARY } from "@/lib/facts";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/venues", (await params).locale);
}

export default async function VenuesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("venuesPage");
  const nav = await getTranslations("nav");
  return (
    <>
      <PageHero eyebrow={nav("venues")} title={t("title")} lead={t("lead", VENUE_SUMMARY)} variant="venues" index={3} />
      <VenuesGallery />
      <section className="bg-[var(--color-paper-warm)] py-10 md:py-14">
        <div className="container-edge mx-auto flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="mt-3 font-display text-3xl leading-tight md:text-4xl text-[var(--color-ink)]">{t("stayTeaserTitle")}</h2>
            <p className="mt-3 text-[var(--color-ink)]/70">{t("stayTeaserBody")}</p>
          </div>
          <Link
            href="/stay"
            className="phone-full inline-flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-ink)] px-6 py-3.5 text-sm font-medium uppercase tracking-wider text-[var(--color-snow)] hover:bg-[var(--color-accent)] hover:text-[var(--color-ink)] transition-colors self-start md:self-auto"
          >
            {t("stayTeaserCta")} →
          </Link>
        </div>
      </section>
      <section className="container-edge mx-auto py-12 md:py-16">
        <div className="mb-6 flex items-end justify-between gap-6">
          <div>
            <div className="text-eyebrow-soft text-ochre">{t("directions")}</div>
            <h2 className="mt-2 text-big text-[var(--color-ink)]">{t("title")}</h2>
          </div>
        </div>
        <VenuesMap />
        <div className="mt-3 text-sm leading-relaxed text-ink/80">{t("mapNote")}</div>
      </section>
      <JsonLd data={await pageJsonLd("/venues", locale)} />
    </>
  );
}
