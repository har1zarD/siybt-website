"use client";

import { useEffect } from "react";
import AutoScroll from "embla-carousel-auto-scroll";
import useEmblaCarousel from "embla-carousel-react";

const REDUCED = "(prefers-reduced-motion: reduce)";

/** Drifts a row of cards sideways without end. Swiping, dragging and the trackpad move it by hand. */
export function useAutoplay(when: string) {
  const [ref, api] = useEmblaCarousel(
    {
      active: false,
      breakpoints: { [when]: { active: true } },
      loop: true,
      dragFree: true,
      // The page margin (--edge in the strip), so the first card lines up with the heading.
      align: (view: number) => Math.min(80, Math.max(16, view * 0.045)),
    },
    [AutoScroll({
      speed: 0.6,
      startDelay: 300,
      playOnInit: false,
      stopOnInteraction: false,
      breakpoints: {
        "(hover: hover)": { stopOnMouseEnter: true },
        [REDUCED]: { active: false },
      },
    })],
  );

  useEffect(() => {
    if (!api) return;
    const root = api.rootNode();
    let visible = false;
    const sync = () => {
      // The plugin only exists while the row can drift.
      if (!api.internalEngine().options.active || matchMedia(REDUCED).matches) return;
      const scroll = api.plugins().autoScroll;
      if (!visible) scroll?.stop();
      else if (!root.matches(":hover") && !root.querySelector(":focus-visible")) scroll?.play();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    // A mouse that leaves the row while dragging still holds it.
    const hold = () => {
      if (api.internalEngine().dragHandler.pointerDown()) queueMicrotask(() => api.plugins().autoScroll?.stop());
    };
    const wheel = (event: WheelEvent) => {
      const engine = api.internalEngine();
      if (!engine.options.active || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      api.plugins().autoScroll?.reset();
      engine.scrollBody.useFriction(0).useDuration(0);
      engine.target.add(-event.deltaX);
      engine.animation.start();
    };
    observer.observe(root);
    api.on("reInit", sync).on("autoScroll:play", hold);
    root.addEventListener("wheel", wheel, { passive: false });
    return () => {
      observer.disconnect();
      api.off("reInit", sync).off("autoScroll:play", hold);
      root.removeEventListener("wheel", wheel);
    };
  }, [api]);

  return ref;
}
