import { getImageProps } from "next/image";
import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { useLang } from "@/i18n/lang";
import { Link } from "@/i18n/navigation";
import { EVENT, CATEGORIES } from "@/lib/facts";
import { POSTERS } from "@/lib/hero-images";
import previews from "@/lib/image-previews.json";
import { LiveHero } from "@/components/live/hero";
import { Countdown } from "@/components/countdown";
import { MotionProvider } from "@/components/motion-provider";

const poster = {
  desktop: getImageProps({ src: POSTERS.desktop, alt: "", width: 1600, height: 900, sizes: "100vw" }).props.srcSet,
  mobile: getImageProps({ src: POSTERS.mobile, alt: "", width: 720, height: 1280, sizes: "100vw", loading: "eager", fetchPriority: "high" }).props,
};

export function Hero({ initialLive }: { initialLive: boolean }) {
  const t = useTranslations("hero");
  const lang = useLang();

  return (
    <section className="relative isolate overflow-hidden bg-ink text-snow">
      <MotionProvider className="absolute inset-0 -z-20">
        <picture
          className="absolute inset-0 bg-cover bg-center [background-image:var(--mobile)] md:[background-image:var(--desktop)]"
          style={{
            "--mobile": `url(${previews[POSTERS.mobile]})`,
            "--desktop": `url(${previews[POSTERS.desktop]})`,
          } as CSSProperties}
        >
          <source media="(min-width: 768px)" srcSet={poster.desktop} sizes="100vw" />
          <img {...poster.mobile} alt="" className="absolute inset-0 size-full object-cover" />
        </picture>
        <video aria-hidden muted loop playsInline preload="none" className="relative size-full object-cover opacity-0 transition-opacity duration-300 data-playing:opacity-100">
          <source src="/hero-mobile-v2.mp4" type="video/mp4" media="(max-width: 767px)" />
          <source src="/hero-v2.mp4" type="video/mp4" />
        </video>
      </MotionProvider>
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/65 to-ink/25" />

      <div className="container-edge mx-auto flex min-h-svh flex-col justify-between gap-10 pt-28 pb-8 md:pt-32 md:pb-10">
        <div className="flex items-center justify-between gap-3 text-eyebrow text-snow/90">
          <span className="flex items-center gap-3 text-accent">
            <span aria-hidden className="size-2 shrink-0 bg-accent" />
            {EVENT.date[lang]} · Sarajevo
          </span>
          <span className="hidden md:inline">N 43°51′ · E 18°25′</span>
        </div>

        <div className="flex flex-col gap-7 md:gap-9">
          <h1 className="animate-rise">
            <span lang="en" className="block text-[min(13.2vw,76px)] md:text-[clamp(64px,min(9.6vw,19svh),172px)]">{EVENT.name}</span>{" "}
            <span className="mt-2 block text-[min(6.8vw,40px)] leading-tight text-balance text-accent md:text-[clamp(32px,min(4.7vw,9.3svh),84px)]">{EVENT.title[lang]}</span>
          </h1>

          <div className="grid items-center gap-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
            <p className="max-w-md text-base leading-relaxed md:text-lg">{t("subheadline", { teams: EVENT.teams, countries: EVENT.countries, categories: CATEGORIES.length })}</p>
            <LiveHero initialLive={initialLive}><Countdown /></LiveHero>
            <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-1 lg:justify-end">
              <Link href="/live" className="inline-flex min-h-12 items-center rounded-input bg-accent px-6 text-sm font-semibold tracking-wider text-ink uppercase transition-colors hover:bg-accent-glow">
                {t("ctaPrimary")}
              </Link>
              <Link href="/schedule" className="inline-flex min-h-12 items-center rounded-input border border-white/60 bg-ink/35 px-5 text-sm font-semibold tracking-wider uppercase transition-colors hover:bg-snow hover:text-ink">
                {t("ctaGhost")}
              </Link>
            </div>
          </div>
        </div>

        <p className="hidden text-eyebrow text-snow/85 md:block">{t("tagline")}</p>
      </div>
    </section>
  );
}
