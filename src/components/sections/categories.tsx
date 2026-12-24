"use client";

import { useTranslations } from "next-intl";
import { useLang } from "@/i18n/lang";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { CATEGORIES } from "@/lib/facts";

const IMAGES = [
  "layup-red", "rebound", "layup-crowd", "tipoff-hills", "coach-back", "shot-in-air",
  "celebration-red", "trophy-lift", "huddle-girls-red", "court-hills-wide", "stands-hills",
  "opening-hills", "flags-hills", "ceremony-ksc", "arena-ksc-wide", "huddle-girls-red",
];

export function Categories() {
  const t = useTranslations("categories");
  const lang = useLang();
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current || !trackRef.current) return;
    const section = sectionRef.current;
    const track = trackRef.current;
    const desktop = matchMedia("(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let disposed = false;
    let teardown: (() => void) | undefined;

    async function setup() {
      if (!desktop.matches) return;
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (disposed || !desktop.matches || teardown) return;
      gsap.registerPlugin(ScrollTrigger);
      const width = () => track.scrollWidth - section.clientWidth;
      const ctx = gsap.context(() => {
        gsap.to(track, {
          x: () => -width(),
          ease: "none",
          scrollTrigger: {
            trigger: section, start: "top top", end: () => `+=${width()}`,
            scrub: 0.6, pin: true, invalidateOnRefresh: true,
          },
        });
      }, section);
      teardown = () => ctx.revert();
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void setup();
    }, { rootMargin: "1200px" });
    const refresh = () => {
      teardown?.();
      teardown = undefined;
      void setup();
    };
    observer.observe(section);
    desktop.addEventListener("change", refresh);
    return () => {
      disposed = true;
      observer.disconnect();
      desktop.removeEventListener("change", refresh);
      teardown?.();
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative bg-[var(--color-ink)] text-[var(--color-snow)] overflow-hidden">
      <div className="container-edge mx-auto pt-16 md:pt-24">
        <div className="text-eyebrow-soft text-[var(--color-accent)]/70">{t("eyebrow")}</div>
        <h2 className="mt-2 text-giant whitespace-pre-line">{t("title")}</h2>
        <div className="mt-6 text-eyebrow text-[var(--color-snow)]/55 md:hidden">{t("drag")} →</div>
        <div className="mt-6 text-eyebrow text-[var(--color-snow)]/55 hidden md:block">- {t("drag")}</div>
      </div>

      {/* Mobile: native horizontal scroll with snap */}
      <div className="relative mt-12 md:hidden md:pointer-coarse:block md:motion-reduce:block">
        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-[5vw] pb-12 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map((c, i) => (
            <article
              key={c.code}
              className="relative aspect-[3/4] w-[80vw] shrink-0 snap-center overflow-hidden rounded-[var(--radius-md)] border border-white/10"
            >
              <Image fill alt="" src={`/photos/${IMAGES[i]}.jpg`} sizes="(max-width: 767px) 80vw, (max-width: 1023px) 44vw, 34vw"
                className="object-cover"
                style={{
                  filter: "grayscale(100%) brightness(0.6) contrast(1.1)",
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink)] via-transparent to-transparent" />
              <div className="relative z-10 flex h-full flex-col justify-between p-6">
                <div className="flex items-center justify-between text-eyebrow text-[var(--color-snow)]/65">
                  <span className="text-[var(--color-accent)]">{String(i + 1).padStart(2, "0")}</span>
                  <span>{c.year}</span>
                </div>
                <div>
                  <div className="font-mono text-[11px] tracking-[0.2em] text-[var(--color-snow)]/60">{c.code}</div>
                  <h3 className="mt-3 text-4xl font-display leading-[0.92]">{c.name[lang]}</h3>
                </div>
              </div>
            </article>
          ))}
          <div className="w-[5vw] shrink-0" aria-hidden />
        </div>
      </div>

      {/* Desktop: pinned horizontal scroll */}
      <div className="relative mt-12 h-[70vh] overflow-hidden hidden md:block md:pointer-coarse:hidden md:motion-reduce:hidden">
        <div ref={trackRef} className="absolute left-0 top-0 flex h-full items-stretch gap-6 pl-[5vw] pr-[5vw] will-change-transform">
          {CATEGORIES.map((c, i) => (
            <article
              key={c.code}
              className="relative h-full w-[60vw] md:w-[44vw] lg:w-[34vw] shrink-0 overflow-hidden rounded-[var(--radius-md)] border border-white/10 group"
            >
              <Image fill alt="" src={`/photos/${IMAGES[i]}.jpg`} sizes="(max-width: 767px) 80vw, (max-width: 1023px) 44vw, 34vw"
                className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                style={{
                  filter: "grayscale(100%) brightness(0.6) contrast(1.1)",
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink)] via-transparent to-transparent" />
              <div className="relative z-10 flex h-full flex-col justify-between p-7">
                <div className="flex items-center justify-between text-eyebrow text-[var(--color-snow)]/65">
                  <span className="text-[var(--color-accent)]">{String(i + 1).padStart(2, "0")}</span>
                  <span>{c.year}</span>
                </div>
                <div>
                  <div className="font-mono text-[11px] tracking-[0.2em] text-[var(--color-snow)]/60">{c.code}</div>
                  <h3 className="mt-3 text-5xl md:text-6xl font-display leading-[0.92]">{c.name[lang]}</h3>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
