import type { Lang } from "@/i18n/lang";
import { CLUBS, COUNTRIES, CRESTS } from "./facts";

// The organiser announced clubs by country, without age divisions or team rosters.
export const ANNOUNCED_CLUBS = COUNTRIES.flatMap((country) =>
  CLUBS[country.code].map((name) => ({ name, country, crest: `/clubs/${CRESTS[name]}.webp` }))
);

export function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{Mark}/gu, "").replaceAll("đ", "d").trim();
}

export function findClubs(query: string, country: string, sort: string, locale: Lang) {
  const search = normalize(query);
  const clubs = ANNOUNCED_CLUBS.filter((club) =>
    (country === "all" || club.country.code === country) &&
    normalize(`${club.name} ${club.country[locale]}`).includes(search)
  );
  if (sort !== "announced") {
    const collator = new Intl.Collator(locale);
    clubs.sort((a, b) => collator.compare(a.name, b.name) * (sort === "asc" ? 1 : -1));
  }
  return clubs;
}
