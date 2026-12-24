"use client";

import { MotionConfig } from "framer-motion";
import { useEffect, type ReactNode } from "react";

export function MotionProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const visible = new Set<HTMLElement>();
    let obscured = false;
    const refresh = (el: HTMLElement) => {
      const run = visible.has(el) && !document.hidden && !obscured && !reduced.matches;
      if (el instanceof HTMLVideoElement) {
        // Let the page finish loading before the video starts to download.
        if (run && document.readyState !== "complete") {
          window.addEventListener("load", () => refresh(el), { once: true });
          return;
        }
        if (run) void el.play().catch(() => {});
        else el.pause();
      } else {
        el.style.animationPlayState = run ? "running" : "paused";
      }
    };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) visible.add(el);
        else visible.delete(el);
        refresh(el);
      }
    });
    // Start loading pictures three screens ahead, so a fast scroll does not outrun them.
    const ahead = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLImageElement).loading = "eager";
        ahead.unobserve(entry.target);
      }
    }, { rootMargin: "300% 0px" });
    const selector = "video[data-loop], [class*='animate-marquee'], .animate-bounce, .animate-pulse-dot, .animate-spin-slow";
    function visit(node: Node, add: boolean) {
      if (!(node instanceof HTMLElement)) return;
      const track = (el: HTMLElement) => {
        if (add) observer.observe(el);
        else {
          observer.unobserve(el);
          visible.delete(el);
          refresh(el);
        }
      };
      if (node.matches(selector)) track(node);
      node.querySelectorAll<HTMLElement>(selector).forEach(track);
      if (add) node.querySelectorAll('img[loading="lazy"]').forEach(img => ahead.observe(img));
    }
    visit(document.body, true);
    const sync = () => visible.forEach(refresh);
    const changes = new MutationObserver(records => {
      let dialogChanged = false;
      for (const record of records) {
        if (record.target instanceof HTMLDialogElement) dialogChanged = true;
        record.removedNodes.forEach(n => {
          if (n instanceof HTMLDialogElement) dialogChanged = true;
          visit(n, false);
        });
        record.addedNodes.forEach(n => visit(n, true));
      }
      if (dialogChanged) {
        obscured = Boolean(document.querySelector("dialog[open]"));
        sync();
      }
    });
    changes.observe(document.body, { childList: true, subtree: true, attributeFilter: ["open"] });
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      changes.disconnect();
      ahead.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
