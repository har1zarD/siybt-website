import type { Lang } from "@/i18n/lang";
import { HOTELS, VENUES } from "@/lib/facts";
import { ALBUMS } from "@/lib/gallery";

/** Photos inside a post, by the number of the section they follow. The same in every language. */
export const POST_PHOTOS: Record<string, Record<number, string>> = {
  tournaments: { 1: "/photos/preseason25-everyone.webp", 2: "/photos/huddle-white.webp" },
  checklist: { 1: "/photos/preseason25-huddle.webp", 3: "/photos/winter26-bench.webp" },
  categories: { 1: "/photos/preseason25-feniks.webp" },
  format: { 1: "/photos/tipoff-close.webp" },
  courts: { 1: "/venues/hills1-a.webp", 3: "/venues/goran-cengic.webp" },
  travel: { 2: "/hotels/hollywood-exterior.webp", 3: "/hotels/hills-interior.webp" },
  parents: { 1: "/photos/shot-in-air.webp", 3: "/photos/city-sebilj.webp" },
};

/** Photos are named once, in the gallery, the halls and the hotels. */
export function captionOf(src: string, lang: Lang) {
  const shot = ALBUMS.flatMap((album) => album.shots).find((item) => item.src === src);
  if (shot) return shot[lang];
  const venue = VENUES.find((item) => item.photos.includes(src));
  if (venue) return venue.name;
  const hotel = HOTELS.find((item) => item.images.some((picture) => picture.src === src));
  const view = hotel?.images.find((picture) => picture.src === src);
  return hotel && view ? `${hotel.name} · ${view[lang]}` : "";
}
