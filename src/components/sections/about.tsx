import { useTranslations } from "next-intl";

export function About() {
  const t = useTranslations("about");
  return (
    <section className="container-edge mx-auto grid gap-6 py-12 md:grid-cols-2 md:gap-12 md:py-20">
      <div>
        <p className="text-eyebrow-soft text-ochre">{t("eyebrow")}</p>
        <h2 className="mt-3 text-giant">{t("title")}</h2>
      </div>
      <div className="max-w-prose space-y-4 text-base leading-relaxed text-ink/80 md:text-lg">
        <p>{t("p1")}</p>
        <p>{t("p2")}</p>
        <p>{t("p3")}</p>
      </div>
    </section>
  );
}
