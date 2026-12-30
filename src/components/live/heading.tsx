"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { CONTACT, EVENT } from "@/lib/facts";
import { phoneSizes } from "@/lib/photo-sizes";
import { HERO_IMAGES } from "@/lib/hero-images";
import { useCopy } from "./copy";
import { Name } from "@/components/name";

export function LiveHeading({ title, children, page }: {
  title: string; children?: ReactNode; page: "live" | "results" | "match" | "team";
}) {
  const t = useCopy();
  return (
    <section className="relative isolate overflow-hidden bg-ink text-snow">
      <Image src={page === "results" ? HERO_IMAGES.results : HERO_IMAGES.live} alt="" fill loading="eager" fetchPriority="high" sizes={phoneSizes("100vw")} className="-z-20 object-cover object-[50%_35%]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-ink/90 via-ink/70 to-ink/45" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-transparent to-ink/50" />
      <div className="container-edge mx-auto pb-7 pt-24 md:pb-8 md:pt-28">
        <div className="flex flex-wrap items-center justify-between gap-3 text-eyebrow">
          <span className="text-accent"><Name>{CONTACT.organization}</Name></span>
          <span className="hidden text-snow/85 md:inline">{EVENT.dateNumeric}</span>
        </div>
        <div className="my-5 flex flex-wrap items-end justify-between gap-4 md:my-7">
          <h1 className="text-giant" lang={page === "team" ? "en" : undefined}>{title}</h1>
          <p className="max-w-sm text-base leading-relaxed text-snow/90">{t.localTime}</p>
        </div>
        {children}
        <nav className="mt-6 -mb-3 flex flex-wrap gap-x-6 border-t border-white/25 pt-1.5 text-eyebrow md:gap-x-8">
          {([["/live", "live"], ["/results", "results"], ["/schedule", "schedule"]] as const).map(([path, key]) => (
            <Link key={key} href={path} aria-current={page === key ? "page" : undefined}
              className="inline-flex min-h-11 items-center transition-colors hover:text-accent aria-[current=page]:text-accent">{t[key]}</Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
