import { Photo } from "@/components/photo";
import { useLang } from "@/i18n/lang";
import { useTranslations } from "next-intl";

const SHOTS = [
  ["layup-crowd", "Drive to the basket", "Prodor do koša", "Potaya penetre"],
  ["tipoff-close", "Tip-off", "Podbacivanje", "Hava atışı"],
  ["rebound", "Rebound", "Skok", "Ribaund"],
  ["coach-back", "Time-out", "Minuta odmora", "Mola"],
  ["layup-red", "Layup", "Polaganje", "Turnike"],
  ["huddle-girls-red", "Team talk", "Dogovor ekipe", "Takım toplantısı"],
  ["trophy-lift", "Trophy lift", "Podizanje pehara", "Kupa töreni"],
  ["celebration-red", "Celebration", "Slavlje", "Kutlama"],
].map(([photo, en, bs, tr]) => ({ src: `/photos/${photo}.webp`, en, bs, tr }));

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
        {SHOTS.map((shot, i) => (
          <figure key={shot.src} className="relative aspect-square overflow-hidden rounded-card bg-ink">
            <Photo
              src={shot.src}
              alt=""
              fill
              sizes="(min-width: 1920px) 431px, (min-width: 768px) 23vw, 45vw"
              draggable={false}
            />
            <figcaption className="absolute inset-x-0 bottom-0 flex items-baseline gap-2 bg-linear-to-t from-ink via-ink/75 to-transparent px-3 pt-10 pb-3 text-snow md:px-4 md:pb-4">
              <span aria-hidden className="font-mono text-xs font-semibold tracking-widest text-accent">0{i + 1}</span>
              <span className="font-display text-base leading-tight sm:text-xl">{shot[lang]}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
