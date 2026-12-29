import { ArrowRight, ArrowUpRight, Radio } from "lucide-react";
import { useTranslations } from "next-intl";
import { useLang } from "@/i18n/lang";
import { Link } from "@/i18n/navigation";
import { EVENT } from "@/lib/facts";
import { DAYS, GAMES } from "@/lib/tournament/schedule";
import { ClosingSlideshow } from "./closing-slideshow";

const daily = DAYS.map((day) => {
  const times = GAMES.filter((game) => game.day === day).map((game) => game.time).sort();
  return { day, count: times.length, first: times[0], last: times.at(-1) };
});

const action = "group flex min-h-11 items-center justify-between gap-3 border-b border-white/40 text-sm font-semibold transition-colors hover:border-accent hover:text-accent sm:text-base xl:gap-6 xl:text-lg";

export function CtaBlock() {
  const lang = useLang();
  const t = useTranslations("ctaBlock");
  const nav = useTranslations("nav");
  const schedule = useTranslations("schedule");
  const gallery = useTranslations("galleryHome");

  return (
    <section className="overflow-clip border-b-4 border-accent bg-ink text-snow">
      <div className="mx-auto grid max-w-[120rem] [--edge:clamp(1rem,4.5vw,5rem)] lg:grid-cols-[61%_1fr]">
        <div className="relative z-10 flex min-h-[clamp(16rem,62vw,20rem)] items-center sm:min-h-[clamp(20rem,40vw,25rem)] lg:min-h-[clamp(25rem,32vw,30rem)]">
          <div className="py-5 pl-(--edge)">
            <p className="text-eyebrow flex items-center gap-3 text-accent max-sm:text-[clamp(0.625rem,3vw,0.75rem)] max-sm:tracking-[0.06em]">
              <span aria-hidden className="hidden h-px w-6 bg-accent sm:block" />{EVENT.date[lang]}
            </p>
            <h2 className="mt-3 text-[7.75vw] leading-[1.1] sm:mt-5 sm:text-[7vw] lg:text-[min(4.55vw,5.46rem)]">
              {t("title")}{" "}
              <span className="block text-accent">{t("highlight")}</span>
            </h2>
            <div className="mt-4 flex w-[30vw] max-w-32 flex-col sm:mt-7 sm:w-auto sm:max-w-none sm:flex-row sm:gap-6 xl:gap-9">
              <Link href="/schedule" className={action}>
                {nav("schedule")}<ArrowRight aria-hidden className="size-4 text-accent transition-transform motion-safe:group-hover:translate-x-1 sm:size-5" />
              </Link>
              <Link href="/live" className={action}>
                {nav("live")}<Radio aria-hidden className="size-4 text-accent sm:size-5" />
              </Link>
            </div>
          </div>
          <ClosingSlideshow label={gallery("eyebrow")} photo={t("photo")} pause={t("pause")} play={t("play")} />
        </div>

        <div className="relative isolate flex flex-col px-(--edge) py-7 text-ink before:absolute before:inset-y-0 before:left-0 before:-z-10 before:w-screen before:bg-accent lg:py-8 lg:pl-[min(2vw,2.5rem)] lg:before:-left-1/4 xl:py-9">
          <div className="text-eyebrow flex items-baseline justify-between gap-2 border-b-2 border-ink pb-3">
            <h3 className="text-eyebrow">{t("byDay")}</h3>
            <span>{t("tipoffs")}</span>
          </div>
          {daily.map(({ day, count, first, last }) => (
            <Link key={day} href={{ pathname: "/schedule", hash: `#dan-${EVENT.days[day]}` }}
              className="group relative flex min-h-16 flex-1 items-center gap-2 border-b border-ink/35 py-2 focus-visible:outline-ink sm:min-h-18 sm:gap-3 xl:gap-5">
              <span className="mr-auto">
                <span className="block font-display text-lg leading-tight sm:text-[clamp(1.25rem,1.8vw,2rem)]">{schedule(`days.${day}.title`)}</span>
                <span className="block text-sm font-medium">{schedule("gameCount", { n: count })}</span>
              </span>
              {first && <span className="font-mono text-sm font-semibold whitespace-nowrap sm:text-base xl:text-lg">{first}–{last}</span>}
              <ArrowUpRight aria-hidden className="size-5 shrink-0 transition-transform duration-300 ease-out-expo motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 sm:size-6" />
              <span aria-hidden className="absolute inset-x-0 -bottom-px h-0.5 origin-left scale-x-0 bg-ink transition-transform duration-300 ease-out-expo motion-safe:group-hover:scale-x-100" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
