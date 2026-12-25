import { EVENT } from "@/lib/facts";
import { HERO_IMAGES } from "@/lib/hero-images";
import { Photo } from "@/components/photo";
import type { ReactNode } from "react";

export type HeroVariant = keyof typeof HERO_IMAGES;

export function PageHero({
  eyebrow,
  title,
  lead,
  variant,
  index,
  meta,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  meta?: ReactNode;
  variant?: HeroVariant;
  index?: number;
}) {
  const img = variant ? HERO_IMAGES[variant] : null;
  const compact = variant === "contact" || variant === "register";

  return (
    <section className="relative isolate overflow-hidden bg-ink text-snow">
      {img && <Photo src={img} alt="" fill preload sizes="100vw" className="-z-20" style={{ objectPosition: "50% 40%" }} />}
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink/95 via-ink/60 to-ink/40" />
      <div className={`container-edge mx-auto flex flex-col justify-end gap-5 pt-28 pb-9 md:pt-32 md:pb-12 ${compact ? "" : "min-h-[clamp(20rem,47svh,34rem)]"}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 text-eyebrow">
          <div className="flex items-center gap-3">
            {index && <span className="text-accent">{String(index).padStart(2, "0")}</span>}
            <span className="h-px w-8 bg-white/60" />
            <span>{eyebrow}</span>
          </div>
          <span className="hidden md:inline">Sarajevo · {EVENT.dateNumeric}</span>
        </div>
        <div className="grid items-end gap-4 md:grid-cols-12 md:gap-8">
          <h1 className="animate-rise text-mega md:col-span-7">{title}</h1>
          <div className="max-w-lg md:col-span-5">
            <p className="text-base leading-relaxed text-snow md:text-lg">{lead}</p>
            {meta && <p className="mt-2 text-sm text-snow/85">{meta}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
