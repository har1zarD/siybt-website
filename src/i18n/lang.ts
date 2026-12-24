import { hasLocale, useLocale } from "next-intl";
import { routing } from "./routing";

export type Lang = (typeof routing.locales)[number];
/** One string in every language of the site. */
export type Text = Record<Lang, string>;

export const langOf = (locale: string): Lang => (hasLocale(routing.locales, locale) ? locale : routing.defaultLocale);
export const useLang = () => langOf(useLocale());
