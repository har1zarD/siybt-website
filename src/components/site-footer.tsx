import Image from "next/image";
import { useWords } from "@/lib/words";
import { useLang } from "@/i18n/lang";
import { Newsletter } from "./enquiry-form";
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
    ["/family", "family"],
    ["/sponsors", "sponsors"],
    ["/register", "register"],
    ["/live", "live"],
    ["/results", "results"],
    ["/qr", "qr"],
  ] as const;

  return (
    <footer className="relative isolate bg-[var(--color-ink)] text-[var(--color-snow)] overflow-hidden">
      <div className="container-edge mx-auto pt-16 md:pt-24 pb-10 relative z-10">
        {/* columns */}
        <div className="grid gap-14 text-center md:grid-cols-12 md:gap-6 md:text-left lg:gap-12">
          <div className="md:col-span-5">
            <div className="text-eyebrow text-[var(--color-snow)]/55 flex flex-col items-center gap-5 md:flex-row md:gap-3"><Image src={LOGOS.crest} width={88} height={88} className="size-22 md:size-13" unoptimized alt={EVENT.name} />{EVENT.date[lang]}</div>
            <h2 className="mt-6 whitespace-pre-line font-display leading-[1.04] tracking-[-0.008em] text-[clamp(44px,4.6vw,76px)] [hyphens:none]" lang="en">{t("title")}</h2>
            <p className="mx-auto mt-8 max-w-md text-balance text-sm md:mx-0 text-[var(--color-snow)]/65 leading-relaxed">{t("lead", { teams: EVENT.teams, clubs: EVENT.clubs, countries: EVENT.countries })}</p>
            <Newsletter />
          </div>

          <div className="md:col-span-3">
            <div className="text-eyebrow text-[var(--color-snow)]/55">{t("navHeading")}</div>
            <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 font-display text-2xl leading-tight md:block md:space-y-2">
              {links.map(([h, k]) => (
                <li key={h}>
                  <Link href={h} className="group inline-flex items-center gap-2 hover:text-[var(--color-accent)] transition-colors">
                    {nav(k)}
                    <span className="hidden h-px w-6 lg:inline-block origin-left scale-x-0 bg-[var(--color-accent)] transition-transform duration-300 group-hover:scale-x-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <div className="text-eyebrow text-[var(--color-snow)]/55">{t("contactHeading")}</div>
            <ul className="mt-6 space-y-3 text-sm text-[var(--color-snow)]/75">
              <li><a href={CONTACT.whatsappUrl} className="hover:text-accent">WhatsApp<br />{CONTACT.whatsapp}</a></li>
              <li><a href={CONTACT.phoneUrl} className="hover:text-accent">BiH<br />{CONTACT.phone}</a></li>
              <li><a href={`mailto:${CONTACT.email}`} className="wrap-anywhere hover:text-accent">{CONTACT.email.replace("@", "@\u200b")}</a></li>
              <li className="pt-2 text-snow/55"><Name>{CONTACT.name}</Name><br />{CONTACT.role[lang]} · {CONTACT.organization}</li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <div className="text-eyebrow text-[var(--color-snow)]/55">{t("followHeading")}</div>
            <ul className="mt-6 space-y-3 text-sm text-[var(--color-snow)]/75">
              <li><a href={CONTACT.instagram} className="hover:text-accent">Instagram</a></li>
              <li><a href={CONTACT.facebook} className="hover:text-accent">Facebook</a></li>
              <li><Image className="mx-auto md:mx-0" src={LOGOS.bt} alt={CONTACT.organization} width={60} height={60} /></li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center gap-4 border-t text-center border-white/10 pt-6 text-xs text-[var(--color-snow)]/55 md:flex-row md:items-center md:justify-between">
          <div>© {EVENT.year} <Name>{EVENT.name}</Name>. {t("rights")}</div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            {(["privacy", "terms"] as const).map((key) => (
              <a key={key} href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(t(key))}`}
                aria-label={`${t(key)} · ${w.enquire}`}
                className="hover:text-[var(--color-accent)]">{t(key)}</a>
            ))}
            <span className="text-[var(--color-snow)]/40">{t("madeIn")}</span>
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
