"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HOTELS, PACKAGE, type Hotel } from "@/lib/facts";
import { usePhotoCarousel } from "./use-photo-carousel";
import { Star, ExternalLink, MapPin, Navigation, ChevronLeft, ChevronRight } from "lucide-react";

export function HotelsSection() {
  const t = useTranslations("hotels");
  return (
    <section className="bg-[var(--color-paper-warm)] py-24 md:py-32">
      <div className="container-edge mx-auto">
        <div className="grid gap-10 md:grid-cols-12 mb-14">
          <div className="md:col-span-5">
            <div className="text-eyebrow-soft text-[var(--color-accent)]/70">{t("eyebrow")}</div>
            <h2 className="mt-2 text-big text-[var(--color-ink)]">{t("title")}</h2>
          </div>
          <p className="md:col-span-7 md:pt-3 text-[var(--color-ink)]/70 leading-relaxed text-lg">
            {t("lead")}
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-2">
          {HOTELS.map((h, i) => (
            <HotelCard key={h.name} hotel={h} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function HotelCard({ hotel, index }: { hotel: Hotel; index: number }) {
  const t = useTranslations("hotels");
  const lang = useLocale() === "bs" ? "bs" : "en";
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${hotel.name}, ${hotel.address}, Sarajevo`)}`;
  const [ref, api] = usePhotoCarousel(5000 + index * 400);

  return (
    <article className="group relative overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-line-strong)] bg-[var(--color-snow)]">
      <div className="relative">
        <div ref={ref} className="overflow-hidden">
          <div className="flex">
            {hotel.images.map((photo) => (
              <div key={photo.src} className="relative aspect-[16/10] min-w-full">
                <Image
                  src={photo.src}
                  alt={`${hotel.name} · ${photo[lang]}`}
                  fill
                  sizes="(min-width: 1024px) calc(46vw - 20px), 90vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--color-ink)]/75 via-[var(--color-ink)]/15 to-transparent" />

        <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-snow)]/95 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink)]">
          <span className="sr-only">{hotel.stars} {lang === "bs" ? "zvjezdica" : "stars"}</span>
          {Array.from({ length: hotel.stars }).map((_, k) => (
            <Star key={k} className="h-3 w-3 fill-[var(--color-accent)] text-[var(--color-accent)]" />
          ))}
        </div>

        <div className="absolute top-4 right-4 font-mono text-[10px] tracking-[0.22em] text-[var(--color-snow)]/90">
          0{index + 1} / 0{HOTELS.length}
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-3xl text-[var(--color-snow)] leading-tight">{hotel.name}</h3>
            <div className="mt-1 inline-flex items-center gap-1.5 text-[var(--color-snow)]/85 text-xs">
              <MapPin className="h-3 w-3" /> {hotel.address}
            </div>
          </div>
          <div className="flex shrink-0 gap-1.5">
            <button
              onClick={() => api?.scrollPrev()}
              aria-label={lang === "bs" ? "Prethodna fotografija" : "Previous photo"}
              className="grid h-8 w-8 place-items-center rounded-[var(--radius-sm)] bg-[var(--color-snow)]/95 text-[var(--color-ink)] hover:bg-[var(--color-accent)] hover:text-[var(--color-ink)] transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => api?.scrollNext()}
              aria-label={lang === "bs" ? "Sljedeća fotografija" : "Next photo"}
              className="grid h-8 w-8 place-items-center rounded-[var(--radius-sm)] bg-[var(--color-snow)]/95 text-[var(--color-ink)] hover:bg-[var(--color-accent)] hover:text-[var(--color-ink)] transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="p-7">
        <p className="text-sm leading-relaxed text-[var(--color-ink)]/70">
          {PACKAGE.terms[lang]}{" "}
          <Link href="/contact" className="font-medium text-[var(--color-ink)] underline underline-offset-4">{PACKAGE.price[lang]}</Link>
        </p>

        <div className="mt-6">
          <div className="text-eyebrow text-[var(--color-ink)]/55 mb-2">{t("rooms")}</div>
          <div className="flex flex-wrap gap-1.5">
            {PACKAGE.nights.map((r) => (
              <span key={r} className="rounded-[2px] border border-[var(--color-line-strong)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--color-ink)]/75">
                {r} {lang === "bs" ? "noćenja" : "nights"}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <div className="text-eyebrow text-[var(--color-ink)]/55 mb-2">{t("amenities")}</div>
          <ul className="space-y-1.5">
            {PACKAGE.includes[lang].map((a) => (
              <li key={a} className="flex items-start gap-2 text-sm text-[var(--color-ink)]/80">
                <span className="mt-2 inline-block h-1 w-1 shrink-0 rounded-full bg-[var(--color-accent)]" />
                {a}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-2">
          <a
            href={hotel.url}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-ink)] px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-[var(--color-snow)] hover:bg-[var(--color-accent)] hover:text-[var(--color-ink)] transition-colors"
          >
            {t("visit")} <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href={directions}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-ink)] px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--color-snow)] transition-colors"
          >
            <Navigation className="h-3 w-3" /> {t("directions")}
          </a>
        </div>
      </div>
    </article>
  );
}
