import type { Lang, Text } from "@/i18n/lang";
import { HOTELS, VENUES } from "@/lib/facts";
import { ALBUMS } from "@/lib/gallery";

/** How a category gets from its groups to the last game. Drawn in src/components/blog/bracket.tsx. */
export type BracketKind = "five" | "ownFinals" | "sameRank" | "semifinals" | "four";
export type Fact = { value: string; label: Text };
/** Pictures of a post, the same in every language. `sections` follows the order of the headings in the text. */
export type Art = {
  /** What stays in view when the first photo is cropped. */
  position?: string;
  facts: Fact[];
  sections: { photo?: string; bracket?: BracketKind }[];
};

const label = (en: string, bs: string, tr: string): Text => ({ en, bs, tr });
const photo = (name: string) => ({ photo: `/photos/${name}.webp` });
const place = (path: string) => ({ photo: `/${path}.webp` });

export const ART: Record<string, Art> = {
  tournaments: {
    position: "50% 30%",
    facts: [
      { value: "2023", label: label("first tournament", "prvi turnir", "ilk turnuva") },
      { value: "6", label: label("tournaments so far", "turnira do sada", "turnuva tamamlandı") },
      { value: "37", label: label("clubs in January 2027", "klubova u januaru 2027.", "kulüp, Ocak 2027") },
      { value: "14", label: label("countries", "zemalja", "ülke") },
    ],
    sections: [photo("opening-hills"), photo("preseason25-everyone"), photo("huddle-white"), photo("spring25-timeout")],
  },
  checklist: {
    position: "50% 60%",
    facts: [
      { value: "6", label: label("weeks before: start", "sedmica prije: početak priprema", "hafta önce hazırlık başlar") },
      { value: "12", label: label("athletes at least", "sportista najmanje", "sporcu en az") },
      { value: "4", label: label("games at least", "utakmice najmanje", "maç en az") },
      { value: "3 h", label: label("at least between two games", "najmanje između dvije utakmice", "iki maç arası en az") },
    ],
    sections: [photo("preseason25-huddle"), photo("spring25-bench"), photo("coach-back"), photo("winter26-bench"), photo("tipoff-hills")],
  },
  categories: {
    position: "50% 35%",
    facts: [
      { value: "13", label: label("categories", "kategorija", "kategori") },
      { value: "U11–U18", label: label("age groups", "uzrasti", "yaş grupları") },
      { value: "2009–2016", label: label("birth years", "godišta", "doğum yılları") },
      { value: "79", label: label("teams", "ekipa", "takım") },
    ],
    sections: [photo("preseason25-feniks"), photo("huddle-girls-red"), photo("winter26-dribble"), photo("player-scoreboard-back")],
  },
  format: {
    position: "50% 25%",
    facts: [
      { value: "5", label: label("formats", "formata", "format") },
      { value: "4", label: label("games at least", "utakmice najmanje", "maç en az") },
      { value: "4 × 10", label: label("minutes a game", "minuta po utakmici", "dakika bir maç") },
      { value: "158", label: label("games in four days", "utakmica u četiri dana", "maç, dört günde") },
    ],
    sections: [{ bracket: "five" }, { bracket: "ownFinals" }, { bracket: "sameRank" }, { bracket: "semifinals" }, { bracket: "four" },
      photo("preseason25-drive"), photo("tipoff-close"), photo("layup-crowd")],
  },
  courts: {
    facts: [
      { value: "9", label: label("courts", "terena", "saha") },
      { value: "6", label: label("locations", "lokacija", "konum") },
      { value: "3", label: label("courts at Hotel Hills", "terena u hotelu Hills", "saha Hotel Hills'te") },
      { value: "158", label: label("games", "utakmica", "maç") },
    ],
    sections: [photo("ceremony-ksc"), place("venues/hills1-a"), place("venues/malak-1"), place("venues/goran-cengic"), photo("winter26-layup")],
  },
  travel: {
    facts: [
      { value: "1.5 km", label: label("airport to Hotel Hills", "od aerodroma do hotela Hills", "havalimanından Hotel Hills'e") },
      { value: "2–4", label: label("nights", "noćenja", "gece") },
      { value: "3", label: label("meals a day", "obroka dnevno", "öğün, her gün") },
      { value: "16:00", label: label("first games on Thursday", "prve utakmice u četvrtak", "perşembe ilk maçlar") },
    ],
    sections: [place("hotels/hills-view"), photo("flags-hills"), place("hotels/hollywood-exterior"), place("hotels/hills-interior"), photo("opening-hills")],
  },
  parents: {
    position: "50% 45%",
    facts: [
      { value: "4", label: label("days of basketball", "dana košarke", "gün basketbol") },
      { value: "4", label: label("games at least", "utakmice najmanje", "maç en az") },
      { value: "3", label: label("courts streamed live", "terena s prijenosom uživo", "sahadan canlı yayın") },
      { value: "3 h", label: label("at least between two games", "najmanje između dvije utakmice", "iki maç arası en az") },
    ],
    sections: [photo("winter25-shot"), photo("shot-in-air"), place("hotels/hills-room"), photo("city-sebilj"), photo("celebration-court")],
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
