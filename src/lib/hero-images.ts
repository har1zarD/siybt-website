import type { AppPathname } from "@/i18n/routing";
import type variants from "./image-variants.json";

export const POSTERS = {
  mobile: "/hero-poster-mobile.webp",
  desktop: "/hero-poster.webp",
} as const satisfies Record<string, keyof typeof variants>;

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

export function destinationImage(path: AppPathname) {
  if (path === "/") return matchMedia("(min-width: 768px)").matches ? POSTERS.desktop : POSTERS.mobile;
  if (path === "/qr" || path.startsWith("/gallery/") || path.startsWith("/blog/")) return null;
  if (path.startsWith("/live/")) return HERO_IMAGES.live;
  return HERO_IMAGES[path.slice(1) as keyof typeof HERO_IMAGES];
}
