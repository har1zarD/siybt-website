import { Trophy } from "lucide-react";
import type { BracketKind } from "@/content/art";
import type { Lang } from "@/i18n/lang";

type Game = [one: string, two: string, place?: number];
const GAMES: Record<Exclude<BracketKind, "five">, Game[][]> = {
  ownFinals: [[["A1", "A2", 1], ["A3", "A4", 3]], [["B1", "B2", 1], ["B3", "B4", 3]]],
  sameRank: [[["A1", "B1", 1], ["A2", "B2", 3], ["A3", "B3", 5], ["A4", "B4", 7]]],
  semifinals: [[["A1", "B2"], ["B1", "A2"]], [["W", "W", 1], ["L", "L", 3]]],
  four: [[["1", "2", 1], ["3", "4", 3]]],
};
const WORDS = {
  en: { final: "Final", semi: "Semifinal", place: (n: number) => `${n}${n === 3 ? "rd" : "th"} place`, W: "Winner", L: "Loser", all: "1st in the table" },
  bs: { final: "Finale", semi: "Polufinale", place: (n: number) => `${n}. mjesto`, W: "Pobjednik", L: "Poraženi", all: "1. na tabeli" },
  tr: { final: "Final", semi: "Yarı final", place: (n: number) => `${n}.lük`, W: "Kazanan", L: "Kaybeden", all: "Tabloda 1." },
};

const POINTS = Array.from({ length: 5 }, (_, i) => {
  const angle = (i * 72 - 90) * (Math.PI / 180);
  return [Math.round(100 + 78 * Math.cos(angle)), Math.round(104 + 78 * Math.sin(angle))];
});

function Slot({ name, words, first }: { name: string; words: (typeof WORDS)[Lang]; first: boolean }) {
  return (
    <span className={`grid min-h-11 min-w-0 place-items-center rounded-input px-2 text-center leading-tight ${first ? "bg-accent text-ink" : "bg-white/12"} ${name === "W" || name === "L" ? "text-sm font-semibold" : "font-display text-xl"}`}>
      {name === "W" || name === "L" ? words[name] : name}
    </span>
  );
}

/** The section next to it says the same in words, so readers of the page hear it once. */
export function Bracket({ kind, lang }: { kind: BracketKind; lang: Lang }) {
  const words = WORDS[lang];
  return (
    <div aria-hidden className="rounded-card bg-ink p-5 text-snow sm:p-7">
      {kind === "five" ? (
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
          <svg viewBox="0 0 200 200" className="w-44 shrink-0 sm:w-52">
            {POINTS.flatMap(([x1, y1], i) => POINTS.slice(i + 1).map(([x2, y2], j) => (
              <line key={`${i}-${j}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeOpacity="0.4" strokeWidth="1.5" />
            )))}
            {POINTS.map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="17" className={i ? "fill-primary" : "fill-accent"} />
                <text x={x} y={y + 6} textAnchor="middle" fontSize="17" className={`font-display ${i ? "fill-snow" : "fill-ink"}`}>{i + 1}</text>
              </g>
            ))}
          </svg>
          <p className="flex items-center gap-3 font-display text-xl"><Trophy className="size-6 text-accent" />{words.all}</p>
        </div>
      ) : (
        <div className={`grid gap-6 ${GAMES[kind].length > 1 ? "sm:grid-cols-2" : ""}`}>
          {GAMES[kind].map((games, i) => (
            <div key={i} className={`grid content-start gap-3 ${GAMES[kind].length > 1 ? "" : "sm:grid-cols-2 sm:gap-6"}`}>
              {games.map(([one, two, rank], j) => (
                <div key={j} className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-2 gap-y-1.5">
                  <span className={`col-span-3 flex items-center gap-2 text-sm font-semibold ${rank === 1 ? "text-accent" : "text-snow/85"}`}>
                    {rank === 1 && <Trophy className="size-4" />}{!rank ? words.semi : rank === 1 ? words.final : words.place(rank)}
                  </span>
                  <Slot name={one} words={words} first={rank === 1} /><span className="text-snow/70">–</span><Slot name={two} words={words} first={rank === 1} />
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
