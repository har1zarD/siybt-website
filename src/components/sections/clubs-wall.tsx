"use client";

import { useState, type CSSProperties } from "react";
import { useLang } from "@/i18n/lang";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { FLAGS } from "@/components/flags";
import { Link } from "@/i18n/navigation";
import { ANNOUNCED_CLUBS } from "@/lib/data";
import { COUNTRIES, EVENT } from "@/lib/facts";
import { phoneSizes } from "@/lib/photo-sizes";

// Each crest spans two tracks. Centre the staggered rows and let the link finish a short row.
function honeycomb(columns: number, first = columns - 1) {
  const count = ANNOUNCED_CLUBS.length;
  const starts: number[] = [];
  let width = count <= columns ? columns : first;
  for (let index = 0; index < count;) {
    const size = Math.min(width, count - index);
    if (size < width && size !== first) {
      starts[index] = 1;
      return { starts, span: 2 * (columns - size) };
    }
    starts[index] = columns - size + 1;
    index += size;
    width = width === columns - 1 ? columns : columns - 1;
  }
  return { starts, span: 2 * columns };
}

const phone = honeycomb(5, 3);
const tablet = honeycomb(8);
const desktop = honeycomb(13);
const tileSpans = { "--phone": phone.span, "--tablet": tablet.span, "--desktop": desktop.span } as CSSProperties;

export function ClubsWall() {
  const t = useTranslations("clubsWall");
  const lang = useLang();
  const [code, setCode] = useState<string | null>(null);
  const country = COUNTRIES.find((c) => c.code === code);
  const toggle = (next: string) => setCode((current) => (current === next ? null : next));

  return (
    <section className="relative overflow-hidden bg-[#e6eef6] text-[var(--color-ink)]">
      <div className="relative isolate bg-ink">
        {/* On wide screens the photo starts beside the title, so every flag stays in view. */}
        <div aria-hidden className="absolute inset-0 -z-10 md:left-[44%]">
          <Image src="/photos/flags-hills.webp" alt="" fill sizes={phoneSizes("(min-width: 768px) 56vw, 130vw")} className="object-cover object-[15%_50%] md:object-[40%_55%]" />
          <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/45 to-transparent md:bg-linear-to-r md:from-ink md:via-transparent md:via-12%" />
        </div>
        <div className="container-edge mx-auto flex min-h-84 flex-col md:min-h-[clamp(18rem,34vw,38rem)] justify-end py-8 md:justify-center md:py-12">
          <div className="text-eyebrow-soft text-accent">{t("eyebrow")}</div>
          <h2 className="text-giant text-snow md:max-w-[44vw]">{t("title")}</h2>
        </div>
      </div>

      <div className="container-edge mx-auto py-9 md:py-14">
        <div className="grid grid-cols-7 gap-y-2 max-[344px]:-mx-2.5 md:flex md:gap-1.5 lg:gap-3">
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
                className={`min-h-11 rounded-xs py-1.5 transition-opacity max-md:px-1 md:w-14 ${code && !on ? "opacity-55 hover:opacity-100" : ""}`}
              >
                <Flag aria-hidden className="block w-full rounded-[var(--radius-xs)] shadow-[0_1px_5px_rgba(7,24,43,0.35)]" />
                <span className={`mt-1.5 block h-0.5 origin-left bg-[var(--color-ink)] transition-transform duration-300 ${on ? "scale-x-100" : "scale-x-0"}`} />
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className="mt-4 min-h-36 sm:min-h-32">
          <h3 className="font-display text-3xl leading-tight md:text-4xl">{country ? country[lang] : t("all")}</h3>
          <p className="mt-2 max-w-3xl text-base leading-relaxed md:text-lg text-[var(--color-ink)]/80">{country ? country.intro[lang] : t("subtitle", { clubs: EVENT.clubs, countries: EVENT.countries })}</p>
        </div>

        <ul className="mt-6 grid grid-cols-10 gap-2 sm:grid-cols-16 md:gap-y-3 xl:grid-cols-26">
          {ANNOUNCED_CLUBS.map((club, index) => {
            const off = code !== null && code !== club.country?.code;
            return (
              <li key={club.name} className="col-span-2 col-start-(--phone) sm:col-start-(--tablet) xl:col-start-(--desktop)"
                style={{ "--phone": phone.starts[index], "--tablet": tablet.starts[index], "--desktop": desktop.starts[index] } as CSSProperties}>
                <button
                  type="button"
                  title={club.name}
                  aria-pressed={code !== null && code === club.country?.code}
                  onClick={() => club.country && toggle(club.country.code)}
                  className={`relative mx-auto block aspect-square w-full max-w-28 rounded-card transition-opacity hover:bg-white/75 ${off ? "opacity-35 hover:opacity-100" : ""}`}
                >
                  <Image src={club.crest} alt={club.name} width={112} height={112}
                    sizes={phoneSizes("(min-width: 80rem) min(7rem, (91vw - 6rem) / 13), (min-width: 40rem) min(7rem, (91vw - 3.5rem) / 8), calc((100vw - 2 * max(1rem, 4.5vw) - 2rem) / 5)")}
                    className="absolute inset-0 size-full object-contain" />
                </button>
              </li>
            );
          })}
          <li style={tileSpans} className="@container col-span-(--phone) sm:col-span-(--tablet) xl:col-span-(--desktop)">
            <Link href="/teams" className="group flex h-full min-h-12 items-center justify-center gap-3 rounded-input bg-ink px-0.5 text-center font-display text-[clamp(0.75rem,23cqw,1.25rem)] leading-tight text-balance wrap-anywhere text-snow uppercase hover:bg-primary">
              {t("more")}
              <ArrowRight aria-hidden className="size-5 shrink-0 text-accent transition-transform motion-safe:group-hover:translate-x-1 @max-[8rem]:hidden" />
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
