import { Photo } from "@/components/photo";
import { useTranslations } from "next-intl";
import { useLang } from "@/i18n/lang";
import { CATEGORIES } from "@/lib/facts";
import { useWords } from "@/lib/words";
import { CategoryRail } from "./category-rail";

const groups = [
  {
    gender: "M", label: "boys",
    photos: [
      ["layup-red", "50% 12%"], ["shot-in-air", "30% 8%"],
      ["huddle-white", "50% 20%"], ["tipoff-close", "50% 3%"],
    ],
  },
  {
    gender: "F", label: "girls",
    photos: [
      ["huddle-girls-red", "50% 40%"], ["team-girls-blue", "50% 35%"],
    ],
  },
] as const;

function photoSizes(photo: string) {
  const ratio = photo === "tipoff-close" ? 1 : 1.5;
  const rail = "(min(100vw, 120rem) - 2 * clamp(1rem, 4.5vw, 5rem))";
  const cover = (width: number, height: string) =>
    `max(${rail} * ${width} - 2px, (${height} - 2px) * ${ratio})`;
  const mobile = "clamp(20rem, 52svh, 29rem)";
  return [
    `(min-width: 64rem) and (max-height: 46rem) ${cover(0.45, "clamp(17rem, 56svh, 100svh - 17rem)")}`,
    `(min-width: 64rem) ${cover(0.45, "clamp(18rem, min(56svh, 100svh - 20rem), 38rem)")}`,
    `(min-width: 40rem) ${cover(0.65, mobile)}`,
    cover(0.94, mobile),
  ].join(", ");
}

function AgeList({ items, dark = false }: { items: typeof CATEGORIES; dark?: boolean }) {
  const t = useTranslations("categories");
  const lang = useLang();
  return (
    <ul className={dark ? "flex divide-x divide-white/25" : "flex flex-wrap gap-px bg-line"}>
      {items.map((category) => (
        <li key={category.code} className={`flex flex-1 items-center justify-center ${dark ? "gap-x-3 max-sm:flex-col" : "basis-[22%] flex-col gap-1 bg-snow py-3.5 sm:basis-[15%] md:py-5 xl:basis-0"}`}>
          <span className="sr-only">{category.name[lang]}</span>
          <span aria-hidden className={`font-display leading-tight ${dark ? "text-[clamp(1.125rem,1.55vw,1.625rem)]" : "text-[clamp(1.375rem,2.3vw,2.5rem)]"}`}>
            {category.label}
          </span>
          <span className={`font-mono text-xs tabular-nums sm:text-sm ${dark ? "text-snow/90" : "text-ink/75"}`}>
            <span className="sr-only">{t("birthYear")} </span>{category.year}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Categories({ tournament = false }: { tournament?: boolean }) {
  const t = useTranslations("categories");
  const guide = useTranslations("tournament");
  const words = useWords();

  if (!tournament) {
    return (
      <CategoryRail
        eyebrow={guide("categoriesEyebrow")}
        title={t("title")}
        previous={words.previousPhoto}
        next={words.nextPhoto}
      >
        {groups.flatMap(({ gender, label, photos }) => {
          const ages = CATEGORIES.filter((c) => c.gender === gender);
          const perPhoto = Math.ceil(ages.length / photos.length);
          return photos.map(([photo, position], i) => {
            const items = ages.slice(i * perPhoto, (i + 1) * perPhoto);
            return (
              <li key={photo} className="category-photo relative isolate flex shrink-0 snap-start flex-col justify-end overflow-hidden rounded-card border border-white/20 bg-ink-soft">
                <Photo src={`/photos/${photo}.webp`} alt="" fill sizes={photoSizes(photo)} draggable={false}
                  className="-z-20" style={{ objectPosition: position }} />
                <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink from-5% via-ink/55 via-42% to-transparent" />
                <h3 className="px-4 pb-3 text-[clamp(1.5rem,2.25vw,2.5rem)] leading-tight md:px-6">
                  {words[label]} <span className="whitespace-nowrap text-accent">U{items[0].age}{items.at(-1)!.age > items[0].age && `–U${items.at(-1)!.age}`}</span>
                </h3>
                <div className="border-t border-white/25 bg-ink/75 py-3.5 md:py-4">
                  <AgeList items={items} dark />
                </div>
              </li>
            );
          });
        })}
      </CategoryRail>
    );
  }

  return (
    <section className="container-edge mx-auto py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <p className="text-eyebrow-soft text-ochre">{guide("categoriesEyebrow")}</p>
          <h2 className="text-big">{guide("categoriesTitle")}</h2>
        </div>
        <p className="max-w-md text-base leading-relaxed text-ink/75">{guide("categoriesLead")}</p>
      </div>
      <div className="mt-6 grid gap-3 md:mt-8 md:gap-4">
        {groups.map(({ gender, label, photos }) => (
          <div key={gender} className="grid overflow-hidden rounded-card border border-line-strong bg-snow lg:grid-cols-[minmax(12rem,1.8fr)_8fr]">
            <h3 className="relative isolate flex min-h-16 items-center overflow-hidden bg-ink px-4 py-3 text-2xl leading-tight text-snow sm:px-6 lg:text-[clamp(1.5rem,2vw,2.25rem)]">
              <Photo src={`/photos/${photos[0][0]}.webp`} alt="" fill sizes="(min-width: 1920px) 324px, (min-width: 1024px) 17vw, 91vw" className="-z-20" style={{ objectPosition: "50% 40%" }} />
              <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-ink/90 to-ink/45" />
              <span className="border-l-[3px] border-accent pl-3">{words[label]}</span>
            </h3>
            <AgeList items={CATEGORIES.filter((c) => c.gender === gender)} />
          </div>
        ))}
      </div>
    </section>
  );
}
