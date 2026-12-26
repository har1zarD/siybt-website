import { useTranslations } from "next-intl";
import { Photo } from "@/components/photo";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight } from "lucide-react";

export function CtaBlock() {
  const t = useTranslations("ctaBlock");
  return (
    <section className="relative bg-accent text-ink">
      <div className="container-edge mx-auto py-12 md:py-20">
        <div className="md:w-[52%]">
          <p className="text-eyebrow">{t("eyebrow")}</p>
          <h2 className="mt-3 text-giant">{t("title")}</h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink/85 md:text-lg">{t("body")}</p>
          <Link href="/live" className="group mt-7 inline-flex min-h-12 items-center gap-4 rounded-input bg-ink px-7 py-4 text-sm font-semibold tracking-wider text-snow uppercase transition-colors hover:bg-snow hover:text-ink">
            {t("cta")}
            <ArrowUpRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
      <div className="relative aspect-3/2 md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:w-[42%]">
        <Photo src="/photos/player-scoreboard-back.webp" alt="" fill sizes="(min-width: 768px) 42vw, 100vw" style={{ objectPosition: "38% 50%" }} />
      </div>
    </section>
  );
}
