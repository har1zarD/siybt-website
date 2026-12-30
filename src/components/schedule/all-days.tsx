import { Fragment, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Name } from "@/components/name";
import { COURTS } from "@/lib/facts";
import { DAYS, GAMES } from "@/lib/tournament/schedule";
import { cn } from "@/lib/utils";
import { CourtGrid, GridGame } from "./day-view";
import { StreamBadge } from "./parts";

const TABLE = DAYS.map((day) => {
  const games = GAMES.filter((game) => game.day === day);
  return { day, games, courts: COURTS.filter((name) => games.some((game) => game.court === name)), times: [...new Set(games.map((game) => game.time))].sort() };
});
const COURT_COLUMNS = TABLE.reduce((sum, { courts }) => sum + courts.length, 0);
// Every day starts in the first row with its own times, so no day opens with empty rows.
const ROWS = Array.from({ length: Math.max(...TABLE.map(({ times }) => times.length)) }, (_, i) => i);
const AT = new Map(GAMES.map((game) => [`${game.day} ${game.time} ${game.court}`, game]));

/** The whole tournament in one table: the days stand side by side and the table goes on to the right. */
export function AllDays() {
  const t = useTranslations("schedule");
  const head = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [printing, setPrinting] = useState(false);

  useEffect(() => {
    // During the tournament the table opens on the day that is being played.
    const day = GAMES.find((game) => game.end > Date.now())?.day;
    const column = head.current?.querySelector<HTMLElement>(`[data-day="${day}"]`);
    if (column && day !== DAYS[0]) body.current!.scrollLeft = column.offsetLeft;
    // Paper cannot scroll: it gets one table for each day.
    const before = () => flushSync(() => setPrinting(true));
    const after = () => setPrinting(false);
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);

  const scroll = (direction: number) => body.current!.scrollBy({ left: direction * body.current!.clientWidth * 0.75, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });

  if (printing) return TABLE.map(({ day, games, courts }) => (
    <section key={day} className="mt-4 break-after-page last:break-after-auto">
      <h3 className="mb-2 text-2xl">{t(`days.${day}.title`)}</h3>
      <CourtGrid games={games} courts={courts} />
    </section>
  ));

  return (
    <div className="mt-6 border-y border-line-strong bg-snow [--col:10rem] [--time:3.75rem] xl:[--col:10.5rem] xl:[--time:4.5rem]">
      <div className="sticky top-[var(--schedule-top)] z-20">
        {/* A window wider than the table, as when zoomed far out, gets the table in the middle; the bars go on to both edges. */}
        <div ref={head} aria-hidden className="flex overflow-hidden bg-primary bg-[linear-gradient(var(--color-ink)_2.75rem,transparent_0)] text-snow">
          {TABLE.map(({ day, courts }) => (
            <div key={day} data-day={day} className="flex shrink-0 flex-col first:ml-auto last:mr-auto" style={{ width: `calc(var(--time) + var(--col) * ${courts.length})` }}>
              <div className="flex h-11 items-center bg-ink">
                <span className="sticky left-0 border-l-4 border-accent px-3 font-display text-xl whitespace-nowrap text-accent">{t(`days.${day}.title`)}</span>
              </div>
              <div className="flex flex-1">
                <span className="sticky left-0 z-10 flex w-(--time) shrink-0 items-center bg-primary px-2 text-xs font-semibold sm:text-sm">{t("start")}</span>
                {courts.map((court) => (
                  <span key={court} className="flex min-h-12 w-(--col) flex-wrap items-center gap-1.5 border-l border-snow/25 px-2 py-2 text-sm leading-tight font-semibold wrap-anywhere">
                    <Name>{court}</Name><StreamBadge court={court} />
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="absolute top-0 right-0 flex bg-ink text-snow">
          {([[-1, "scrollLeft", ChevronLeft], [1, "scrollRight", ChevronRight]] as const).map(([direction, label, Icon]) => (
            <button key={label} type="button" aria-label={t(label)} onClick={() => scroll(direction)}
              className="grid size-11 place-items-center transition hover:bg-accent hover:text-ink active:scale-95 focus-visible:-outline-offset-4">
              <Icon aria-hidden className="size-5" />
            </button>
          ))}
        </div>
      </div>
      <div ref={body} role="region" aria-label={t("byCourt")} tabIndex={0} onScroll={(event) => { head.current!.scrollLeft = event.currentTarget.scrollLeft; }}
        className="overflow-x-auto overscroll-x-contain focus-visible:-outline-offset-4">
        <table className="mx-auto table-fixed border-separate border-spacing-0 text-left" style={{ width: `calc(var(--time) * ${TABLE.length} + var(--col) * ${COURT_COLUMNS})` }}>
          <caption className="sr-only">{t("byCourt")}</caption>
          <colgroup>
            {TABLE.flatMap(({ day, courts }) => ["", ...courts].map((court) => <col key={day + court} className={court ? "w-(--col)" : "w-(--time)"} />))}
          </colgroup>
          <thead className="sr-only">
            <tr>
              {TABLE.flatMap(({ day, courts }) => [t("start"), ...courts].map((name) => <th key={day + name} scope="col">{t(`days.${day}.title`)}, {name}</th>))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row}>
                {TABLE.map(({ day, courts, times }) => {
                  const time = times[row];
                  return (
                    <Fragment key={day}>
                      <th scope={time && "row"} className="sticky left-0 z-10 border-t border-line-strong bg-paper-warm px-2 py-2.5 align-top font-display text-lg font-normal text-primary tabular-nums xl:text-xl">{time}</th>
                      {courts.map((court) => {
                        const game = time && AT.get(`${day} ${time} ${court}`);
                        return (
                          <td key={court} className={cn("h-px border-t border-l border-line-strong p-0 align-top", !game && "bg-paper/70", game && game.stage === "f" && "bg-accent/20")}>
                            {game && <GridGame game={game} crests />}
                          </td>
                        );
                      })}
                    </Fragment>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
