"use client";

import Image from "next/image";
import { useLang } from "@/i18n/lang";
import { useTranslations } from "next-intl";
import { COUNTRIES, EVENT } from "@/lib/facts";
import { NumberTicker } from "@/components/number-ticker";
import { FLAGS } from "@/components/flags";
import { Reveal } from "@/components/reveal";

export function Stats() {
  const t = useTranslations("stats");
  const locale = useLang();
  const items = [
    { k: "teams", n: EVENT.teams, plus: true },
    { k: "clubs", n: EVENT.clubs, plus: false },
    { k: "countries", n: EVENT.countries, plus: false },
    { k: "venues", n: EVENT.courts, plus: false },
  ] as const;

  return (
    <section className="grain relative overflow-hidden bg-[var(--color-ink)] text-[var(--color-snow)]">
      <Image
        src="/highlights/stats-arena.jpg"
        alt=""
        fill
        sizes="(max-width: 767px) 160vw, 100vw"
        className="object-cover object-[84%_50%] md:object-[60%_30%]"
      />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink)] from-25% via-[var(--color-ink)]/65 via-55% to-[var(--color-ink)]/10" />
      <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-[var(--color-ink)]/80 to-transparent to-60% md:block" />

      <div className="container-edge relative z-10 mx-auto flex min-h-[92svh] flex-col justify-end pb-12 pt-[46svh] md:pb-16 md:pt-40">
        <Reveal>
          <p className="font-display uppercase">
            <span className="block text-[clamp(136px,25vw,430px)] leading-[0.95] text-[var(--color-accent)]">
              <NumberTicker value={EVENT.athletes} />+
            </span>
            <span className="text-big block">{t("athletes")}</span>
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 md:mt-16 md:grid-cols-4">
          {items.map(({ k, n, plus }, i) => (
            <Reveal key={k} delay={i * 0.06}>
              <p className="flex flex-wrap items-baseline gap-x-3">
                <span className="font-display text-[clamp(64px,8.5vw,140px)] leading-[1.05]">
                  <NumberTicker value={n} />{plus && "+"}
                </span>
                <span className="text-lg text-[var(--color-snow)]/80 md:text-xl">{t(k).toLocaleLowerCase(locale)}</span>
              </p>
            </Reveal>
          ))}
        </div>

        <ul className="mt-10 grid grid-cols-7 gap-2 md:mt-12 md:flex md:gap-3">
          {COUNTRIES.map((c) => {
            const Flag = FLAGS[c.code];
            return (
              <li key={c.code} className="md:w-12">
                <Flag title={c[locale]} className="block w-full rounded-[var(--radius-xs)] ring-1 ring-white/20" />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
