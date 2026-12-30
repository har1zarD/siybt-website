import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "bs", "tr"],
  defaultLocale: "en",
  localePrefix: { mode: "as-needed" },
  localeDetection: false,
  localeCookie: false,
  pathnames: {
    "/live": { en: "/live", bs: "/uzivo", tr: "/canli" },
    "/live/match/[id]": { en: "/live/match/[id]", bs: "/uzivo/utakmica/[id]", tr: "/canli/mac/[id]" },
    "/live/team/[id]": { en: "/live/team/[id]", bs: "/uzivo/ekipa/[id]", tr: "/canli/takim/[id]" },
    "/results": { en: "/results", bs: "/rezultati", tr: "/sonuclar" },
    "/qr": "/qr",
    "/": "/",
    "/tournament": { en: "/tournament", bs: "/turnir", tr: "/turnuva" },
    "/teams": { en: "/teams", bs: "/ekipe", tr: "/takimlar" },
    "/schedule": { en: "/schedule", bs: "/raspored", tr: "/program" },
    "/venues": { en: "/venues", bs: "/dvorane", tr: "/salonlar" },
    "/stay": { en: "/stay", bs: "/smjestaj", tr: "/konaklama" },
    "/family": { en: "/family", bs: "/family", tr: "/aileler" },
    "/sponsors": { en: "/sponsors", bs: "/sponzori", tr: "/sponsorlar" },
    "/gallery": { en: "/gallery", bs: "/galerija", tr: "/galeri" },
    "/gallery/[album]": { en: "/gallery/[album]", bs: "/galerija/[album]", tr: "/galeri/[album]" },
    "/blog": "/blog",
    "/blog/[slug]": "/blog/[slug]",
    "/register": { en: "/register", bs: "/prijava", tr: "/kayit" },
    "/contact": { en: "/contact", bs: "/kontakt", tr: "/iletisim" },
  },
});

export type AppPathname = keyof typeof routing.pathnames;
