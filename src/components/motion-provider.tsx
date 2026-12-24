"use client";

import { MotionConfig } from "framer-motion";
import { useEffect, type ReactNode } from "react";

export function MotionProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia("(max-width: 767px)");
    const visible = new Set<HTMLElement>();
    let obscured = false;
    const refresh = (el: HTMLElement) => {
      const run = visible.has(el) && !document.hidden && !obscured && !reduced.matches;
      if (el instanceof HTMLVideoElement) {
        if (el.querySelector("source[media]")) {
          const poster = mobile.matches ? "/hero-poster-mobile.jpg" : "/hero-poster.jpg";
          if (el.getAttribute("poster") !== poster) el.poster = poster;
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
    mobile.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    return () => {
      changes.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      mobile.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
