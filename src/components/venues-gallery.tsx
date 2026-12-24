"use client";

import { useTranslations } from "next-intl";
import { useLang } from "@/i18n/lang";
import { useWords } from "@/lib/words";
import { ChevronLeft, ChevronRight, MapPin, Navigation } from "lucide-react";
import Image from "next/image";
import { EVENT, VENUES, type Venue } from "@/lib/facts";
import { usePhotoCarousel } from "./use-photo-carousel";
import { directionsTo } from "./venues-map";
import { Name } from "@/components/name";

export function VenuesGallery() {
  return (
    <section className="container-edge mx-auto pt-12 pb-16 md:pt-16 md:pb-32 space-y-14 md:space-y-20">
      {VENUES.map((v, i) => (
        <VenueRow key={v.name} index={i} venue={v} />
      ))}
    </section>
  );
}

function VenueMedia({ index, venue }: { index: number; venue: Venue }) {
  const lang = useLang();
  const w = useWords();
  const [ref, api] = usePhotoCarousel(4500);

  return (
    <div className="relative overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-line-strong)]">
      <div ref={ref} className="overflow-hidden">
        <div className="flex">
          {venue.photos.map((photo) => (
            <div key={photo} className="relative aspect-[16/10] min-w-full">
              <Image src={photo} alt={venue.caption ? `${venue.name}: ${venue.caption[lang]}` : venue.name} fill sizes="(min-width: 768px) 52vw, 90vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink)]/60 via-transparent to-transparent" />
            </div>
          ))}
        </div>
      </div>
      <div className="absolute inset-x-4 bottom-4 flex items-center justify-between">
        <div className="font-mono text-[10px] tracking-[0.22em] text-[var(--color-snow)]/85">0{index + 1} / 0{VENUES.length}</div>
        {venue.caption && <div className="text-xs text-[var(--color-snow)]">{venue.caption[lang]}</div>}
        {venue.photos.length > 1 && (
          <div className="flex gap-2">
            <button onClick={() => api?.scrollPrev()} aria-label={w.previousPhoto} className="grid h-9 w-9 place-items-center rounded-[var(--radius-sm)] bg-[var(--color-snow)] text-[var(--color-ink)]"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={() => api?.scrollNext()} aria-label={w.nextPhoto} className="grid h-9 w-9 place-items-center rounded-[var(--radius-sm)] bg-[var(--color-snow)] text-[var(--color-ink)]"><ChevronRight className="h-4 w-4" /></button>
          </div>
        )}
      </div>
    </div>
  );
}

function VenueRow({ index, venue }: { index: number; venue: Venue }) {
  const t = useTranslations("venuesPage");
  const w = useWords();
  const actionClass = "mt-6 inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-ink)] bg-[var(--color-ink)] px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-[var(--color-snow)] hover:bg-transparent hover:text-[var(--color-ink)] transition-colors";

  return (
    <article className="grid gap-10 md:grid-cols-12">
      <div className="md:col-span-7">
        <VenueMedia index={index} venue={venue} />
      </div>

      <div className="md:col-span-5 md:pl-6">
        {venue.primary ? (
          <span className="ml-2 inline-block rounded-[2px] bg-[var(--color-accent)] px-2 py-0.5 text-[9px] uppercase tracking-[0.18em] text-[var(--color-ink)] align-middle">{t("primary")}</span>
        ) : null}
        <h3 className="mt-4 text-big text-[var(--color-ink)]"><Name>{venue.name}</Name></h3>
        <dl className="mt-8 divide-y divide-[var(--color-line-strong)] border-y border-[var(--color-line-strong)] text-sm">
          <Row k={<span className="inline-flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> {t("address")}</span>} v={<Name>{venue.address}</Name>} />
          <Row k={w.coordinates} v={`${venue.lat}, ${venue.lng}`} />
          <Row k={w.courts} v={venue.primary ? `${venue.courts} FIBA` : venue.courts} />
          <Row k={w.gameLength} v={`${EVENT.quarters} × ${EVENT.quarterMinutes} min`} />
        </dl>
        <a href={directionsTo(venue)} target="_blank" rel="noreferrer noopener" className={actionClass}>
          <Navigation className="h-3.5 w-3.5" /> {t("directions")}
        </a>
      </div>
    </article>
  );
}

function Row({ k, v }: { k: React.ReactNode; v: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3.5">
      <dt className="text-[var(--color-ink)]/55">{k}</dt>
      <dd className="text-right">{v}</dd>
    </div>
  );
}
