"use client";

import { useEffect, useRef, useState } from "react";
import { TOURNAMENT_START } from "@/lib/utils";
import { useTranslations } from "next-intl";

function diff(target: Date) {
  const ms = Math.max(0, target.getTime() - Date.now());
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms / 3600000) % 24);
  const m = Math.floor((ms / 60000) % 60);
  const s = Math.floor((ms / 1000) % 60);
  return { d, h, m, s };
}

export function Countdown({ tone = "snow" }: { tone?: "snow" | "ink" }) {
  const [t, setT] = useState<ReturnType<typeof diff> | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const tCd = useTranslations("countdown");

  useEffect(() => {
    let id: number;
    let visible = false;
    const update = () => {
      clearTimeout(id);
      if (!visible || document.hidden) return;
      setT(diff(TOURNAMENT_START));
      if (Date.now() < TOURNAMENT_START.getTime()) id = window.setTimeout(update, 1000);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(ref.current!);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearTimeout(id);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const isSnow = tone === "snow";
  const items = [
    { label: tCd("days"), value: t?.d },
    { label: tCd("hours"), value: t?.h },
    { label: tCd("minutes"), value: t?.m },
    { label: tCd("seconds"), value: t?.s },
  ];

  return (
    <div ref={ref} role="timer" className={`grid grid-cols-4 divide-x text-center ${isSnow ? "divide-white/30 text-snow" : "divide-line-strong text-ink"}`}>
      {items.map(({ label, value }) => (
        <div key={label} className="flex flex-col items-center gap-2">
          <span className={`font-display leading-none tabular-nums ${isSnow ? "text-[clamp(2.25rem,4vw,4rem)]" : "text-[clamp(2rem,3.5vw,3.5rem)]"}`}>
            {value === undefined ? "––" : String(value).padStart(2, "0")}
          </span>
          <span className={`font-mono text-xs font-medium tracking-widest ${isSnow ? "text-snow/90" : "text-ink/75"}`}>{label}</span>
        </div>
      ))}
    </div>
  );
}
