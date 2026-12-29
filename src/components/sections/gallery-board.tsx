"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Prints below the fold wait hidden, then land once they are well in view. Without the observer they simply stay visible. */
export function GalleryBoard({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver((entries) => {
      let delay = 0;
      for (const entry of entries) {
        const slot = entry.target as HTMLElement;
        if (!entry.isIntersecting) {
          slot.dataset.land = "wait";
          continue;
        }
        observer.unobserve(slot);
        if (!slot.dataset.land) continue;
        slot.style.setProperty("--delay", `${delay}ms`);
        slot.dataset.land = "go";
        delay += 110;
      }
    }, { rootMargin: "0px 0px -20% 0px" });

    for (const slot of ref.current!.children) observer.observe(slot);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className="gallery-board">{children}</div>;
}
