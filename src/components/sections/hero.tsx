import { getImageProps } from "next/image";
import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { useLang } from "@/i18n/lang";
import { Link } from "@/i18n/navigation";
import { CATEGORIES, CONTACT, COUNTRIES, EVENT } from "@/lib/facts";
import { POSTERS, POSTER_SIZES } from "@/lib/hero-images";
import previews from "@/lib/image-previews.json";
import { Countdown } from "@/components/countdown";
import { MotionProvider } from "@/components/motion-provider";
import { MusicSwitch } from "@/components/music";
import { Name } from "@/components/name";

const poster = {
  desktop: getImageProps({ src: POSTERS.desktop, alt: "", width: 1600, height: 900, sizes: "100vw" }).props.srcSet,
  mobile: getImageProps({ src: POSTERS.mobile, alt: "", width: 720, height: 1280, sizes: POSTER_SIZES, loading: "eager", fetchPriority: "high" }).props,
};

export function Hero() {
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

      <div className="container-edge mx-auto flex min-h-svh flex-col justify-between gap-4 pt-[clamp(5.5rem,14svh,7rem)] pb-[clamp(0.75rem,2.5svh,1.25rem)] md:gap-10 md:pt-32 md:pb-10">
        <div className="flex items-center justify-between gap-3 text-eyebrow text-snow/90">
          <span className="flex items-center gap-2 text-accent max-md:text-[clamp(0.6875rem,3.25vw,0.75rem)] md:gap-3">
            <span aria-hidden className="size-2 shrink-0 bg-accent" />
            <span><Name>Sarajevo</Name> · {COUNTRIES[0][lang]}</span>
          </span>
          <span className="flex items-center gap-6">
            <span className="hidden md:inline">N 43°51′ · E 18°25′</span>
            <MusicSwitch />
          </span>
        </div>

        <div className="flex flex-col gap-[clamp(1rem,3svh,1.75rem)] md:gap-9">
          <h1 className="animate-rise">
            <span className="block text-[min(13.2vw,76px)] md:text-[clamp(64px,min(9.6vw,19svh),172px)]"><Name>{CONTACT.organization}</Name></span>{" "}
            <span className="flex items-center gap-3 font-mono text-[clamp(0.8125rem,3.6vw,1rem)] font-semibold tracking-[0.12em] text-snow md:mt-1 md:gap-4 md:text-[clamp(1rem,1.3vw,1.375rem)]">
              <span aria-hidden className="h-0.5 w-7 shrink-0 bg-accent md:w-10" />
              <Name>by {CONTACT.name}</Name>
            </span>{" "}
            <span className="mt-2 block text-[min(6.8vw,40px)] leading-tight text-balance text-accent md:text-[clamp(32px,min(4.7vw,9.3svh),84px)]">{t("title")}</span>
          </h1>

          <div className="grid items-center gap-[inherit] sm:grid-cols-2 md:gap-7 lg:grid-cols-3 lg:gap-10">
            <Link href="/tournament" className="group block max-w-md border-l-4 border-accent pl-4 md:pl-5">
              <span>
                <span className="block text-eyebrow text-accent">{t("current")}</span>
                <span className="mt-1 block font-display text-2xl leading-tight uppercase underline-offset-4 group-hover:underline md:text-3xl">{EVENT.title[lang]}</span>
                <span className="mt-1 block leading-snug">{EVENT.date[lang]}</span>
                <span className="mt-1 block text-sm leading-snug text-snow/85 max-md:hidden">{t("subheadline", { teams: EVENT.teams, countries: EVENT.countries, categories: CATEGORIES.length })}</span>
              </span>
            </Link>
            <Countdown />
            <div className="flex flex-wrap gap-2.5 sm:col-span-2 sm:gap-3 lg:col-span-1 lg:justify-end">
              <Link href="/live" className="press-button" data-tone="live" data-shine>
                <span aria-hidden className="live-dot" />{t("ctaPrimary")}
              </Link>
              <Link href="/schedule" className="press-button" data-shine>
                {t("ctaGhost")}<ArrowRight aria-hidden />
              </Link>
            </div>
          </div>
        </div>

        <p className="hidden text-eyebrow text-snow/85 md:block">{t("tagline")}</p>
      </div>
    </section>
  );
}
