"use client";

import { useState } from "react";
import { useLang } from "@/i18n/lang";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { FLAGS } from "@/components/flags";
import { Link } from "@/i18n/navigation";
import { ANNOUNCED_CLUBS } from "@/lib/data";
import { COUNTRIES } from "@/lib/facts";

export function ClubsWall() {
  const t = useTranslations("clubsWall");
  const lang = useLang();
  const [code, setCode] = useState<string | null>(null);
  const country = COUNTRIES.find((c) => c.code === code);
  const toggle = (next: string) => setCode((current) => (current === next ? null : next));

  return (
    <section className="relative overflow-hidden bg-[#e6eef6] text-[var(--color-ink)]">
      {/* On phones extra sky above the picture leaves room for the title. */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-[50vw] bg-[#06203c] md:hidden" />
      <div aria-hidden className="absolute inset-x-0 top-[44vw] h-[150vw] md:top-0 md:h-[66.7vw]">
        <Image src="/highlights/vijecnica-snow.jpg" alt="" fill sizes="(max-width: 767px) 225vw, 100vw" className="object-cover object-[78%_0%] md:object-top" />
        <div className="absolute inset-x-0 top-0 h-[14vw] bg-gradient-to-b from-[#06203c] to-transparent md:h-1/2 md:from-[var(--color-ink)]/70" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#e6eef6] to-transparent" />
      </div>

      <div className="container-edge relative mx-auto pb-16 pt-16 md:pb-32 md:pt-32">
        <div className="min-h-[112vw] md:min-h-[32vw]">
          <div className="text-eyebrow-soft text-[var(--color-accent)]">{t("eyebrow")}</div>
          <h2 className="mt-2 text-giant text-[var(--color-snow)] md:max-w-[48vw] md:text-[length:clamp(52px,6.8vw,132px)]!">{t("title")}</h2>
        </div>

        <div className="mt-10 grid grid-cols-7 gap-2 md:flex md:gap-3">
          {COUNTRIES.map((c) => {
            const Flag = FLAGS[c.code];
            const on = code === c.code;
            return (
              <button
                key={c.code}
                type="button"
                aria-label={c[lang]}
                aria-pressed={on}
                onClick={() => toggle(c.code)}
                className={`cursor-pointer rounded-[var(--radius-xs)] py-1.5 transition-opacity duration-300 md:w-14 ${code && !on ? "opacity-45 hover:opacity-100" : ""}`}
              >
                <Flag aria-hidden className="block w-full rounded-[var(--radius-xs)] shadow-[0_1px_5px_rgba(7,24,43,0.35)]" />
                <span className={`mt-1.5 block h-0.5 origin-left bg-[var(--color-ink)] transition-transform duration-300 ${on ? "scale-x-100" : "scale-x-0"}`} />
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className="mt-5 min-h-[11.5rem] md:min-h-[8rem]">
          <h3 className="font-display text-3xl leading-tight md:text-5xl">{country ? country[lang] : t("all")}</h3>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-[var(--color-ink)]/80">{country ? country.intro[lang] : t("subtitle")}</p>
        </div>

        <ul className="mt-10 grid grid-cols-4 gap-x-4 gap-y-7 md:grid-cols-9 md:gap-x-8 md:gap-y-12">
          {ANNOUNCED_CLUBS.map((club) => {
            const off = code !== null && code !== club.country.code;
            return (
              <li key={club.name}>
                <button
                  type="button"
                  title={club.name}
                  onClick={() => toggle(club.country.code)}
                  className={`relative block aspect-square w-full cursor-pointer transition-[opacity,transform] duration-500 ease-out ${off ? "scale-90 opacity-15" : "motion-safe:hover:scale-110"}`}
                >
                  <Image src={club.crest} alt={club.name} fill sizes="(max-width: 767px) 22vw, 10vw" className="object-contain" />
                </button>
              </li>
            );
          })}
        </ul>

        <Link href="/teams" className="mt-14 inline-flex rounded-[var(--radius-sm)] bg-[var(--color-ink)] px-7 py-4 text-[var(--color-snow)] transition-colors hover:bg-[var(--color-primary)]">
          {t("more")}
        </Link>
      </div>
    </section>
  );
}
