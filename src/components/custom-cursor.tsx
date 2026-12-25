"use client";

import { useEffect, useRef } from "react";

const interactive = "a[href], button:enabled, summary, [role='option'], [role='button'], label:has(input[type='radio'])";

export function CustomCursor() {
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ring.current!;
    const fine = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let active = false;
    let frame = 0;
    let x = 0;
    let y = 0;

    const paint = () => {
      frame = 0;
      node.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    const move = (event: PointerEvent) => {
      if (!active) return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const hide = () => {
      active = false;
      node.removeAttribute("data-visible");
      node.removeAttribute("data-pressed");
    };
    const over = (event: PointerEvent) => {
      const target = event.target;
      if (!fine.matches || event.pointerType !== "mouse" || !(target instanceof Element) ||
        !target.closest(interactive) || target.closest("dialog:modal, .leaflet-container")) {
        hide();
        return;
      }
      active = true;
      move(event);
      node.setAttribute("data-visible", "");
    };
    const press = () => { if (active) node.setAttribute("data-pressed", ""); };
    const release = () => node.removeAttribute("data-pressed");

    const listen = () => {
      hide();
      if (!fine.matches) return;
      window.addEventListener("pointerover", over);
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerdown", press);
      window.addEventListener("pointerup", release);
      window.addEventListener("blur", hide);
      document.addEventListener("pointerleave", hide);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener("pointerover", over);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("blur", hide);
      document.removeEventListener("pointerleave", hide);
    };
    const update = () => { stop(); listen(); };
    listen();
    fine.addEventListener("change", update);
    return () => {
      stop();
      fine.removeEventListener("change", update);
    };
  }, []);

  return <div ref={ring} aria-hidden className="cursor-ring" />;
}
