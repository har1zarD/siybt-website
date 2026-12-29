"use client";

import { useEffect, useRef, useState } from "react";

/** Pages a row of cards by itself until the visitor swipes, drags or pauses it. */
export function useAutoplay(count: number) {
  const ref = useRef<HTMLUListElement>(null);
  const [overflows, setOverflows] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    const measure = () => setOverflows(row.scrollWidth > row.clientWidth + 1);
    const resize = new ResizeObserver(measure);
    resize.observe(row);
    measure();
    return () => resize.disconnect();
  }, [count]);

  useEffect(() => {
    const row = ref.current;
    if (!row || !overflows || paused) return;
    let visible = false;
    let touching = false;
    let x = 0;
    let y = 0;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.6 });
    observer.observe(row);
    const timer = window.setInterval(() => {
      if (!visible || touching || document.hidden || row.matches(":hover") || row.querySelector(":focus-visible")) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const [first, second] = row.children as HTMLCollectionOf<HTMLElement>;
      const step = second.offsetLeft - first.offsetLeft;
      const end = row.scrollWidth - row.clientWidth;
      const next = (Math.round(row.scrollLeft / step) + 1) * step;
      row.scrollTo({ left: row.scrollLeft >= end - 2 ? 0 : Math.min(end, next), behavior: "smooth" });
    }, 3500);
    const stop = () => setPaused(true);
    const wheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) stop();
    };
    const touchStart = ({ touches }: TouchEvent) => {
      touching = true;
      x = touches[0].clientX;
      y = touches[0].clientY;
    };
    // A finger that only scrolls the page past the row does not stop it.
    const touchMove = ({ touches }: TouchEvent) => {
      const across = Math.abs(touches[0].clientX - x);
      if (across > 8 && across > Math.abs(touches[0].clientY - y)) stop();
    };
    const touchEnd = () => { touching = false; };
    row.addEventListener("wheel", wheel, { passive: true });
    row.addEventListener("touchstart", touchStart, { passive: true });
    row.addEventListener("touchmove", touchMove, { passive: true });
    row.addEventListener("touchend", touchEnd);
    row.addEventListener("touchcancel", touchEnd);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
      row.removeEventListener("wheel", wheel);
      row.removeEventListener("touchstart", touchStart);
      row.removeEventListener("touchmove", touchMove);
      row.removeEventListener("touchend", touchEnd);
      row.removeEventListener("touchcancel", touchEnd);
    };
  }, [overflows, paused]);

  // A mouse cannot swipe a native scroller, so it drags the row instead.
  useEffect(() => {
    const row = ref.current;
    if (!row || !overflows) return;
    let from: { x: number; left: number } | null = null;
    let moved = false;
    const down = (event: PointerEvent) => {
      moved = false;
      if (event.pointerType === "mouse" && event.button === 0) from = { x: event.clientX, left: row.scrollLeft };
    };
    const move = (event: PointerEvent) => {
      if (!from) return;
      const distance = event.clientX - from.x;
      if (!moved && Math.abs(distance) < 6) return;
      if (!moved) {
        moved = true;
        row.style.scrollSnapType = "none";
        setPaused(true);
      }
      row.scrollLeft = from.left - distance;
    };
    const up = () => {
      from = null;
      row.style.removeProperty("scroll-snap-type");
    };
    const click = (event: MouseEvent) => {
      if (moved) event.preventDefault();
      moved = false;
    };
    const drag = (event: DragEvent) => event.preventDefault();
    row.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    row.addEventListener("click", click, true);
    row.addEventListener("dragstart", drag);
    return () => {
      up();
      row.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      row.removeEventListener("click", click, true);
      row.removeEventListener("dragstart", drag);
    };
  }, [overflows]);

  return { ref, overflows, paused, toggle: () => setPaused(!paused) };
}
