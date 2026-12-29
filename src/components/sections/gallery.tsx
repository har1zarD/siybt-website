import { Photo } from "@/components/photo";
import { useLang } from "@/i18n/lang";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { HOME_SHOTS } from "@/lib/gallery";
import { GalleryBoard } from "./gallery-board";

const columns = [0.26, 0.23, 0.24, 0.27];
const crops = [6 / 5, 9 / 10, 1, 6 / 5, 21 / 20, 1, 16 / 15, 5 / 4];

function photoSizes(index: number) {
  const scale = 0.93 * Math.max(1, 3 / 2 / crops[index]);
  const board = "min(100vw, 120rem) - 2 * clamp(1rem, 4.5vw, 5rem)";
  const gap = "clamp(0.375rem, 0.7vw, 0.875rem)";
  return `(min-width: 48rem) calc((${board} - 3 * ${gap}) * ${(columns[index % 4] * scale).toFixed(6)}), calc((${board} - ${gap}) * ${(scale / 2).toFixed(6)})`;
}

export function Gallery() {
  const lang = useLang();
  const t = useTranslations("galleryHome");
  return (
    <section className="container-edge mx-auto overflow-x-clip pt-10 pb-14 md:pt-14 md:pb-20">
      <div className="grid items-end gap-3 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-7">
          <p className="text-eyebrow-soft text-ochre">{t("eyebrow")}</p>
          <h2 className="mt-2 text-big">{t("title")}</h2>
        </div>
        <p className="max-w-lg text-base leading-relaxed text-ink/75 md:col-span-5 md:text-lg">{t("subtitle")}</p>
      </div>

      <GalleryBoard>
        {HOME_SHOTS.map((shot, i) => (
          <Link key={shot.src} href="/gallery" className="gallery-slot">
            <div className="gallery-drop">
              <figure className="gallery-print">
                <div className="gallery-photo relative overflow-hidden">
                  <Photo src={shot.src} alt="" fill loading="lazy" draggable={false}
                    sizes={photoSizes(i)} />
                </div>
                <figcaption className="flex items-center justify-between gap-1 font-display leading-tight">
                  {shot[lang]}
                  <span aria-hidden className="font-mono text-xs font-semibold tracking-widest text-ochre xl:text-sm">0{i + 1}</span>
                </figcaption>
              </figure>
            </div>
          </Link>
        ))}
      </GalleryBoard>
      <Link href="/gallery" className="phone-full group mt-6 inline-flex min-h-12 items-center gap-4 rounded-input bg-ink px-7 py-4 text-sm font-semibold tracking-wider text-snow uppercase transition-colors hover:bg-primary md:mt-9">
        {t("all")}
        <ArrowUpRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </Link>
    </section>
  );
}
