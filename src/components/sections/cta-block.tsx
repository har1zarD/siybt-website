import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight } from "lucide-react";

export function CtaBlock() {
  const t = useTranslations("ctaBlock");
  return (
    <section className="bg-accent py-12 text-ink md:py-20">
      <div className="container-edge mx-auto flex flex-wrap items-end justify-between gap-7">
        <div className="max-w-4xl">
          <p className="text-eyebrow">{t("eyebrow")}</p>
          <h2 className="mt-3 text-giant">{t("title")}</h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink/85 md:text-lg">{t("body")}</p>
        </div>
        <Link href="/live" className="group inline-flex min-h-12 items-center gap-4 rounded-input bg-ink px-7 py-4 text-sm font-semibold tracking-wider text-snow uppercase transition-colors hover:bg-snow hover:text-ink">
          {t("cta")}
          <ArrowUpRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </section>
  );
}
