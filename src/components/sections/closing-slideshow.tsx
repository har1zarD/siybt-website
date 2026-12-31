"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { phoneSizes } from "@/lib/photo-sizes";
import { shouldSaveData } from "@/lib/utils";

const shots = [
  { name: "tipoff-hills", position: "53% 8%", ratio: 1.5 },
  { name: "player-scoreboard-back", position: "29% 25%", ratio: 1.5 },
  { name: "spring25-dribble", position: "42% 50%", ratio: 1.5 },
  { name: "celebration-court", position: "59% 0%", ratio: 1.5 },
];

function sizes(ratio: number) {
  return [
    `(min-width: 64rem) max(min(31.72vw, 38.064rem), clamp(25rem, 32vw, 30rem) * ${ratio})`,
    `(min-width: 40rem) max(60vw, clamp(20rem, 40vw, 25rem) * ${ratio})`,
    `max(65vw, clamp(16rem, 62vw, 20rem) * ${ratio})`,
  ].join(", ");
}

type Labels = { label: string; photo: string; pause: string; play: string };
type Request = { index: number; automatic: boolean };

export function ClosingSlideshow({ label, photo, pause, play }: Labels) {
  const root = useRef<HTMLDivElement>(null);
  const incoming = useRef<HTMLImageElement>(null);
  const [current, setCurrent] = useState(0);
  const [previous, setPrevious] = useState(-1);
  const [pending, setPending] = useState<Request | null>(null);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const running = ready && visible && !paused && !hovered && !focused;

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden && !reduced.matches);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(root.current!);
    if (shouldSaveData()) setPaused(true);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!pending) {
      if (!running) return;
      const timer = window.setTimeout(() => {
        setPending({ index: (current + 1) % shots.length, automatic: true });
      }, 2000);
      return () => window.clearTimeout(timer);
    }

    if (pending.automatic && !running) return;
    const image = incoming.current!;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        await image.decode();
        if (cancelled) return;
        setPrevious(current);
        setCurrent(pending.index);
      } catch {
        // Keep the current frame if the download or decode fails.
      }
      if (!cancelled) setPending(null);
    }, pending.automatic ? 3000 : 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [current, pending, running]);

  return (
    <div ref={root} className="closing-photos" role="group" aria-label={label}
      onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}>
      {shots.map(({ name, position, ratio }, index) => {
        const active = current === index;
        const queued = pending?.index === index;
        if (!active && !queued && previous !== index) return null;
        return (
          <div key={name} className="absolute inset-0" hidden={!active && previous !== index}
            data-reveal={active && previous !== -1 ? "" : undefined}>
            <Image ref={queued ? incoming : null} src={`/photos/${name}.webp`} alt="" fill sizes={phoneSizes(sizes(ratio))}
              loading={queued ? "eager" : "lazy"} style={{ objectFit: "cover", objectPosition: position }}
              onLoad={() => setReady(true)} onError={() => setReady(true)} />
          </div>
        );
      })}
      {ready && (
        <div className="closing-controls">
          {shots.map(({ name }, index) => (
            <button key={name} type="button" aria-label={`${photo} ${index + 1}`} aria-current={current === index}
              onClick={() => setPending(current === index ? null : { index, automatic: false })}>
              <span />
            </button>
          ))}
          <button type="button" className="motion-reduce:hidden" aria-label={paused ? play : pause} onClick={() => setPaused(!paused)}>
            {paused ? <Play aria-hidden size={15} fill="currentColor" /> : <Pause aria-hidden size={15} fill="currentColor" />}
          </button>
        </div>
      )}
    </div>
  );
}
