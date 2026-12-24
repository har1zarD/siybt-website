import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "bs"],
  defaultLocale: "en",
  localePrefix: { mode: "as-needed" },
  localeDetection: false,
  pathnames: {
    "/live": { en: "/live", bs: "/uzivo" },
    "/live/match/[id]": { en: "/live/match/[id]", bs: "/uzivo/utakmica/[id]" },
    "/live/team/[id]": { en: "/live/team/[id]", bs: "/uzivo/ekipa/[id]" },
    "/results": { en: "/results", bs: "/rezultati" },
    "/qr": "/qr",
    "/": "/",
    "/tournament": { en: "/tournament", bs: "/turnir" },
    "/teams": { en: "/teams", bs: "/ekipe" },
    "/schedule": { en: "/schedule", bs: "/raspored" },
    "/venues": { en: "/venues", bs: "/dvorane" },
    "/stay": { en: "/stay", bs: "/smjestaj" },
    "/family": { en: "/family", bs: "/family" },
    "/sponsors": { en: "/sponsors", bs: "/sponzori" },
    "/media": { en: "/media", bs: "/medija" },
    "/register": { en: "/register", bs: "/prijava" },
    "/contact": { en: "/contact", bs: "/kontakt" },
  },
});

export type AppPathname = keyof typeof routing.pathnames;
