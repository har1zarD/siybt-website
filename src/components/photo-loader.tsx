"use client";

import { useEffect } from "react";
import { preparePhoto, shouldSaveData } from "@/lib/utils";

/** Starts photos two screens ahead. Browsers, Safari above all, wait until they are almost in view. */
export function PhotoLoader() {
  useEffect(() => {
    if (shouldSaveData()) return;
    const ahead = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        ahead.unobserve(target);
        preparePhoto(target as HTMLImageElement);
      }
    }, { rootMargin: "200% 0px" });
    const watch = () => document.querySelectorAll("img[loading=lazy]").forEach((image) => ahead.observe(image));
    const pages = new MutationObserver(watch);
    let timer: number | undefined;
    const start = () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", start);
      watch();
      pages.observe(document.body, { childList: true, subtree: true });
    };
    // The first screen comes first: the rest waits for a scroll or a quiet moment.
    const settle = () => {
      timer = window.setTimeout(start, 2000);
      window.addEventListener("scroll", start, { once: true, passive: true });
    };
    if (document.readyState === "complete") settle();
    else window.addEventListener("load", settle, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", settle);
      window.removeEventListener("scroll", start);
      pages.disconnect();
      ahead.disconnect();
    };
  }, []);
  return null;
}
