"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { shouldSaveData } from "@/lib/utils";

export function MotionProvider({ children, className }: { children: ReactNode; className: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current!;
    const video = node.querySelector("video");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = shouldSaveData();
    let visible = false;

    const showVideo = () => video?.setAttribute("data-playing", "");
    const sync = () => {
      const run = visible && !document.hidden && !reduced.matches;
      if (video) {
        if (run && !saveData && document.readyState === "complete") {
          void video.play().catch(() => {});
        } else {
          video.pause();
          if (reduced.matches) video.removeAttribute("data-playing");
        }
      } else {
        node.style.animationPlayState = run ? "running" : "paused";
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    video?.addEventListener("playing", showVideo);
    observer.observe(node);
    if (video && document.readyState !== "complete") window.addEventListener("load", sync, { once: true });
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      window.removeEventListener("load", sync);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      video?.removeEventListener("playing", showVideo);
      video?.pause();
    };
  }, []);

  return <div ref={ref} className={className}>{children}</div>;
}
