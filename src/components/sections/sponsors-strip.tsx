import { useTranslations } from "next-intl";
import { Marquee } from "@/components/marquee";

export function SponsorsStrip() {
  const t = useTranslations("sponsorsSection");
  return (
    <section className="relative bg-[var(--color-paper)] pb-12 md:pb-20">
      <div className="container-edge mx-auto">
        <div className="grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <div className="text-eyebrow-soft text-ochre">{t("eyebrow")}</div>
            <h2 className="mt-2 text-big text-[var(--color-ink)]">{t("title")}</h2>
          </div>
          <div className="md:col-span-5 text-ink/80 text-lg leading-relaxed">{t("pitch")}</div>
        </div>
      </div>

      <div className="mt-8 border-y border-[var(--color-line-strong)] py-5">
        <Marquee items={t.raw("benefits")} speed="slow" />
      </div>
    </section>
  );
}
