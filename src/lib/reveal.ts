// Shows content as it scrolls into view. Everything is visible until this runs, and
// anything that arrives during a fast scroll or a jump is shown at once, never faded in late.
type Shown = (instant: boolean) => void;

const FAST = 1.2; // px per ms: at this speed a section crosses a laptop screen in under a second
const pending = new Map<Element, Shown | undefined>();
let observer: IntersectionObserver | undefined;
let lastY = 0;
let lastTime = 0;
let speed = 0;

function track() {
  const now = performance.now();
  speed = Math.abs(scrollY - lastY) / Math.min(100, Math.max(16, now - lastTime));
  lastY = scrollY;
  lastTime = now;
}

function show(el: Element, instant: boolean, delay = 0) {
  const done = pending.get(el);
  pending.delete(el);
  observer?.unobserve(el);
  if (el instanceof HTMLElement && el.hasAttribute("data-reveal")) {
    if (delay) el.style.setProperty("--reveal-delay", delay + "s");
    el.dataset.shown = instant ? "now" : "";
    // "now" switches the transition off for one frame only, so hover transitions keep working.
    if (instant) requestAnimationFrame(() => requestAnimationFrame(() => { el.dataset.shown = ""; }));
  }
  done?.(instant);
}

function start() {
  document.documentElement.classList.add("reveal-on");
  addEventListener("scroll", track, { passive: true });
  // The root reaches far above the screen, so content that a jump carried past still counts as seen.
  observer = new IntersectionObserver((entries) => {
    const fast = performance.now() - lastTime < 200 && speed > FAST;
    const groups = new Map<Element, number>();
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const instant = fast || entry.boundingClientRect.top < innerHeight * 0.6;
      const group = instant ? null : entry.target.parentElement?.closest<HTMLElement>("[data-reveal-group]");
      const place = group ? groups.get(group) ?? 0 : 0;
      if (group) groups.set(group, place + 1);
      show(entry.target, instant, group ? Math.min(place, 8) * Number(group.dataset.revealGroup) : 0);
    }
  }, { rootMargin: "100000px 0px -6% 0px" });
}

/** Calls `shown` once when `el` first comes into view; `instant` means no entrance animation. */
export function watchReveal(el: Element, shown?: Shown) {
  if (!observer) start();
  pending.set(el, shown);
  if (el.getBoundingClientRect().top < innerHeight || matchMedia("(prefers-reduced-motion: reduce)").matches) show(el, true);
  else observer!.observe(el);
  return () => {
    pending.delete(el);
    observer?.unobserve(el);
  };
}
