import type { AppPathname } from "@/i18n/routing";
import type variants from "./image-variants.json";
import { phoneSizes } from "./photo-sizes";

export const POSTERS = {
  mobile: "/hero-poster-mobile.webp",
  desktop: "/hero-poster.webp",
} as const satisfies Record<string, keyof typeof variants>;

/** `sizes` of the phone poster. */
export const POSTER_SIZES = "max(100vw, 56.25lvh)";

export const HERO_IMAGES = {
  tournament: "/photos/tipoff-hills.webp",
  schedule: "/photos/layup-crowd.webp",
  venues: "/venues/hills1-a.webp",
  teams: "/photos/huddle-white.webp",
  family: "/photos/stands-hills.webp",
  stay: "/hotels/hills-exterior.webp",
  sponsors: "/photos/trophy-lift.webp",
  gallery: "/photos/ceremony-ksc.webp",
  blog: "/photos/spring25-timeout.webp",
  register: "/photos/team-girls-blue.webp",
  contact: "/photos/coach-back.webp",
  live: "/photos/rebound.webp",
  results: "/photos/celebration-court.webp",
} as const satisfies Record<string, keyof typeof variants>;

export type HeroVariant = keyof typeof HERO_IMAGES;

// Dark layers cover these photos, so phones do well with a smaller file.
const phone = (size: string) => `calc(${size} * 0.7)`;

/** The `sizes` of the photo on top of a page. */
export function heroSizes(variant: HeroVariant) {
  if (variant === "stay") return `(min-width: 48rem) 100vw, ${phone("100vw")}`;
  const ratio = variant === "live" ? 1 : 1.5;
  // Mobile padding, eyebrow and gaps, plus the wrapped heading and lead.
  const content = (lines: number, titles = 1, extra = 0) =>
    `(${12.625 + lines * 1.625 + extra}rem + max(2.5rem, 8.25vw) * ${titles * 1.25 + 0.08})`;
  if (variant === "contact") {
    const size = `max(100vw, ${content(2)} * 1.5)`;
    return `(min-width: 48rem) ${size}, ${phone(size)}`;
  }
  if (variant === "register") return `(min-width: 32rem) max(100vw, ${content(3)} * 1.5), ${phone(`max(100vw, ${content(5, 2)} * 1.5)`)}`;
  const height = variant === "schedule" ? content(2, 1, 3 + 5.0625)
    : variant === "family" ? content(4, 2)
    : variant === "sponsors" ? content(5)
    : content(variant === "venues" ? 4 : 3);
  return `(min-width: 48rem) max(100vw, clamp(20rem, 47svh, 34rem) * ${ratio}), ${phone(`max(100vw, ${height} * ${ratio}, clamp(20rem, 47svh, 34rem) * ${ratio})`)}`;
}

/** The photo on top of a page and its `sizes`: together they name the exact file that page will ask for. */
export function destinationImage(path: AppPathname) {
  if (path === "/") return matchMedia("(min-width: 768px)").matches ? { src: POSTERS.desktop, sizes: "100vw" } : { src: POSTERS.mobile, sizes: POSTER_SIZES };
  if (path === "/qr" || path.startsWith("/gallery/") || path.startsWith("/blog/")) return null;
  // src/components/live/heading.tsx
  if (path === "/results") return { src: HERO_IMAGES.results, sizes: phoneSizes("100vw") };
  if (path.startsWith("/live")) return { src: HERO_IMAGES.live, sizes: phoneSizes("100vw") };
  const variant = path.slice(1) as HeroVariant;
  return { src: HERO_IMAGES[variant], sizes: phoneSizes(heroSizes(variant)) };
}
