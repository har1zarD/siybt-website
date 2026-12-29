import { useTranslations } from "next-intl";

export function About() {
  const t = useTranslations("about");
  return (
    <section className="container-edge mx-auto py-12 md:py-20">
      <p className="text-eyebrow-soft text-ochre">{t("eyebrow")}</p>
      {/* The text starts and ends level with the title. */}
      <div className="mt-3 grid gap-6 md:grid-cols-2 md:gap-12">
        <h2 className="text-giant">{t("title")}</h2>
        <div className="flex flex-col justify-between gap-4 text-base leading-relaxed text-ink/80 md:pt-[0.6vw] md:text-lg xl:text-xl xl:leading-relaxed">
          {(["p1", "p2", "p3"] as const).map((key) => <p key={key} className="border-t border-line-strong pt-4">{t(key)}</p>)}
        </div>
      </div>
    </section>
  );
}
