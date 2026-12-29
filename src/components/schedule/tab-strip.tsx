import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

export function TabStrip({ active, label, children }: { active: string; label: string; children: ReactNode }) {
  const t = useTranslations("schedule");
  const frame = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  const [start, setStart] = useState(true);
  const [end, setEnd] = useState(false);

  useLayoutEffect(() => {
    const outer = frame.current!;
    const row = viewport.current!;
    const items = track.current!;
    const align = () => {
      setOverflow(items.offsetWidth > outer.clientWidth);
      const selected = items.querySelector<HTMLElement>("[aria-pressed=true]");
      if (selected) row.scrollTo({ left: selected.offsetLeft - (row.clientWidth - selected.offsetWidth) / 2, behavior: "instant" });
      updateEdges(row);
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(row);
    observer.observe(items);
    return () => observer.disconnect();
  }, [active, overflow]);

  function updateEdges(row: HTMLDivElement) {
    setStart(row.scrollLeft <= 1);
    setEnd(row.scrollLeft + row.clientWidth >= row.scrollWidth - 1);
  }

  function scroll(direction: number) {
    const row = viewport.current!;
    row.scrollBy({ left: direction * row.clientWidth * 0.75 });
  }

  const arrow = "grid size-11 shrink-0 place-items-center rounded-input text-primary transition enabled:hover:bg-paper enabled:active:bg-accent disabled:opacity-35";
  return (
    <div ref={frame} role="group" aria-label={label} className="flex items-center">
      {overflow && (
        <button type="button" aria-label={t("scrollLeft")} disabled={start} onClick={() => scroll(-1)} className={arrow}>
          <ChevronLeft aria-hidden className="size-5" />
        </button>
      )}
      <div ref={viewport} onScroll={(e) => updateEdges(e.currentTarget)}
        className="min-w-0 flex-1 overflow-x-auto overscroll-x-contain motion-safe:scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div ref={track} className="relative flex w-max items-center gap-1 py-1.5">
          {children}
        </div>
      </div>
      {overflow && (
        <button type="button" aria-label={t("scrollRight")} disabled={end} onClick={() => scroll(1)} className={arrow}>
          <ChevronRight aria-hidden className="size-5" />
        </button>
      )}
    </div>
  );
}
