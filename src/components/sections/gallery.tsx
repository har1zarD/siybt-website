import { Photo } from "@/components/photo";
import { useLang } from "@/i18n/lang";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { HOME_SHOTS } from "@/lib/gallery";

export function Gallery() {
  const lang = useLang();
  const t = useTranslations("galleryHome");
  return (
    <section className="container-edge mx-auto py-12 md:py-20">
      <div className="grid items-end gap-3 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-7">
          <p className="text-eyebrow-soft text-ochre">{t("eyebrow")}</p>
          <h2 className="mt-2 text-big">{t("title")}</h2>
        </div>
        <p className="max-w-lg text-base leading-relaxed text-ink/75 md:col-span-5 md:text-lg">{t("subtitle")}</p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2 sm:gap-3 md:mt-9 md:grid-cols-4">
        {HOME_SHOTS.map((shot, i) => (
          <Link key={shot.src} href="/gallery" className="group relative aspect-square overflow-hidden rounded-card bg-ink">
            <Photo
              src={shot.src}
              alt=""
              fill
              sizes="(min-width: 1920px) 431px, (min-width: 768px) 23vw, 45vw"
              draggable={false}
              className="transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
            />
            <span className="absolute inset-x-0 bottom-0 flex items-baseline gap-2 bg-linear-to-t from-ink via-ink/75 to-transparent px-3 pt-10 pb-3 text-snow md:px-4 md:pb-4">
              <span aria-hidden className="font-mono text-xs font-semibold tracking-widest text-accent">0{i + 1}</span>
              <span className="font-display text-base leading-tight sm:text-xl">{shot[lang]}</span>
            </span>
          </Link>
        ))}
      </div>
      <Link href="/gallery" className="group mt-6 inline-flex min-h-12 items-center gap-4 rounded-input bg-ink px-7 py-4 text-sm font-semibold tracking-wider text-snow uppercase transition-colors hover:bg-primary md:mt-9">
        {t("all")}
        <ArrowUpRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </Link>
    </section>
  );
}
