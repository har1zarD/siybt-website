import { ArrowUpRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AlbumCover, MediaCounts } from "@/components/gallery/album-details";
import { PhotoGrid } from "@/components/gallery/photo-grid";
import { Name } from "@/components/name";
import { PageHero } from "@/components/page-hero";
import { PhotoWall } from "@/components/photo-wall";
import { langOf } from "@/i18n/lang";
import { Link } from "@/i18n/navigation";
import { TOURNAMENT_ALBUMS } from "@/lib/albums";
import { ALBUMS } from "@/lib/gallery";
import previews from "@/lib/image-previews.json";
import variants from "@/lib/image-variants.json";
import { FaqSection } from "@/components/faq";
import { JsonLd } from "@/components/json-ld";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

const archiveRatios: Record<string, number> = {
  "/photos/tipoff-close.webp": 1,
  "/photos/rebound.webp": 1,
  "/photos/opening-hills.webp": 4 / 3,
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/gallery", (await params).locale);
}

export default async function GalleryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("gallery");
  const lang = langOf(locale);
  const nav = await getTranslations("nav");
  const archive = ALBUMS.at(-1)!.shots.map((shot) => {
    const src = shot.src as keyof typeof variants & keyof typeof previews;
    const width = variants[src].widths.at(-1)!;
    const ratio = archiveRatios[src] ?? (shot.tall ? 3 / 4 : 3 / 2);
    return { src, width, height: Math.round(width / ratio), preview: previews[src], caption: shot[lang] };
  });

  return (
    <>
      <PageHero eyebrow={nav("gallery")} title={t("title")} lead={t("lead")} variant="gallery" index={8} />
      <section className="container-edge mx-auto py-9 md:py-14 lg:pb-20">
        <h2 className="text-eyebrow-soft mb-5 text-primary md:mb-7">{t("tournaments")}</h2>
        <div className="grid gap-x-[min(2.5vw,3rem)] gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-12">
          {TOURNAMENT_ALBUMS.map((album, i) => (
            <Link key={album.slug} href={{ pathname: "/gallery/[album]", params: { album: album.slug } }}
              prefetch={false} aria-label={`${t("openAlbum")} · ${album.name}, ${album.date[lang]}`}
              className="group flex min-w-0 flex-col gap-4 lg:first:col-span-3 lg:first:grid lg:first:grid-cols-[7fr_5fr] lg:first:items-center lg:first:gap-[4.5vw] lg:first:border-b lg:first:border-line-strong lg:first:pb-12">
              <AlbumCover photo={album.cover} sizes={i === 0
                ? "(min-width: 120rem) 976px, (min-width: 64rem) 51vw, (min-width: 40rem) 45vw, 91vw"
                : "(min-width: 120rem) 555px, (min-width: 64rem) 29vw, (min-width: 40rem) 45vw, 91vw"} />
              <div className="flex flex-1 flex-col items-start">
                <div className="flex w-full items-center justify-between gap-2 text-primary">
                  <p className="font-display text-xl uppercase xl:text-2xl lg:group-first:text-3xl">{album.date[lang]}</p>
                  <ArrowUpRight aria-hidden className="size-7 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 lg:group-first:hidden" />
                </div>
                <h3 className="mt-1 text-[clamp(1.875rem,2.85vw,3.375rem)] text-balance transition-colors group-hover:text-primary lg:group-first:text-[min(5.6vw,6rem)]">
                  <Name>{album.name}</Name>
                </h3>
                <p className="mt-2 mb-4 max-w-lg leading-relaxed text-ink/80 lg:group-first:my-5 lg:group-first:text-lg">{album.story[lang]}</p>
                <div className="mt-auto"><MediaCounts album={album} /></div>
                <span className="mt-7 hidden items-center gap-3 border-b-4 border-accent pb-1 text-lg font-semibold lg:group-first:inline-flex">
                  {t("openAlbum")}<ArrowUpRight aria-hidden className="size-5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-ink py-10 text-snow md:py-16">
        <div className="container-edge gallery-chapter mx-auto">
          <div className="self-start lg:sticky lg:top-24">
            <h2 className="text-[clamp(1.875rem,3vw,3.5rem)] text-balance">{t("moreTitle")}</h2>
            <p className="mt-3 max-w-md leading-relaxed text-snow/80 md:text-lg">{t("moreLead")}</p>
          </div>
          <PhotoWall photos={archive}><PhotoGrid photos={archive} /></PhotoWall>
        </div>
      </section>
      <FaqSection route="/gallery" />
      <JsonLd data={await pageJsonLd("/gallery", locale)} />
    </>
  );
}
