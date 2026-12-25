import { pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/page-hero";
import { Marquee } from "@/components/marquee";
import { Link } from "@/i18n/navigation";
import { CONTACT } from "@/lib/facts";
import { MessageCircle, Trophy, Eye, Tv, HeartHandshake, Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/sponsors", (await params).locale);
}

export default async function SponsorsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("sponsors");
  const nav = await getTranslations("nav");

  const channels = t.raw("channels") as string[];
  // Each package includes the first `count` channels; every package lists all of them in the same order.
  const tiers = [
    { k: "gold", count: channels.length },
    { k: "silver", count: 4 },
    { k: "bronze", count: 2 },
  ];
  const common = await getTranslations("common");

  const benefits = [
    { k: "reach", icon: Eye },
    { k: "broadcast", icon: Tv },
    { k: "trophy", icon: Trophy },
    { k: "community", icon: HeartHandshake },
  ] as const;

  return (
    <>
      <PageHero eyebrow={nav("sponsors")} title={t("title")} lead={t("lead")} variant="sponsors" index={7} />

      <section className="container-edge mx-auto py-12 md:py-20 space-y-12 md:space-y-16">
        {tiers.map(({ k, count }) => (
          <article key={k} className="grid gap-8 border-t border-[var(--color-line-strong)] pt-10 md:grid-cols-12 md:gap-x-12">
            <div className="md:col-span-5">
              <div className="text-eyebrow-soft text-ochre">{t(`tiers.${k}`)}</div>
              <h3 className="mt-2 text-big text-[var(--color-ink)]">{t(`tierTitles.${k}`)}</h3>
              <div className="mt-6 font-mono text-xl">{common("price")}</div>
            </div>
            <div className="flex flex-col justify-between gap-8 md:col-span-7">
              <p className="max-w-[58ch] text-lg leading-relaxed text-[var(--color-ink)]/70">{t(`tierBodies.${k}`)}</p>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-5 md:max-lg:grid-cols-3">
                {channels.map((channel, i) => {
                  const included = i < count;
                  const Mark = included ? Check : Minus;
                  return (
                    <li key={channel} className={cn(
                      "flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border px-2 py-3 text-center text-sm font-medium leading-snug wrap-anywhere max-sm:last:col-span-2",
                      included
                        ? "border-[var(--color-line-strong)] bg-[var(--color-snow)] text-[var(--color-ink)]"
                        : "border-dashed border-[var(--color-line-strong)] text-ink/70",
                    )}>
                      <Mark aria-hidden className="size-4" />
                      <span>{channel}<span className="sr-only">: {t(included ? "included" : "notIncluded")}</span></span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </article>
        ))}
      </section>

      {/* why sponsor */}
      <section className="bg-[var(--color-ink)] text-[var(--color-snow)] py-12 md:py-20">
        <div className="container-edge mx-auto">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="text-eyebrow-soft text-accent">{t("whyEyebrow")}</div>
              <h2 className="mt-2 text-giant">{t("whyTitle")}</h2>
            </div>
            <p className="md:col-span-7 md:pl-8 text-lg text-[var(--color-snow)]/75 leading-relaxed">{t("whyBody")}</p>
          </div>
          <div className="mt-10 md:mt-16 grid gap-px bg-white/10 min-[420px]:grid-cols-2 lg:grid-cols-4">
            {benefits.map(({ k, icon: Icon }) => (
              <div key={k} className="bg-[var(--color-ink)] p-5 md:p-8">
                <Icon className="h-6 w-6 text-[var(--color-accent)]" />
                <div className="mt-6 font-display text-2xl">{t(`benefits.${k}.title`)}</div>
                <div className="mt-2 text-base leading-relaxed text-snow/85">{t(`benefits.${k}.body`)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-edge mx-auto py-12 md:py-20 grid gap-10 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <div className="text-eyebrow-soft text-ochre">{t("ctaEyebrow")}</div>
          <h2 className="mt-2 text-big text-[var(--color-ink)]">{t("ctaTitle")}</h2>
        </div>
        <div className="md:col-span-5 flex flex-wrap gap-3">
          <a href={CONTACT.whatsappUrl} className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-ink)] px-5 py-3 text-sm font-semibold uppercase tracking-wider hover:bg-[var(--color-ink)] hover:text-[var(--color-snow)] transition-colors">
            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
          </a>
          <Link href="/contact" className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold uppercase tracking-wider text-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--color-snow)] transition-colors">
            {t("becomePartner")}
          </Link>
        </div>
      </section>

      <div className="border-y border-[var(--color-line-strong)] bg-[var(--color-paper-warm)] py-8">
        <Marquee items={channels} speed="slow" />
      </div>
    </>
  );
}
