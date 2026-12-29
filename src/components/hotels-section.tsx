import { Photo } from "@/components/photo";
import { useWords } from "@/lib/words";
import { useLang } from "@/i18n/lang";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HOTELS, PACKAGE, type Hotel } from "@/lib/facts";
import { ArrowUpRight, Check, Star, ExternalLink, MapPin, Navigation } from "lucide-react";
import { Name } from "@/components/name";
import { PhotoCarousel } from "./photo-carousel";

export function HotelsSection() {
  const t = useTranslations("hotels");
  const lang = useLang();
  const w = useWords();

  return (
    <section className="container-edge mx-auto py-10 md:py-16">
      <div className="mb-6 grid items-end gap-3 md:mb-9 md:grid-cols-2 md:gap-8">
        <div>
          <p className="text-eyebrow-soft text-ochre">{t("eyebrow")}</p>
          <h2 className="text-big">{t("title")}</h2>
        </div>
        <p className="max-w-prose leading-relaxed text-ink/80 md:text-lg">{t("lead")}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {HOTELS.map((hotel, i) => <HotelCard key={hotel.id} hotel={hotel} index={i} />)}
      </div>

      <div className="mt-10 grid gap-7 border-t border-line-strong pt-8 lg:grid-cols-3 lg:gap-12">
        <div>
          <h3 className="text-2xl md:text-3xl">{t("rooms")}</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {PACKAGE.nights.map((n) => (
              <li key={n} className="rounded-input border border-line-strong bg-snow px-3 py-1.5 text-sm font-semibold">
                {n} {w.nights}
              </li>
            ))}
          </ul>
          <p className="mt-4 leading-relaxed text-ink/80">{PACKAGE.terms[lang]}</p>
          <Link href="/contact" className="phone-full mt-5 inline-flex min-h-12 items-center gap-3 rounded-input bg-accent px-5 font-semibold transition-colors hover:bg-accent-glow">
            {PACKAGE.price[lang]} <ArrowUpRight aria-hidden size={18} />
          </Link>
        </div>
        <div className="lg:col-span-2">
          <h3 className="text-2xl md:text-3xl">{t("amenities")}</h3>
          <ul className="mt-4 grid gap-x-8 gap-y-3 leading-relaxed text-ink/85 sm:grid-cols-2">
            {PACKAGE.includes[lang].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check aria-hidden className="mt-1 size-4 shrink-0 text-ochre" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function HotelCard({ hotel, index }: { hotel: Hotel; index: number }) {
  const t = useTranslations("hotels");
  const lang = useLang();
  const w = useWords();
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${hotel.name}, ${hotel.address}, Sarajevo`)}`;

  return (
    <article className="relative min-w-0 overflow-hidden rounded-card border border-line-strong bg-snow">
      <PhotoCarousel delay={5000 + index * 400} label={hotel.name}>
        {hotel.images.map((photo) => (
          <div key={photo.src} className="relative aspect-[16/9] min-w-full">
            <Photo src={photo.src} alt={`${hotel.name} · ${photo[lang]}`} fill
              sizes="(min-width: 1920px) 870px, (min-width: 1024px) 45vw, 91vw" />
          </div>
        ))}
      </PhotoCarousel>
      <div className="pointer-events-none absolute top-3 left-3 flex gap-1 rounded-input bg-ink/85 px-3 py-2 text-accent">
        <span className="sr-only">{hotel.stars} {w.stars}</span>
        {Array.from({ length: hotel.stars }, (_, i) => <Star key={i} aria-hidden className="size-3.5 fill-current" />)}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-5 p-5 md:p-6">
        <div>
          <h3 className="text-3xl leading-tight"><Name>{hotel.name}</Name></h3>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-ink/80">
            <MapPin aria-hidden className="size-4 shrink-0" /> <Name>{hotel.address}</Name>
          </p>
        </div>
        <div className="flex w-full flex-wrap gap-2 text-sm font-semibold sm:w-auto">
          <a href={hotel.url} target="_blank" rel="noreferrer noopener"
            className="phone-full inline-flex min-h-11 items-center gap-2 rounded-input bg-ink px-4 text-snow transition-colors hover:bg-accent hover:text-ink">
            {t("visit")} <ExternalLink aria-hidden size={16} />
          </a>
          <a href={directions} target="_blank" rel="noreferrer noopener"
            className="phone-full inline-flex min-h-11 items-center gap-2 rounded-input border border-line-strong px-4 transition-colors hover:bg-ink hover:text-snow">
            <Navigation aria-hidden size={16} /> {t("directions")}
          </a>
        </div>
      </div>
    </article>
  );
}
