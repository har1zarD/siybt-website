"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { preparePhoto, shouldSaveData } from "@/lib/utils";

type Props = { eyebrow: string; title: string; children: ReactNode };

const clamp = (value: number) => Math.min(1, Math.max(0, value));

function photoOffset(position: number, step: number, travel: number) {
  const index = Math.floor(position);
  const start = Math.min(travel, index * step);
  const t = clamp((position - index - 0.08) / 0.84);
  return start + Math.min(step, travel - start) * t * t * (3 - 2 * t);
}

export function CategoryRail({ eyebrow, title, children }: Props) {
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const slides = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const progress = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = section.current!;
    const bounds = viewport.current!;
    const panel = stage.current!;
    const scroller = slides.current!;
    const list = track.current!;
    const bar = progress.current!;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const desktop = matchMedia("(min-width: 64rem)");
    const steps = list.children.length - 1;
    let width = 0;
    let travel = 0;
    let step = 0;
    let distance = 0;
    let top = 0;
    let frame = 0;

    const sync = () => {
      frame = 0;
      let left;
      if (distance) {
        const ratio = clamp((top - root.getBoundingClientRect().top) / distance);
        left = desktop.matches ? ratio * travel : photoOffset(ratio * steps, step, travel);
        list.style.transform = `translate3d(${-left}px, 0, 0)`;
      } else {
        left = Math.min(travel, Math.max(0, scroller.scrollLeft));
      }
      bar.style.transform = `scaleX(${travel ? (width + left) / (width + travel) : 1})`;
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    const measure = () => {
      const height = bounds.offsetHeight;
      const header = bounds.offsetTop;
      const space = height - panel.offsetHeight;
      width = scroller.clientWidth;
      travel = Math.max(0, list.scrollWidth - width);
      step = steps > 0 ? list.children[1].getBoundingClientRect().left - list.children[0].getBoundingClientRect().left : 0;
      top = Math.round((space + header) / 2);
      distance = 0;
      if (motion.matches && travel && step && space >= header) {
        distance = desktop.matches ? Math.min(travel, height * 1.7) : height * 0.22 * steps;
      }
      root.toggleAttribute("data-pinned", distance > 0);
      root.style.setProperty("--rail-distance", distance + "px");
      root.style.setProperty("--rail-top", top + "px");
      scroller.tabIndex = distance ? -1 : 0;
      if (!distance) list.style.removeProperty("transform");
      scroll();
    };

    // Measure the stage independently of Safari's toolbar resize events.
    const resize = new ResizeObserver(measure);
    resize.observe(panel);
    if (!matchMedia("(pointer: coarse)").matches) resize.observe(bounds);
    const photos = shouldSaveData() ? null : new IntersectionObserver((entries, observer) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !(target instanceof HTMLImageElement)) continue;
        observer.unobserve(target);
        preparePhoto(target);
      }
    }, { root: scroller, rootMargin: "0px 90%" });
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (photos) list.querySelectorAll("img[loading=lazy]").forEach((image) => photos.observe(image));
        window.addEventListener("scroll", scroll, { passive: true });
        scroll();
      } else {
        photos?.disconnect();
        window.removeEventListener("scroll", scroll);
      }
    }, { rootMargin: "600px 0px" });
    visibility.observe(root);
    measure();
    motion.addEventListener("change", measure);
    scroller.addEventListener("scroll", scroll, { passive: true });
    return () => {
      resize.disconnect();
      photos?.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      motion.removeEventListener("change", measure);
      scroller.removeEventListener("scroll", scroll);
    };
  }, []);

  return (
    <section ref={section} className="category-rail relative bg-ink text-snow">
      <div ref={viewport} aria-hidden className="invisible absolute top-[4.25rem] h-svh" />
      <div ref={stage} className="category-stage container-edge mx-auto">
        <p className="text-eyebrow-soft text-accent">{eyebrow}</p>
        <h2 className="text-big">{title}</h2>
        <div ref={slides} role="region" aria-label={title} tabIndex={0}
          className="category-slides snap-row mt-4 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent lg:mt-5">
          <ul ref={track} className="flex gap-3 md:gap-4">{children}</ul>
        </div>
        <div aria-hidden className="mt-4 h-0.5 overflow-hidden rounded-full bg-white/20 lg:mt-5">
          <div ref={progress} className="h-full origin-left bg-accent" />
        </div>
      </div>
    </section>
  );
}
