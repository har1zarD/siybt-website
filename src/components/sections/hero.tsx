"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useLang } from "@/i18n/lang";
import { useRef } from "react";
import { getImageProps } from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Magnetic } from "@/components/magnetic";
import { EVENT, CATEGORIES } from "@/lib/facts";
import { LiveHero } from "@/components/live/hero";
import { Countdown } from "@/components/countdown";
import { SplitWord } from "@/components/reveal";

const poster = {
  desktop: getImageProps({ src: "/hero-poster.jpg", alt: "", width: 1600, height: 900, sizes: "100vw" }).props.srcSet,
  mobile: getImageProps({ src: "/hero-poster-mobile.jpg", alt: "", width: 720, height: 1280, sizes: "100vw" }).props,
};

export function Hero({ initialLive }: { initialLive: boolean }) {
  const t = useTranslations("hero");
  const lang = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);

  return (
    <section ref={ref} className="relative min-h-svh w-full overflow-hidden bg-[var(--color-ink)] text-[var(--color-snow)]">
      <motion.div style={{ y, scale }} className="absolute inset-0">
        {/* The still frame is in the first HTML, so it paints before any script or video. */}
        <picture>
          <source media="(min-width: 768px)" srcSet={poster.desktop} sizes="100vw" />
          <img {...poster.mobile} alt="" fetchPriority="high" decoding="sync" className="absolute inset-0 h-full w-full object-cover" />
        </picture>
        <video data-loop muted loop playsInline preload="none" className="relative h-full w-full object-cover">
          <source src="/hero-mobile-v2.mp4" type="video/mp4" media="(max-width: 767px)" />
          <source src="/hero-v2.mp4" type="video/mp4" />
        </video>
      </motion.div>

      {/* gradient overlay */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.45), rgba(0,0,0,0.05) 40%, rgba(0,0,0,0.8)), linear-gradient(to right, rgba(0,0,0,0.4), rgba(0,0,0,0) 65%)",
        }}
      />
      {/* cold blue cast */}
      <div aria-hidden className="absolute inset-0 mix-blend-multiply" style={{ background: "linear-gradient(180deg, rgba(14,42,68,0.1), rgba(7,24,43,0.3))" }} />
      {/* gold headline over gold windows needs more contrast on phones */}
      <div aria-hidden className="absolute inset-0 bg-black/35 md:hidden" />
      {/* vignette */}
      <div aria-hidden className="absolute inset-0 vignette" />
      {/* grain */}
      <div aria-hidden className="absolute inset-0 grain" />
      {/* court grid */}
      <div aria-hidden className="absolute inset-0 grid-court opacity-[0.07]" />

      <motion.div style={{ opacity }} className="relative z-10 container-edge mx-auto flex min-h-svh flex-col justify-between pt-28 pb-8 md:pt-32 md:pb-10">
        <div className="flex items-center justify-between text-eyebrow text-[var(--color-snow)]/65">
          <span className="animate-rise flex items-center gap-3 text-[var(--color-accent)]">
            <span className="inline-block h-1.5 w-1.5 bg-[var(--color-accent)] animate-pulse-dot" />
            {EVENT.date[lang]} · Sarajevo
          </span>
          <span className="hidden md:inline">N 43°51′ · E 18°25′</span>
        </div>

        <div className="flex flex-col gap-8 md:gap-10">
          <h1 className="text-[var(--color-snow)]" aria-label={`${EVENT.name} · ${EVENT.title[lang]}`}>
            <span lang="en" className="block text-[min(13.2vw,76px)] md:text-[clamp(64px,min(9.6vw,19svh),172px)]"><SplitWord text={EVENT.name} /></span>{" "}
            <span className="mt-[0.08em] block text-[min(6.8vw,40px)] leading-[1.14] md:text-[clamp(32px,min(4.7vw,9.3svh),84px)] text-[var(--color-accent)]"><SplitWord text={EVENT.title[lang]} /></span>
          </h1>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            <p style={{ animationDelay: "0.35s" }} className="animate-rise max-w-md text-base leading-relaxed text-[var(--color-snow)]/85 md:text-lg lg:col-span-4">
              {t("subheadline", { teams: EVENT.teams, countries: EVENT.countries, categories: CATEGORIES.length })}
            </p>

            <div style={{ animationDelay: "0.45s" }} className="animate-rise lg:col-span-4">
              <LiveHero initialLive={initialLive}><Countdown tone="snow" /></LiveHero>
            </div>

            <div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
              <Magnetic>
                <Link
                  href="/live"
                  className="group inline-flex items-center gap-3 rounded-[var(--radius-sm)] border border-[var(--color-accent)] bg-[var(--color-accent)] px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)] hover:bg-transparent hover:text-[var(--color-accent)] transition-colors"
                >
                  {t("ctaPrimary")}
                </Link>
              </Magnetic>
              <Magnetic>
                <Link
                  href="/schedule"
                  className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-white/40 px-5 py-4 text-[11px] font-medium uppercase tracking-[0.2em] hover:bg-[var(--color-snow)] hover:text-[var(--color-ink)] transition-colors"
                >
                  {t("ctaGhost")}
                </Link>
              </Magnetic>
            </div>
          </div>
        </div>

        <p className="mt-8 hidden text-eyebrow text-[var(--color-snow)]/55 md:block">{t("tagline")}</p>
      </motion.div>
    </section>
  );
}
