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
const arrowClass = "grid shrink-0 place-items-center rounded-full border group-hover:border-accent group-hover:bg-accent group-hover:text-ink group-focus-visible:border-accent group-focus-visible:bg-accent group-focus-visible:text-ink group-active:bg-accent-glow";

function MainVenue({ href }: { href: string }) {
  const w = useWords();

  return (
    <NextLink href={href} prefetch={false}
      className="group relative isolate flex min-h-[clamp(10.5rem,46vw,13rem)] flex-col justify-between overflow-hidden rounded-sm bg-ink text-snow motion-safe:transition-transform motion-safe:active:scale-[0.99] sm:min-h-68 lg:col-span-3 lg:min-h-[clamp(23rem,30vw,32rem)] lg:rounded-md">
      <Photo src={main.photos[0]} alt="" fill
        sizes="(min-width: 64rem) max((min(100vw, 120rem) - 2 * min(4.5vw, 5rem)) * 0.6 - 0.4rem, clamp(34.5rem, 45vw, 48rem)), (min-width: 40rem) max(45.5vw - 0.125rem, 25.5rem), calc(100vw - 2 * max(1rem, 4.5vw))"
        className={`-z-20 ${photoClass}`} style={{ objectPosition: "65% 58%" }} />
      <div className="flex items-center justify-between gap-3 p-3 lg:p-6 xl:p-7">
        <MainVenueBadge />
        <span className={`${arrowClass} size-8 border-snow/50 bg-ink/75 lg:size-12`}>
          <ArrowUpRight aria-hidden className="size-5 lg:size-6" />
        </span>
      </div>
      <div className="relative flex flex-wrap items-end justify-between gap-2 px-3 pb-3 lg:gap-3 lg:px-6 lg:pb-6 xl:px-7 xl:pb-7">
        <span aria-hidden className="absolute inset-x-0 -top-24 bottom-0 -z-10 bg-linear-to-t from-ink via-ink/75 via-60% to-transparent" />
        <div>
          <h3 className="text-3xl lg:text-[clamp(2.25rem,4.5vw,5rem)]"><Name>{main.name}</Name></h3>
          <p className="mt-1 text-sm lg:text-base"><Name>{main.address}</Name></p>
        </div>
        <p className="flex flex-col items-center gap-1 text-sm font-medium lg:text-base">
          <span className="font-display text-3xl leading-tight font-normal text-accent lg:text-[clamp(2.25rem,4.5vw,5rem)]">{main.courts.length}</span>
          {w.fibaCourts}
        </p>
      </div>
    </NextLink>
  );
}

function VenueCard({ venue, href }: { venue: Venue; href: string }) {
  const w = useWords();

  return (
    <li>
      <NextLink href={href} prefetch={false}
        className="group flex h-full flex-col rounded-sm motion-safe:transition-transform motion-safe:active:scale-[0.98] max-lg:overflow-hidden max-lg:bg-ink max-lg:text-snow lg:block lg:rounded-md">
        <div className="relative isolate overflow-hidden bg-primary max-lg:min-h-14 max-lg:grow lg:aspect-[3/2] lg:rounded-md">
          <Photo src={venue.photos[0]} alt="" fill className={`-z-10 ${photoClass}`}
            sizes="(min-width: 64rem) calc((min(100vw, 120rem) - 2 * min(4.5vw, 5rem) - 3rem) / 4), (min-width: 40rem) calc(22.75vw - 0.1875rem), calc(50vw - max(1rem, 4.5vw) - 0.125rem)" />
          <span className="absolute top-1.5 left-1.5 rounded-xs bg-primary px-1.5 py-0.5 text-xs font-semibold text-snow lg:top-3 lg:left-3 lg:rounded-sm lg:px-2.5 lg:py-1 lg:text-sm">
            {venue.courts.length} {venue.courts.length === 1 ? w.court : w.courtsShort}
          </span>
        </div>
        <div className="@container flex items-center justify-between gap-1 max-lg:min-h-8 max-lg:px-2 max-lg:py-1.5 lg:mt-3">
          <h3 className="text-[clamp(0.9375rem,4vw,1.125rem)] max-lg:leading-tight sm:text-base lg:text-[clamp(1.125rem,1.85vw,2rem)]"><Name>{venue.name}</Name></h3>
          <span className={`${arrowClass} size-4 border-line-strong max-lg:border-0 max-lg:text-accent lg:size-7 xl:size-8 @max-[9rem]:hidden`}>
            <ArrowUpRight aria-hidden className="size-4 xl:size-5" />
          </span>
        </div>
        <p className="mt-1 hidden text-sm leading-snug text-balance text-ink/80 lg:block 2xl:text-base"><Name>{venue.address}</Name></p>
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
    <section className="bg-paper-warm py-7 lg:py-16">
      <div className="container-edge mx-auto grid gap-1 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
        <div className="self-center max-lg:mb-3 sm:col-span-2 max-lg:[&>h2]:text-[clamp(1.75rem,7.7vw,2.5rem)]">
          <p className="text-eyebrow-soft text-ochre">{t("eyebrow", VENUE_SUMMARY)}</p>
          <h2 className="text-giant">{t("title")}</h2>
          <p className="mt-2 text-sm leading-snug text-pretty text-ink/80 sm:text-base lg:mt-4 lg:max-w-md lg:text-lg lg:leading-relaxed">{t("subtitle", VENUE_SUMMARY)}</p>
          <Link href="/venues" className="press-button mt-6 max-lg:hidden">
            {c("viewAll")}<ArrowRight aria-hidden />
          </Link>
        </div>
        <MainVenue href={`${path}#${main.id}`} />
        <ul className="grid grid-cols-2 gap-1 lg:col-span-full lg:grid-cols-4 lg:gap-4">
          {others.map((venue) => (
            <VenueCard key={venue.id} venue={venue} href={`${path}#${venue.id}`} />
          ))}
          <li className="col-span-2 lg:hidden">
            <Link href="/venues" className="group flex h-full min-h-22 flex-col justify-between rounded-input bg-accent p-2.5 font-display text-lg leading-tight text-balance text-ink uppercase">
              <ArrowRight aria-hidden className="size-5 self-end transition-transform motion-safe:group-hover:translate-x-1" />
              {c("viewAll")}
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
