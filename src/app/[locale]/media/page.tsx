import { pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { Link } from "@/i18n/navigation";
import { CONTACT, LOGOS } from "@/lib/facts";
import { EnquiryForm } from "@/components/enquiry-form";
import { Download, ArrowUpRight, Play } from "lucide-react";
import Image from "next/image";

const GALLERY = [
  "rebound", "huddle-girls-red", "layup-crowd", "trophy-lift",
  "shot-in-air", "stands-hills", "layup-red", "opening-hills",
].map((photo) => `/photos/${photo}.jpg`);
const FEATURES = ["tipoff-hills", "coach-back", "celebration-red"];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/media", (await params).locale);
}

export default async function MediaPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("media");
  const nav = await getTranslations("nav");

  return (
    <>
      <PageHero eyebrow={nav("media")} title={t("title")} lead={t("lead")} variant="media" index={7} />

      {/* livestream */}
      <section className="container-edge mx-auto pt-16">
        <div className="relative aspect-video overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-ink)] text-[var(--color-snow)]">
          <video data-loop muted loop playsInline preload="none" poster="/hero-poster.jpg" className="absolute inset-0 h-full w-full object-cover opacity-60">
            <source src="/hero-v2.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink)] via-[var(--color-ink)]/40 to-transparent" />
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <h2 className="text-giant">{t("streamTitle")}</h2>
              <p className="mt-4 mx-12 text-sm text-[var(--color-snow)]/75">{t("soon")}</p>
            </div>
          </div>
          <Link href="/live" aria-label={t("playReel")} className="absolute bottom-2 right-2 md:bottom-6 md:right-6 grid size-9 md:size-14 place-items-center rounded-[var(--radius-sm)] bg-[var(--color-accent)] text-[var(--color-ink)]">
            <Play className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* video reel cards */}
      <section className="container-edge mx-auto py-16 md:py-24 grid gap-3 md:grid-cols-3">
        {([1, 2, 3] as const).map((i) => (
          <Reveal key={i} delay={i * 0.05}>
            <a href={`/photos/${FEATURES[i - 1]}.jpg`} className="group relative block aspect-[4/5] overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-line-strong)]">
              <Image src={`/photos/${FEATURES[i - 1]}.jpg`} sizes="(max-width: 767px) 90vw, 30vw" alt={t(`reel.${i}.title`)} fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink)]/80 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-[var(--color-snow)]">
                <div className="mt-2 font-display text-2xl">{t(`reel.${i}.title`)}</div>
              </div>
              <ArrowUpRight className="absolute right-4 top-4 h-5 w-5 text-[var(--color-snow)]" />
            </a>
          </Reveal>
        ))}
      </section>

      {/* gallery masonry */}
      <section className="container-edge mx-auto pb-16 md:pb-24">
        <div className="mb-10 grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <div className="text-eyebrow-soft text-[var(--color-accent)]/70">{t("galleryEyebrow")}</div>
            <h2 className="mt-2 text-big text-[var(--color-ink)]">{t("galleryTitle")}</h2>
          </div>
        </div>
        <div className="columns-2 gap-3 md:columns-3 lg:columns-4 [column-fill:balance]">
          {GALLERY.map((src, i) => (
            <div key={src + i} className="mb-3 break-inside-avoid overflow-hidden rounded-[var(--radius-md)]">
              <div className="relative" style={{ aspectRatio: i % 3 === 0 ? "3/4" : i % 3 === 1 ? "4/5" : "1/1" }}>
                <Image src={src} alt="" fill sizes="(max-width: 767px) 45vw, (max-width: 1023px) 30vw, 23vw" className="object-cover transition-transform duration-700 hover:scale-105" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* press kit + accreditation */}
      <section className="bg-[var(--color-paper-warm)] py-16 md:py-32">
        <div className="container-edge mx-auto grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="text-eyebrow-soft text-[var(--color-accent)]/70">{t("press.eyebrow")}</div>
            <h2 className="mt-2 text-big text-[var(--color-ink)]">{t("press.title")}</h2>
            <p className="mt-4 text-[var(--color-ink)]/65 leading-relaxed">{t("press.body")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(t("press.kit"))}`} className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-ink)] px-5 py-3 text-[11px] uppercase tracking-[0.2em] hover:bg-[var(--color-ink)] hover:text-[var(--color-snow)] transition-colors">
                <ArrowUpRight className="h-3.5 w-3.5" /> {t("press.kit")}
              </a>
              <a download href={LOGOS.crest} className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-ink)] px-5 py-3 text-[11px] uppercase tracking-[0.2em] hover:bg-[var(--color-ink)] hover:text-[var(--color-snow)] transition-colors">
                <Download className="h-3.5 w-3.5" /> {t("press.logos")}
              </a>
            </div>
          </div>

          <EnquiryForm kind="press" className="md:col-span-7 grid gap-3 rounded-[var(--radius-md)] border border-[var(--color-line-strong)] bg-[var(--color-snow)] p-8 md:grid-cols-2">
            <div className="md:col-span-2 text-eyebrow-soft text-[var(--color-accent)]/70">{t("accreditation.eyebrow")}</div>
            <h3 className="md:col-span-2 text-big text-[var(--color-ink)]">{t("accreditation.title")}</h3>
            {(["fullName", "outlet", "email", "phone"] as const).map((k) => (
              <label key={k}>
                <span className="text-eyebrow text-[var(--color-ink)]/55">{t(`accreditation.fields.${k}`)}</span>
                <input name={k} required type={k === "email" ? "email" : k === "phone" ? "tel" : "text"} className="mt-2 w-full rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-4 py-3 text-sm focus:border-[var(--color-accent)] outline-none" />
              </label>
            ))}
            <label className="md:col-span-2">
              <span className="text-eyebrow text-[var(--color-ink)]/55">{t("accreditation.fields.notes")}</span>
              <textarea name="notes" rows={4} className="mt-2 w-full rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-4 py-3 text-sm focus:border-[var(--color-accent)] outline-none" />
            </label>
            <button type="submit" className="md:col-span-2 mt-2 inline-flex items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-accent)] px-6 py-3.5 text-[11px] uppercase tracking-[0.2em] text-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--color-snow)] transition-colors">
              {t("accreditation.submit")}
            </button>
          </EnquiryForm>
        </div>
      </section>
    </>
  );
}
