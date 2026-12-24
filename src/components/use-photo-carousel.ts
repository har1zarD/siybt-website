"use client";

import { useEffect } from "react";
import useEmblaCarousel from "embla-carousel-react";

const reducedMotion = "(prefers-reduced-motion: reduce)";

export function usePhotoCarousel(delay: number) {
  const [ref, api] = useEmblaCarousel({
    loop: true,
    breakpoints: { [reducedMotion]: { duration: 0 } },
  });

  useEffect(() => {
    if (!api || api.slideNodes().length < 2) return;
    const preference = window.matchMedia(reducedMotion);
    let timer: number | undefined;
    let visible = false;

    const update = () => {
      window.clearInterval(timer);
      if (visible && !document.hidden && !preference.matches) {
        timer = window.setInterval(() => api.scrollNext(), delay);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      // The other slides are clipped, so the browser would only fetch each one as it slides in.
      if (visible) api.rootNode().querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => { img.loading = "eager"; });
      update();
    });
    observer.observe(api.rootNode());
    preference.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
      preference.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [api, delay]);

  return [ref, api] as const;
}
