import { useTranslations } from "next-intl";
import { useLang } from "@/i18n/lang";
import { useWords } from "@/lib/words";
import { MapPin, Navigation } from "lucide-react";
import { Photo } from "@/components/photo";
import { EVENT, VENUES, type Venue } from "@/lib/facts";
import { PhotoCarousel } from "./photo-carousel";
import { directionsTo } from "@/lib/utils";
import { Name } from "@/components/name";

export function VenuesGallery() {
  return (
    <section className="container-edge mx-auto space-y-10 py-10 md:space-y-14 md:py-16">
      {VENUES.map((v, i) => (
        <VenueRow key={v.name} index={i} venue={v} />
      ))}
    </section>
  );
}

function VenueMedia({ index, venue }: { index: number; venue: Venue }) {
  const lang = useLang();
  const pictures = venue.photos.map((photo) => (
    <div key={photo} className="relative aspect-[16/10] min-w-full">
      <Photo src={photo} alt={venue.caption ? `${venue.name} · ${venue.caption[lang]}` : venue.name}
        fill sizes="(min-width: 1920px) 1000px, (min-width: 768px) 52vw, 91vw" />
    </div>
  ));
  return (
    <div className="relative overflow-hidden rounded-card border border-line-strong">
      {pictures.length > 1 ? <PhotoCarousel delay={4500} label={venue.name}>{pictures}</PhotoCarousel> : pictures}
      <div className="pointer-events-none absolute top-3 left-3 rounded-input bg-ink/85 px-3 py-2 font-mono text-xs tracking-wider text-snow">
        0{index + 1} / 0{VENUES.length}
      </div>
      {venue.caption && <p className="absolute bottom-3 left-3 rounded-input bg-ink/85 px-3 py-2 text-sm text-snow">{venue.caption[lang]}</p>}
    </div>
  );
}

function VenueRow({ index, venue }: { index: number; venue: Venue }) {
  const t = useTranslations("venuesPage");
  const w = useWords();
  const actionClass = "mt-6 inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-ink)] bg-[var(--color-ink)] px-5 py-3 text-sm font-medium uppercase tracking-wider text-[var(--color-snow)] hover:bg-transparent hover:text-[var(--color-ink)] transition-colors";

  return (
    <article className="grid items-center gap-5 md:grid-cols-12 md:gap-8">
      <div className="min-w-0 md:col-span-7">
        <VenueMedia index={index} venue={venue} />
      </div>

      <div className="md:col-span-5 md:pl-6">
        {venue.primary ? (
          <span className="mb-3 inline-block rounded-[2px] bg-[var(--color-accent)] px-2 py-1 text-xs font-medium uppercase tracking-wider text-[var(--color-ink)] align-middle">{t("primary")}</span>
        ) : null}
        <h3 className="text-[clamp(1.875rem,3vw,3.5rem)] leading-tight"><Name>{venue.name}</Name></h3>
        <dl className="mt-5 divide-y divide-[var(--color-line-strong)] border-y border-[var(--color-line-strong)] text-sm">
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
    <div className="flex items-baseline justify-between gap-4 py-3">
      <dt className="text-ink/75">{k}</dt>
      <dd className="text-right wrap-anywhere">{v}</dd>
    </div>
  );
}
