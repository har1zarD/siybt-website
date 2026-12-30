import { Photo } from "@/components/photo";
import { useLang } from "@/i18n/lang";
import { useTranslations } from "next-intl";
import { COUNTRIES, EVENT } from "@/lib/facts";
import { FLAGS } from "@/components/flags";
import { Name } from "@/components/name";

export function Stats() {
  const t = useTranslations("stats");
  const locale = useLang();
  const items = [
    { k: "teams", n: EVENT.teams },
    { k: "clubs", n: EVENT.clubs },
    { k: "countries", n: EVENT.countries },
    { k: "venues", n: EVENT.courts },
  ] as const;

  return (
    <section className="relative overflow-hidden bg-[var(--color-ink)] text-[var(--color-snow)]">
      {/* The photo sits right of the big number on wide screens and fades into the background on its left. */}
      <div className="absolute inset-0 md:left-auto md:w-[64%]">
        <Photo
          src="/photos/layup-red.webp"
          alt=""
          fill
          sizes="(min-width: 48rem) max(64vw, (17.3125rem + 20.786vw + max(2.8875rem, 5.25vw)) * 1.5), max(100vw, (32.69rem + 17.34vw) * 1.5)"
          style={{ objectPosition: "56% 30%" }}
        />
        <div aria-hidden className="absolute inset-y-0 left-0 hidden w-1/3 bg-gradient-to-r from-[var(--color-ink)] to-transparent md:block" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink)] from-25% via-[var(--color-ink)]/65 via-55% to-[var(--color-ink)]/10" />
      <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-[var(--color-ink)]/80 to-transparent to-60% md:block" />

      <div className="container-edge relative z-10 mx-auto flex flex-col justify-end pb-10 pt-36 md:pb-14 md:pt-24">
        <p className="text-eyebrow mb-3 text-accent"><Name>{EVENT.name} {EVENT.year}</Name></p>
        <p className="font-display uppercase">
          <span className="block text-[clamp(6.5rem,16vw,17rem)] leading-[0.95] text-[var(--color-accent)]">
            {EVENT.athletes}+
          </span>
          <span className="text-big block">{t("athletes")}</span>
        </p>

        <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-white/25 pt-6 md:grid-cols-4">
          {items.map(({ k, n }) => (
            <p key={k} className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-display text-[clamp(2.75rem,5vw,5rem)] leading-[1.05]">
                {n}
              </span>
              <span className="text-lg text-[var(--color-snow)]/80 md:text-xl">{t(k).toLocaleLowerCase(locale)}</span>
            </p>
          ))}
        </div>

        <ul className="mt-7 grid grid-cols-7 gap-2 md:mt-9 md:flex md:gap-3">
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
