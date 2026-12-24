"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { watchReveal } from "@/lib/reveal";

// The entrance itself is CSS (globals.css, [data-reveal]); this only marks the element once it is in view.
function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => watchReveal(ref.current!), []);
  return ref;
}

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const style = delay ? ({ "--reveal-delay": delay + "s" } as CSSProperties) : undefined;
  return <div ref={useReveal()} data-reveal style={style} className={className}>{children}</div>;
}

/** Children that come into view together follow each other `gap` seconds apart. */
export function RevealStagger({ children, className, gap = 0.06 }: { children: ReactNode; className?: string; gap?: number }) {
  return <div data-reveal-group={gap} className={className}>{children}</div>;
}

export function RevealItem({ children, className }: { children: ReactNode; className?: string }) {
  return <div ref={useReveal()} data-reveal className={className}>{children}</div>;
}

export function SplitWord({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <span className={className}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom mr-[0.22em] last:mr-0">
          <span className="animate-word inline-block" style={{ animationDelay: `${i * 0.05}s` }}>
            {w}{i < words.length - 1 ? " " : ""}
          </span>
        </span>
      ))}
    </span>
  );
}
