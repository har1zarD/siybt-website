"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { useWords } from "@/lib/words";
import { preparePhoto, shouldSaveData } from "@/lib/utils";

const reducedMotion = "(prefers-reduced-motion: reduce)";
const control = "grid size-11 place-items-center rounded-input bg-snow text-ink shadow-sm transition-colors hover:bg-accent active:bg-accent-glow";

export function PhotoCarousel({ delay, children, label }: { delay: number; children: ReactNode; label: string }) {
  const root = useRef<HTMLDivElement>(null);
  const w = useWords();
  const [ref, api] = useEmblaCarousel({
    loop: true,
    breakpoints: { [reducedMotion]: { duration: 0 } },
  });

  useEffect(() => {
    if (!api || shouldSaveData()) return;
    const container = root.current!;
    const slides = api.slideNodes();
    if (slides.length < 2) return;
    const preference = window.matchMedia(reducedMotion);
    let timer: number | undefined;
    let visible = false;

    const update = () => {
      window.clearTimeout(timer);
      if (!visible || document.hidden) return;
      const index = api.selectedScrollSnap();
      preparePhoto(slides[(index + 1) % slides.length].querySelector("img"));
      if (container.matches(":hover, :focus-within")) {
        preparePhoto(slides[(index + slides.length - 1) % slides.length].querySelector("img"));
        return;
      }
      if (preference.matches) return;
      timer = window.setTimeout(() => api.scrollNext(), delay);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(container);
    api.on("select", update);
    container.addEventListener("pointerenter", update);
    container.addEventListener("pointerleave", update);
    container.addEventListener("focusin", update);
    container.addEventListener("focusout", update);
    preference.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      api.off("select", update);
      container.removeEventListener("pointerenter", update);
      container.removeEventListener("pointerleave", update);
      container.removeEventListener("focusin", update);
      container.removeEventListener("focusout", update);
      preference.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [api, delay]);

  return (
    <div ref={root} className="relative" role="group" aria-label={label}>
      <div ref={ref} className="overflow-hidden">
        <div className="flex touch-pan-y touch-pinch-zoom">{children}</div>
      </div>
      <div className="absolute right-3 bottom-3 flex gap-2">
        <button type="button" onClick={() => api?.scrollPrev()} aria-label={w.previousPhoto} className={control}>
          <ChevronLeft aria-hidden size={19} />
        </button>
        <button type="button" onClick={() => api?.scrollNext()} aria-label={w.nextPhoto} className={control}>
          <ChevronRight aria-hidden size={19} />
        </button>
      </div>
    </div>
  );
}
