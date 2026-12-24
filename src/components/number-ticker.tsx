"use client";

import { animate } from "framer-motion";
import { useEffect, useRef } from "react";
import { watchReveal } from "@/lib/reveal";

const format = (n: number) => Math.floor(n).toLocaleString("bs-BA");

/** Shows the value from the first HTML on; it counts up only when it scrolls into view at reading speed. */
export function NumberTicker({ value, duration = 1.6, className }: { value: number; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let count: { stop: () => void } | undefined;
    const unwatch = watchReveal(el, (instant) => {
      if (!instant) count = animate(0, value, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (n) => { el.textContent = format(n); } });
    });
    return () => {
      unwatch();
      count?.stop();
      el.textContent = format(value);
    };
  }, [value, duration]);
  return <span ref={ref} className={className}>{format(value)}</span>;
}
