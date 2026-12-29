import { Photo } from "@/components/photo";
import { useLang } from "@/i18n/lang";
import { useTranslations } from "next-intl";
import { GalleryBoard } from "./gallery-board";

const SHOTS = [
  ["layup-crowd", "Drive to the basket", "Prodor do koša", "Potaya penetre", "38% 50%"],
  ["tipoff-close", "Tip-off", "Podbacivanje", "Hava atışı"],
  ["rebound", "Rebound", "Skok", "Ribaund"],
  ["coach-back", "Time-out", "Minuta odmora", "Mola"],
  ["layup-red", "Layup", "Polaganje", "Turnike", "43% 50%"],
  ["huddle-girls-red", "Team talk", "Dogovor ekipe", "Takım toplantısı"],
  ["trophy-lift", "Trophy lift", "Podizanje pehara", "Kupa töreni"],
  ["celebration-red", "Celebration", "Slavlje", "Kutlama"],
].map(([photo, en, bs, tr, position]) => ({ src: `/photos/${photo}.webp`, en, bs, tr, position }));

const columns = [0.26, 0.23, 0.24, 0.27];
const crops = [6 / 5, 9 / 10, 1, 6 / 5, 21 / 20, 1, 16 / 15, 5 / 4];

function photoSizes(index: number) {
  const ratio = index === 1 || index === 2 ? 1 : 3 / 2;
  const scale = 0.93 * Math.max(1, ratio / crops[index]);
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
        {SHOTS.map((shot, i) => (
          <div key={shot.src} className="gallery-slot">
            <div className="gallery-drop">
              <figure className="gallery-print">
                <div className="gallery-photo relative overflow-hidden">
                  <Photo src={shot.src} alt="" fill loading="lazy" draggable={false}
                    sizes={photoSizes(i)} style={{ objectPosition: shot.position }} />
                </div>
                <figcaption className="flex items-center justify-between gap-1 font-display leading-tight">
                  {shot[lang]}
                  <span aria-hidden className="font-mono text-xs font-semibold tracking-widest text-ochre xl:text-sm">0{i + 1}</span>
                </figcaption>
              </figure>
            </div>
          </div>
        ))}
      </GalleryBoard>
    </section>
  );
}
