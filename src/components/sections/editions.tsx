import { Photo } from "@/components/photo";
import { langOf } from "@/i18n/lang";
import { getLocale, getTranslations } from "next-intl/server";
import { EDITIONS } from "@/lib/facts";
import { Name } from "@/components/name";

export async function Editions() {
  const t = await getTranslations("editions");
  const lang = langOf(await getLocale());

  return (
    <section className="border-b border-[var(--color-line)] bg-[var(--color-paper)] py-12 md:py-20">
      <div className="container-edge mx-auto grid gap-9 md:grid-cols-12 md:items-center">
        <div className="md:col-span-7">
          <div className="text-eyebrow-soft text-ochre">{t("eyebrow")}</div>
          <h2 className="mt-2 text-big text-[var(--color-ink)]">{t("title")}</h2>
          <p className="mt-6 max-w-xl leading-relaxed text-[var(--color-ink)]/70">{t("lead")}</p>
          <ol className="mt-10 divide-y divide-[var(--color-line-strong)] border-y border-[var(--color-line-strong)]">
            {EDITIONS.map((edition) => (
              <li key={edition.date.en} className="grid gap-x-8 gap-y-2 py-6 lg:grid-cols-[10rem_1fr]">
                <span className="text-ink/75">{edition.date[lang]}</span>
                <div>
                  <h3 className="font-display text-2xl leading-tight md:text-3xl"><Name>{edition.name}</Name></h3>
                  <p className="mt-2 max-w-lg leading-relaxed text-[var(--color-ink)]/70">{edition.note[lang]}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <figure className="md:col-span-5">
          <Photo
            src="/photos/winter26-trophies.webp"
            alt={t("trophies")}
            width={1920}
            height={1280}
            sizes="(min-width: 1920px) 720px, (min-width: 768px) 39vw, 92vw"
            className="mb-3 h-auto w-full rounded-[var(--radius-md)]"
          />
          <div className="grid grid-cols-2 items-start gap-3">
            {(["cathedral", "sebilj"] as const).map((name, i) => (
              <Photo
                key={name}
                src={`/photos/city-${name}.webp`}
                alt={t(name)}
                width={952}
                height={1269}
                sizes="(min-width: 1920px) 352px, (min-width: 768px) 19vw, 45vw"
                className={`h-auto w-full rounded-[var(--radius-md)] ${i ? "mt-12" : ""}`}
              />
            ))}
          </div>
          <figcaption className="mt-4 text-sm text-ink/75">{t("tour")}</figcaption>
        </figure>
      </div>
    </section>
  );
}
