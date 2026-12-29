import NextLink from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useLang } from "@/i18n/lang";
import { getPathname, Link } from "@/i18n/navigation";
import { useWords } from "@/lib/words";
import { VENUES, VENUE_SUMMARY, type Venue } from "@/lib/facts";
import { MainVenueBadge } from "@/components/main-venue-badge";
import { Photo } from "@/components/photo";
import { Name } from "@/components/name";

const main = VENUES.find((venue) => venue.primary)!;
const others = VENUES.filter((venue) => venue !== main);
const photoClass = "motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-105";
const arrowClass = "grid shrink-0 place-items-center rounded-full border transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-ink group-focus-visible:border-accent group-focus-visible:bg-accent group-focus-visible:text-ink group-active:bg-accent-glow";

function MainVenue({ href }: { href: string }) {
  const w = useWords();

  return (
    <NextLink href={href} prefetch={false}
      className="group relative isolate flex min-h-72 flex-col justify-between overflow-hidden rounded-card bg-ink text-snow motion-safe:transition-transform motion-safe:active:scale-[0.99] sm:min-h-80 lg:col-span-3 lg:min-h-[clamp(23rem,30vw,32rem)]">
      <Photo src={main.photos[0]} alt="" fill
        sizes="(min-width: 64rem) max((min(100vw, 120rem) - 2 * min(4.5vw, 5rem)) * 0.6 - 0.4rem, clamp(34.5rem, 45vw, 48rem)), (min-width: 40rem) max(45.5vw - 0.5rem, 30rem), max(91vw, 27rem)"
        className={`-z-20 ${photoClass}`} style={{ objectPosition: "65% 58%" }} />
      <div className="flex items-center justify-between gap-3 p-4 lg:p-6 xl:p-7">
        <MainVenueBadge />
        <span className={`${arrowClass} size-10 border-snow/50 bg-ink/75 lg:size-12`}>
          <ArrowUpRight aria-hidden className="size-6" />
        </span>
      </div>
      <div className="relative flex flex-wrap items-end justify-between gap-3 px-4 pb-4 lg:px-6 lg:pb-6 xl:px-7 xl:pb-7">
        <span aria-hidden className="absolute inset-x-0 -top-24 bottom-0 -z-10 bg-linear-to-t from-ink via-ink/75 via-60% to-transparent" />
        <div>
          <h3 className="text-[clamp(2.25rem,4.5vw,5rem)]"><Name>{main.name}</Name></h3>
          <p className="mt-1 text-sm lg:text-base"><Name>{main.address}</Name></p>
        </div>
        <p className="flex flex-col items-center gap-1 text-sm font-medium lg:text-base">
          <span className="font-display text-[clamp(2.25rem,4.5vw,5rem)] leading-tight font-normal text-accent">{main.courts.length}</span>
          {w.fibaCourts}
        </p>
      </div>
    </NextLink>
  );
}

function VenueCard({ venue, href, wide }: { venue: Venue; href: string; wide: boolean }) {
  const w = useWords();

  return (
    <li className={wide ? "sm:col-span-3 lg:col-span-1" : "sm:col-span-2 lg:col-span-1"}>
      <NextLink href={href} prefetch={false}
        className="group block h-full rounded-card motion-safe:transition-transform motion-safe:active:scale-[0.98]">
        <div className="relative isolate aspect-[2/1] overflow-hidden rounded-card bg-primary sm:aspect-auto sm:h-40 lg:aspect-[3/2] lg:h-auto">
          <Photo src={venue.photos[0]} alt="" fill className={`-z-10 ${photoClass}`}
            sizes={`(min-width: 1920px) 340px, (min-width: 1024px) 18vw, (min-width: 640px) ${wide ? "45vw" : "30vw"}, 91vw`} />
          <span className="absolute top-3 left-3 rounded-input bg-primary px-2.5 py-1 text-sm font-semibold text-snow">
            {venue.courts.length} {venue.courts.length === 1 ? w.court : w.courtsShort}
          </span>
        </div>
        <div className="mt-3 flex items-center justify-between gap-1">
          <h3 className="text-2xl sm:text-xl lg:text-[clamp(1.125rem,1.85vw,2rem)]"><Name>{venue.name}</Name></h3>
          <span className={`${arrowClass} size-7 border-line-strong xl:size-8`}>
            <ArrowUpRight aria-hidden className="size-4 xl:size-5" />
          </span>
        </div>
        <p className="mt-1 text-sm leading-snug text-balance text-ink/80 2xl:text-base"><Name>{venue.address}</Name></p>
      </NextLink>
    </li>
  );
}

export function VenuesPreview() {
  const lang = useLang();
  const t = useTranslations("venuesSection");
  const c = useTranslations("common");
  const path = getPathname({ locale: lang, href: "/venues" });

  return (
    <section className="bg-paper-warm py-12 lg:py-16">
      <div className="container-edge mx-auto">
        <div className="grid gap-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5">
          <div className="self-center lg:col-span-2">
            <p className="text-eyebrow-soft text-ochre">{t("eyebrow", VENUE_SUMMARY)}</p>
            <h2 className="text-giant max-sm:text-[min(12vw,3.5rem)]">{t("title")}</h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-pretty text-ink/80 lg:text-lg">{t("subtitle", VENUE_SUMMARY)}</p>
            <Link href="/venues" className="press-button mt-6 max-sm:w-full">
              {c("viewAll")}<ArrowRight aria-hidden />
            </Link>
          </div>
          <MainVenue href={`${path}#${main.id}`} />
        </div>
        <ul className="mt-4 grid gap-x-4 gap-y-6 sm:grid-cols-6 lg:grid-cols-5">
          {others.map((venue, index) => (
            <VenueCard key={venue.id} venue={venue} href={`${path}#${venue.id}`} wide={index >= 3} />
          ))}
        </ul>
      </div>
    </section>
  );
}
