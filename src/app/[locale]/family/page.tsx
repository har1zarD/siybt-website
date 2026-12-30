import { JsonLd } from "@/components/json-ld";
import { pageJsonLd, pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/page-hero";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { Photo } from "@/components/photo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/family", (await params).locale);
}

export default async function FamilyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("family");
  const nav = await getTranslations("nav");
  const list = (t.raw("list") as string[]);

  return (
    <>
      <PageHero eyebrow={nav("family")} title={t("title")} lead={t("lead")} variant="family" index={6} />

      {/* hero image strip */}
      <section className="container-edge mx-auto pt-8 md:pt-12">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-md)] md:aspect-[5/2]">
          <Photo
            src="/highlights/sebilj-winter.webp"
            alt={t("imageAlt")}
            fill
            sizes="(min-width: 1920px) 1760px, 91vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/35 to-transparent" />
          <div className="absolute inset-x-4 bottom-4 md:inset-x-6 md:bottom-6 flex items-end justify-between text-[var(--color-snow)]">
            <div>
              <div className="text-eyebrow text-snow">{t("imageCaption")}</div>
              <div className="mt-2 font-display text-2xl leading-tight md:text-4xl">{t("imageHeadline")}</div>
            </div>
            <div className="hidden md:block font-mono text-sm tabular-nums">SARAJEVO · BiH</div>
          </div>
        </div>
      </section>

      {/* what's included */}
      <section className="container-edge mx-auto py-10 md:py-16 grid gap-6 md:gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="text-eyebrow-soft text-ochre">{t("includes")}</div>
          <h2 className="mt-2 text-big text-[var(--color-ink)]">{t("includesTitle")}</h2>
          <p className="mt-6 text-ink/80 leading-relaxed">{t("includesBody")}</p>
        </div>
        <ul className="md:col-span-7 divide-y divide-[var(--color-line-strong)] border-y border-[var(--color-line-strong)]">
          {list.map((item) => (
            <li key={item} className="flex items-start gap-4 py-4">
              <span className="grid size-6 shrink-0 place-items-center rounded-xs bg-accent text-ink"><Check aria-hidden className="size-4" /></span>
              <span className="text-lg leading-snug">{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-paper-warm py-10 md:py-14">
        <div className="container-edge mx-auto">
          <div className="grid gap-5 md:grid-cols-3 md:gap-10">
            {(["room", "games", "city"] as const).map((key) => (
              <article key={key}>
                <h3 className="text-2xl leading-tight lg:text-3xl">{t(`rooms.${key}.title`)}</h3>
                <p className="mt-2 leading-relaxed text-ink/80">{t(`rooms.${key}.body`)}</p>
              </article>
            ))}
          </div>
          <Link href="/contact" className="phone-full group mt-7 inline-flex min-h-12 items-center gap-4 rounded-input bg-ink px-6 text-base font-semibold text-snow transition-colors hover:bg-accent hover:text-ink">
            {nav("contact")} <ArrowUpRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </section>
      <JsonLd data={await pageJsonLd("/family", locale)} />
    </>
  );
}
