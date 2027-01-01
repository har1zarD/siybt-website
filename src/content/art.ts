import type { Lang, Text } from "@/i18n/lang";
import { HOTELS, VENUES } from "@/lib/facts";
import { ALBUMS } from "@/lib/gallery";

export type Fact = { value: string; label: Text };
/** Pictures and numbers of a post, the same in every language. */
export type Art = {
  /** What stays in view when the first photo is cropped. */
  position?: string;
  facts: Fact[];
  /** Photos in the text, by the number of the section they follow. */
  photos: Record<number, string>;
};

const label = (en: string, bs: string, tr: string): Text => ({ en, bs, tr });

export const ART: Record<string, Art> = {
  tournaments: {
    position: "50% 30%",
    facts: [
      { value: "2023", label: label("first tournament", "prvi turnir", "ilk turnuva") },
      { value: "6", label: label("tournaments so far", "turnira do sada", "turnuva tamamlandı") },
      { value: "37", label: label("clubs in January 2027", "klubova u januaru 2027.", "kulüp, Ocak 2027") },
      { value: "14", label: label("countries", "zemalja", "ülke") },
    ],
    photos: { 1: "/photos/preseason25-everyone.webp", 2: "/photos/huddle-white.webp" },
  },
  choose: {
    position: "50% 50%",
    facts: [
      { value: "7", label: label("questions for the organiser", "pitanja za organizatora", "soru, organizatöre") },
      { value: "4", label: label("games at least", "utakmice najmanje", "maç en az") },
      { value: "3 h", label: label("at least between two games", "najmanje između dvije utakmice", "iki maç arası en az") },
      { value: "14", label: label("countries in Sarajevo", "zemalja u Sarajevu", "ülke Saraybosna'da") },
    ],
    photos: { 1: "/photos/winter26-two-teams.webp", 2: "/photos/winter26-block.webp", 5: "/photos/player-scoreboard-back.webp" },
  },
  checklist: {
    position: "50% 60%",
    facts: [
      { value: "6", label: label("weeks before: start", "sedmica prije: početak priprema", "hafta önce hazırlık başlar") },
      { value: "12", label: label("athletes at least", "sportista najmanje", "sporcu en az") },
      { value: "4", label: label("games at least", "utakmice najmanje", "maç en az") },
      { value: "3 h", label: label("at least between two games", "najmanje između dvije utakmice", "iki maç arası en az") },
    ],
    photos: { 0: "/photos/preseason25-huddle.webp", 2: "/photos/coach-back.webp", 3: "/photos/winter26-bench.webp" },
  },
  categories: {
    position: "50% 35%",
    facts: [
      { value: "13", label: label("categories", "kategorija", "kategori") },
      { value: "U11–U18", label: label("age groups", "uzrasti", "yaş grupları") },
      { value: "2009–2016", label: label("birth years", "godišta", "doğum yılları") },
      { value: "79", label: label("teams", "ekipa", "takım") },
    ],
    photos: { 0: "/photos/preseason25-feniks.webp", 2: "/photos/winter26-dribble.webp" },
  },
  format: {
    position: "50% 25%",
    facts: [
      { value: "5", label: label("formats", "formata", "format") },
      { value: "4", label: label("games at least", "utakmice najmanje", "maç en az") },
      { value: "4 × 10", label: label("minutes a game", "minuta po utakmici", "dakika bir maç") },
      { value: "158", label: label("games in four days", "utakmica u četiri dana", "maç, dört günde") },
    ],
    photos: { 1: "/photos/tipoff-close.webp", 3: "/photos/preseason25-drive.webp" },
  },
  courts: {
    facts: [
      { value: "8", label: label("courts", "terena", "saha") },
      { value: "5", label: label("locations", "lokacija", "konum") },
      { value: "3", label: label("courts at Hotel Hills", "terena u hotelu Hills", "saha Hotel Hills'te") },
      { value: "158", label: label("games", "utakmica", "maç") },
    ],
    photos: { 1: "/venues/hills1-a.webp", 2: "/venues/malak-1.webp", 3: "/venues/goran-cengic.webp" },
  },
  travel: {
    facts: [
      { value: "1.5 km", label: label("airport to Hotel Hills", "od aerodroma do hotela Hills", "havalimanından Hotel Hills'e") },
      { value: "2–4", label: label("nights", "noćenja", "gece") },
      { value: "3", label: label("meals a day", "obroka dnevno", "öğün, her gün") },
      { value: "16:00", label: label("first games on Thursday", "prve utakmice u četvrtak", "perşembe ilk maçlar") },
    ],
    photos: { 0: "/hotels/hills-view.webp", 2: "/hotels/hollywood-exterior.webp", 3: "/hotels/hills-interior.webp" },
  },
  parents: {
    position: "50% 45%",
    facts: [
      { value: "4", label: label("days of basketball", "dana košarke", "gün basketbol") },
      { value: "4", label: label("games at least", "utakmice najmanje", "maç en az") },
      { value: "3", label: label("courts streamed live", "terena s prijenosom uživo", "sahadan canlı yayın") },
      { value: "3 h", label: label("at least between two games", "najmanje između dvije utakmice", "iki maç arası en az") },
    ],
    photos: { 0: "/photos/winter25-shot.webp", 2: "/hotels/hills-room.webp", 3: "/photos/city-sebilj.webp" },
  },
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
