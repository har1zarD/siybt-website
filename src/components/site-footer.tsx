import Image from "next/image";
import { useWords } from "@/lib/words";
import { useLang } from "@/i18n/lang";
import { CONTACT, EVENT, LOGOS } from "@/lib/facts";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Name } from "@/components/name";

export function SiteFooter() {
  const t = useTranslations("footer");
  const nav = useTranslations("nav");

  const lang = useLang();
  const w = useWords();
  const links = [
    ["/tournament", "tournament"],
    ["/schedule", "schedule"],
    ["/venues", "venues"],
    ["/stay", "stay"],
    ["/teams", "teams"],
    // Hidden for now:
    // ["/family", "family"],
    // ["/sponsors", "sponsors"],
    ["/gallery", "gallery"],
    ["/contact", "contact"],
    ["/live", "live"],
    ["/results", "results"],
    ["/qr", "qr"],
  ] as const;

  return (
    <footer className="relative isolate bg-[var(--color-ink)] text-[var(--color-snow)] overflow-hidden">
      <div className="container-edge mx-auto pt-12 md:pt-16 pb-8 relative z-10">
        {/* columns */}
        <div className="grid gap-9 text-center sm:grid-cols-2 lg:grid-cols-12 lg:gap-6 lg:text-left xl:gap-10">
          <div className="sm:col-span-2 lg:col-span-4">
            <div className="text-eyebrow text-snow/75 flex flex-col items-center gap-5 lg:flex-row lg:gap-3"><Image src={LOGOS.crest} width={88} height={88} className="size-16 lg:size-13" sizes="(min-width: 1024px) 52px, 64px" alt={EVENT.name} />{EVENT.date[lang]}</div>
            <h2 className="mt-6 whitespace-pre-line font-display leading-tight text-[clamp(44px,4.6vw,76px)] [hyphens:none]" lang="en">{t("title")}</h2>
            <p className="mx-auto mt-5 max-w-md text-balance text-base lg:mx-0 text-snow/85 leading-relaxed">{t("lead", { teams: EVENT.teams, clubs: EVENT.clubs, countries: EVENT.countries })}</p>
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <div className="text-eyebrow text-snow/75">{t("navHeading")}</div>
            <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 font-display text-xl leading-tight sm:grid-cols-3 lg:block lg:space-y-2">
              {links.map(([h, k]) => (
                <li key={h}>
                  <Link href={h} prefetch={false} className="group inline-flex items-center gap-2 hover:text-[var(--color-accent)] transition-colors">
                    {nav(k)}
                    <span className="hidden h-px w-6 lg:inline-block origin-left scale-x-0 bg-[var(--color-accent)] transition-transform duration-300 group-hover:scale-x-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <div className="text-eyebrow text-snow/75">{t("contactHeading")}</div>
            <ul className="mt-6 space-y-3 text-sm text-snow/90">
              <li><a href={CONTACT.whatsappUrl} className="hover:text-accent">WhatsApp<br />{CONTACT.whatsapp}</a></li>
              <li><a href={CONTACT.phoneUrl} className="hover:text-accent">BiH<br />{CONTACT.phone}</a></li>
              <li><a href={`mailto:${CONTACT.email}`} className="wrap-anywhere hover:text-accent">{CONTACT.email.replace("@", "@\u200b")}</a></li>
              <li className="pt-2 text-snow/75"><Name>{CONTACT.name}</Name><br />{CONTACT.role[lang]} · {CONTACT.organization}</li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <div className="text-eyebrow text-snow/75">{t("followHeading")}</div>
            <ul className="mt-6 space-y-3 text-sm text-snow/90">
              <li><a href={CONTACT.instagram} className="hover:text-accent">Instagram</a></li>
              <li><a href={CONTACT.facebook} className="hover:text-accent">Facebook</a></li>
              <li><Image className="mx-auto lg:mx-0" src={LOGOS.bt} alt={CONTACT.organization} width={60} height={60} /></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center gap-4 border-t text-center border-white/10 pt-6 text-xs text-snow/75 md:flex-row md:items-center md:justify-between">
          <div>© {EVENT.year} <Name>{EVENT.name}</Name>. {t("rights")}</div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            {(["privacy", "terms"] as const).map((key) => (
              <a key={key} href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(t(key))}`}
                aria-label={`${t(key)} · ${w.enquire}`}
                className="hover:text-[var(--color-accent)]">{t(key)}</a>
            ))}
            <span className="text-snow/70">{t("madeIn")}</span>
          </div>
        </div>
      </div>

      {/* giant wordmark background */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex justify-center overflow-hidden leading-[0.78]">
        <span className="font-display text-[clamp(180px,30vw,520px)] tracking-[-0.04em] text-white opacity-[0.04] whitespace-nowrap">
          SARAJEVO WINTER
        </span>
      </div>
    </footer>
  );
}
