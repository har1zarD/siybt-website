import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/page-hero";
import { PhotoWall } from "@/components/photo-wall";
import { langOf } from "@/i18n/lang";
import { REELS } from "@/lib/gallery";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/gallery", (await params).locale);
}

export default async function GalleryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("gallery");
  const lang = langOf(locale);
  const nav = await getTranslations("nav");
  return (
    <>
      <PageHero eyebrow={nav("gallery")} title={t("title")} lead={t("lead")} variant="gallery" index={8} />
      <section className="container-edge mx-auto py-9 md:py-14"><PhotoWall /></section>
      <section className="bg-primary py-12 text-snow md:py-20">
        <div className="container-edge mx-auto grid gap-8 md:grid-cols-12 md:items-center">
          <div className="md:col-span-5">
            <p className="text-eyebrow-soft text-accent">{t("videoEyebrow")}</p>
            <h2 className="mt-2 text-big">{t("videoTitle")}</h2>
            <p className="mt-4 max-w-lg leading-relaxed text-snow/75 md:text-lg">{t("videoLead")}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 md:col-span-7 md:gap-6">
            {REELS.map((reel) => (
              <figure key={reel.name}>
                <video controls playsInline preload="none" poster={`/reels/${reel.name}.webp`} aria-label={reel[lang]} className="aspect-9/16 w-full rounded-card bg-black object-cover">
                  <source src={`/reels/${reel.name}.mp4`} type="video/mp4" />
                </video>
                <figcaption className="mt-3 font-display text-lg leading-tight md:text-2xl">{reel[lang]}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
