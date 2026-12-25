"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { preparePhoto, shouldSaveData } from "@/lib/utils";

type Props = {
  eyebrow: string;
  title: string;
  previous: string;
  next: string;
  children: ReactNode;
};

export function CategoryRail({ eyebrow, title, previous, next, children }: Props) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const forward = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const root = section.current!;
    const panel = stage.current!;
    const list = track.current!;
    const bar = progress.current!;
    const prev = back.current!;
    const next = forward.current!;
    const desktop = matchMedia("(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let width = 0;
    let travel = 0;
    let distance = 0;
    let top = 0;
    let frame = 0;

    const updateControls = () => {
      const left = list.scrollLeft;
      const atStart = left < 1;
      const atEnd = left >= travel - 1;
      if (prev.disabled !== atStart) prev.disabled = atStart;
      if (next.disabled !== atEnd) next.disabled = atEnd;
      const ratio = travel ? (width + Math.min(travel, Math.max(0, left))) / (width + travel) : 1;
      bar.style.transform = `scaleX(${ratio})`;
    };
    const sync = () => {
      frame = 0;
      if (!distance) return;
      const ratio = (top - root.getBoundingClientRect().top) / distance;
      list.scrollLeft = Math.min(1, Math.max(0, ratio)) * travel;
    };
    const scroll = () => {
      if (!frame && distance) frame = requestAnimationFrame(sync);
    };
    const measure = () => {
      width = list.clientWidth;
      travel = Math.max(0, list.scrollWidth - width);
      const space = window.innerHeight - panel.offsetHeight;
      top = Math.round((space + 68) / 2);
      distance = desktop.matches && space >= 68 ? Math.min(travel, window.innerHeight * 1.7) : 0;
      root.toggleAttribute("data-pinned", distance > 0);
      root.style.setProperty("--rail-distance", distance + "px");
      root.style.setProperty("--rail-top", top + "px");
      sync();
      updateControls();
    };
    const step = (direction: number) => {
      if (!travel || list.children.length < 2) return;
      const amount = list.children[1].getBoundingClientRect().left - list.children[0].getBoundingClientRect().left;
      const left = Math.max(0, Math.min(travel, list.scrollLeft + direction * amount));
      if (distance) {
        const start = window.scrollY + root.getBoundingClientRect().top - top;
        window.scrollTo({ top: start + distance * left / travel, behavior: "smooth" });
      } else {
        const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
        list.scrollTo({ left, behavior: reduced ? "instant" : "smooth" });
      }
    };
    const goBack = () => step(-1);
    const goForward = () => step(1);
    const resize = new ResizeObserver(measure);
    resize.observe(panel);
    const photos = shouldSaveData() ? null : new IntersectionObserver((entries, observer) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !(target instanceof HTMLImageElement)) continue;
        observer.unobserve(target);
        preparePhoto(target);
      }
    }, { root: list, rootMargin: "0px 80%" });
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
    window.addEventListener("resize", measure);
    desktop.addEventListener("change", measure);
    list.addEventListener("scroll", updateControls, { passive: true });
    prev.addEventListener("click", goBack);
    next.addEventListener("click", goForward);
    return () => {
      resize.disconnect();
      photos?.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", measure);
      desktop.removeEventListener("change", measure);
      list.removeEventListener("scroll", updateControls);
      prev.removeEventListener("click", goBack);
      next.removeEventListener("click", goForward);
    };
  }, []);

  return (
    <section ref={section} className="category-rail bg-ink text-snow">
      <div ref={stage} className="category-stage container-edge mx-auto">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-eyebrow-soft text-accent">{eyebrow}</p>
            <h2 className="text-big">{title}</h2>
          </div>
          <div className="flex gap-2">
            <button type="button" ref={back} aria-label={previous} className="category-button"><ArrowLeft aria-hidden size={20} /></button>
            <button type="button" ref={forward} aria-label={next} className="category-button"><ArrowRight aria-hidden size={20} /></button>
          </div>
        </div>
        <ul ref={track} aria-label={title} className="category-slides flex gap-3 md:gap-4">
          {children}
        </ul>
        <div aria-hidden className="mt-5 h-0.5 overflow-hidden rounded-full bg-white/20">
          <div ref={progress} className="h-full origin-left bg-accent" />
        </div>
      </div>
    </section>
  );
}
