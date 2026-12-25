"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type SelectOption<T extends string = string> = {
  value: T;
  label: string;
  /** Shown as a tile with this text; the label stays the accessible name. */
  tile?: string;
  icon?: ReactNode;
  /** Neighbouring options with the same group share a heading. */
  group?: string;
};

// Phones get a sheet from the bottom edge, everything else a panel next to the button.
const SHEET = "(max-width: 639px), (pointer: coarse) and (max-height: 500px)";
const GAP = 16;
const NAV_HEIGHT = 72;

/** The nearest option above or below, so arrows work the same in a list and in a grid of tiles. */
function neighbour(items: HTMLElement[], from: number, down: boolean) {
  const at = items[from].getBoundingClientRect();
  let best = from;
  let bestScore = Infinity;
  items.forEach((item, i) => {
    const box = item.getBoundingClientRect();
    const dy = down ? box.top - at.top : at.top - box.top;
    if (dy < 2) return;
    const score = dy * 1000 + Math.abs(box.left - at.left);
    if (score < bestScore) { best = i; bestScore = score; }
  });
  return best;
}

export function Select<T extends string>({
  label, labelClassName, closeLabel, value, onChange, options, tone = "light", className,
}: {
  label: string;
  labelClassName: string;
  closeLabel: string;
  value: T;
  onChange: (value: T) => void;
  options: SelectOption<T>[];
  tone?: "light" | "dark";
  className?: string;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const selected = Math.max(0, options.findIndex((o) => o.value === value));
  const current = options[selected];
  const items = () => [...list.current!.querySelectorAll<HTMLElement>("[role=option]")];

  const reveal = (item?: HTMLElement) => {
    const box = list.current!;
    if (!item) return;
    if (item.offsetTop < box.scrollTop) box.scrollTop = item.offsetTop - 8;
    else if (item.offsetTop + item.offsetHeight > box.scrollTop + box.clientHeight) {
      box.scrollTop = item.offsetTop + item.offsetHeight - box.clientHeight + 8;
    }
  };

  const show = () => {
    const node = panel.current!;
    if (node.open) return;
    const sheet = matchMedia(SHEET).matches;
    node.toggleAttribute("data-sheet", sheet);
    node.removeAttribute("data-up");
    node.removeAttribute("data-end");
    node.style.removeProperty("--room");
    if (sheet) node.showModal();
    else {
      node.setAttribute("open", ""); // show() would also move focus and scroll the page to it.
      const box = trigger.current!.getBoundingClientRect();
      const below = innerHeight - box.bottom - GAP;
      const above = box.top - NAV_HEIGHT - GAP;
      const up = list.current!.scrollHeight > below && above > below;
      node.toggleAttribute("data-up", up);
      node.toggleAttribute("data-end", box.left + node.offsetWidth > document.documentElement.clientWidth - GAP);
      node.style.setProperty("--room", `${up ? above : below}px`);
    }
    setActive(selected);
    setOpen(true);
    list.current!.focus({ preventScroll: true });
    reveal(items()[selected]);
  };

  const hide = () => {
    panel.current!.close();
    trigger.current!.focus({ preventScroll: true });
  };

  const choose = (i: number) => {
    onChange(options[i].value);
    hide();
  };

  useEffect(() => {
    if (!open) return;
    const node = panel.current!;
    const outside = (e: Event) => {
      if (!node.hasAttribute("data-sheet") && !node.parentElement!.contains(e.target as Node)) node.close();
    };
    const media = matchMedia(SHEET);
    const close = () => node.close();
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    media.addEventListener("change", close);
    const root = document.documentElement;
    if (node.hasAttribute("data-sheet")) root.style.overflow = "hidden";
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      media.removeEventListener("change", close);
      root.style.overflow = "";
    };
  }, [open]);

  const move = (i: number) => {
    const next = Math.min(options.length - 1, Math.max(0, i));
    setActive(next);
    reveal(items()[next]);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const { key } = e;
    const now = Date.now();
    const typing = typed.current.text !== "" && now - typed.current.at < 600;
    if (key === "Tab") {
      if (!panel.current!.hasAttribute("data-sheet")) hide(); // Focus continues from the button.
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (key === "ArrowDown" || key === "ArrowUp") move(neighbour(items(), active, key === "ArrowDown"));
    else if (key === "ArrowRight" || key === "ArrowLeft") {
      if (!options[active].tile) return;
      move(active + (key === "ArrowRight" ? 1 : -1));
    } else if (key === "Home") move(0);
    else if (key === "End") move(options.length - 1);
    else if (key === "Escape") hide();
    else if (key === "Enter" || (key === " " && !typing)) choose(active);
    else if (key.length === 1) {
      const text = (typing ? typed.current.text : "") + key.toLocaleLowerCase();
      typed.current = { text, at: now };
      const hit = options.findIndex((o) => [o.tile, o.label].some((s) => s?.toLocaleLowerCase().startsWith(text)));
      if (hit >= 0) move(hit);
    } else return;
    e.preventDefault();
    e.stopPropagation();
  };

  const groups: { name?: string; tiles: boolean; from: number; items: SelectOption<T>[] }[] = [];
  options.forEach((option, i) => {
    const last = groups.at(-1);
    if (last && last.name === option.group && last.tiles === !!option.tile) last.items.push(option);
    else groups.push({ name: option.group, tiles: !!option.tile, from: i, items: [option] });
  });

  return (
    <div className={cn("select", className)} data-tone={tone}>
      <span id={id + "label"} className={labelClassName}>{label}</span>
      <div className="relative">
        <button
          ref={trigger} type="button" className="select-trigger"
          aria-haspopup="listbox" aria-expanded={open} aria-controls={id + "list"} aria-labelledby={`${id}label ${id}value`}
          onClick={() => (open ? hide() : show())}
          onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(); } }}
        >
          {current?.icon}
          <span id={id + "value"} className="min-w-0 flex-1">{current?.label}</span>
          <ChevronDown aria-hidden className="select-chevron" />
        </button>

        <dialog
          ref={panel} className="select-panel" aria-labelledby={id + "label"} data-lenis-prevent
          onClose={() => setOpen(false)}
          onClick={(e) => { if (e.target === e.currentTarget) hide(); }}
        >
          <div className="select-head">
            <span aria-hidden className="font-display text-2xl uppercase">{label}</span>
            <button type="button" onClick={hide} aria-label={closeLabel} className="-mr-3 grid size-11 place-items-center"><X className="size-5" /></button>
          </div>
          <div
            ref={list} id={id + "list"} role="listbox" tabIndex={-1} className="select-list"
            aria-labelledby={id + "label"} aria-activedescendant={open ? `${id}o${active}` : undefined}
            onKeyDown={onKeyDown}
          >
            {groups.map((group) => (
              <div key={group.from} role={group.name ? "group" : "presentation"} aria-label={group.name} className={group.tiles ? "@container" : undefined}>
                {group.name && <div aria-hidden className="select-group">{group.name}</div>}
                <div role="presentation" className={group.tiles ? "grid grid-cols-4 gap-1.5 @lg:grid-cols-8" : undefined}>
                  {group.items.map((option, k) => {
                    const i = group.from + k;
                    return (
                      <div
                        key={option.value} id={`${id}o${i}`} role="option" aria-selected={i === selected}
                        aria-label={option.tile ? option.label : undefined} data-active={i === active || undefined}
                        className={option.tile ? "select-tile" : "select-row"}
                        onPointerMove={() => { if (i !== active) setActive(i); }}
                        onClick={() => choose(i)}
                      >
                        {option.icon}
                        {option.tile ?? <span className="min-w-0 flex-1">{option.label}</span>}
                        {!option.tile && i === selected && <Check aria-hidden className="size-4 shrink-0" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </dialog>
      </div>
    </div>
  );
}
