"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { RevealStagger, RevealItem } from "@/components/reveal";
import { Building2, Radio, Tv, Hotel, Heart, Handshake } from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS = {
  venues: Building2,
  stream: Radio,
  tv: Tv,
  hotel: Hotel,
  family: Heart,
  sponsors: Handshake,
} as const;

const CELLS: Array<{ k: keyof typeof ICONS; cls: string; tone?: "accent" | "ink" | "paper"; image?: string }> = [
  {
    k: "venues",
    cls: "md:col-span-7 md:row-span-2",
    tone: "ink",
    image: "/photos/court-hills-wide.jpg",
  },
  { k: "stream", cls: "md:col-span-5", tone: "ink", image: "/highlights/courtside-camera.jpg" },
  { k: "tv", cls: "md:col-span-3", tone: "paper" },
  { k: "hotel", cls: "md:col-span-2", tone: "paper" },
  {
    k: "family",
    cls: "md:col-span-5 md:row-span-2",
    tone: "accent",
    image: "/highlights/parent-child-stands.jpg",
  },
  { k: "sponsors", cls: "md:col-span-7 md:row-span-2", tone: "ink", image: "/highlights/trophy-confetti.jpg" },
];

export function Bento() {
  const t = useTranslations("bento");
  return (
    <section className="container-edge relative mx-auto py-20 md:py-40">
      <div>
        <div className="text-eyebrow-soft text-[var(--color-accent)]/70">{t("eyebrow")}</div>
        <h2 className="mt-2 text-giant text-[var(--color-ink)]">{t("title")}</h2>
      </div>

      <RevealStagger className="mt-10 md:mt-16 grid auto-rows-[180px] grid-cols-1 gap-3 md:grid-cols-12 md:auto-rows-[160px]">
        {CELLS.map(({ k, cls, tone, image }) => {
          const Icon = ICONS[k];
          const toneCls =
            tone === "accent"
              ? "bg-[var(--color-accent)] text-[var(--color-ink)]"
              : tone === "ink"
              ? "bg-[var(--color-ink)] text-[var(--color-snow)]"
              : "bg-[var(--color-snow)] text-[var(--color-ink)]";
          return (
            <RevealItem key={k} className={cls}>
              <article
                className={cn(
                  "group relative h-full w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-line)] p-6 md:p-8 transition-transform duration-500 hover:-translate-y-1.5",
                  (k === "hotel" || k === "tv") && "md:max-lg:p-4 lg:max-xl:px-5",
                  toneCls
                )}
              >
                {image ? (
                  <>
                    <Image
                      alt="" fill src={image} sizes="(max-width: 767px) 90vw, 54vw"
                      className="object-cover opacity-90 transition-opacity duration-700 group-hover:opacity-100"
                    />
                    <div
                      aria-hidden
                      className={cn(
                        "absolute inset-0",
                        tone === "accent"
                          ? "bg-gradient-to-t from-[var(--color-ink)] via-[var(--color-ink)]/45 to-transparent"
                          : "bg-gradient-to-t from-[var(--color-ink)] via-[var(--color-ink)]/45 to-transparent"
                      )}
                    />
                  </>
                ) : null}
                <div className="relative flex h-full flex-col justify-between">
                  <Icon className="h-6 w-6 opacity-80" />
                  <div>
                    <h3 className="text-2xl lg:text-3xl font-display tracking-tight">{t(`items.${k}.title`)}</h3>
                    <p className="mt-3 text-sm leading-relaxed opacity-75 max-w-md">{t(`items.${k}.body`)}</p>
                  </div>
                </div>
                <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[var(--color-accent)] transition-transform duration-500 group-hover:scale-x-100" />
              </article>
            </RevealItem>
          );
        })}
      </RevealStagger>
    </section>
  );
}
