"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Check, Download, Images, LayoutGrid, LoaderCircle, Maximize2, Palette, Pencil, Redo2, RotateCcw, Share2, Shuffle, Undo2, Upload, X,
} from "lucide-react";
import { createUpload } from "@/app/admin/instagram/actions";
import { normalize } from "@/lib/data";
import imageLoader from "@/lib/image-loader";
import {
  COLORS, FIRST_POST, FORMATS, KINDS, SITE_PHOTOS, fileName, gallery, newPost, problemWith, restyle, shotOf,
  type Kind, type Photo, type Post, type Shot,
} from "@/lib/instagram";
import { cn } from "@/lib/utils";
import { Caption, Content, slotName, type Edit } from "./content";
import { Preview } from "./preview";

const MAX_SIDE = 2560;
const BUTTON = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition disabled:cursor-default disabled:opacity-45";
const LIGHT = "border border-line-strong bg-white enabled:hover:border-primary enabled:hover:text-primary";
const CHOICE = "min-h-11 rounded-lg border px-3 text-sm font-semibold transition hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary/5 aria-pressed:text-primary";
const ICON = "grid size-11 shrink-0 place-items-center rounded-xl text-cold hover:bg-paper hover:text-primary disabled:opacity-35";
const LABEL = "mb-2 block text-sm font-semibold";

async function savePng(node: HTMLElement, post: Post) {
  const { toBlob } = await import("html-to-image");
  const { width, height } = FORMATS[post.format];
  await Promise.all([document.fonts.ready, ...Array.from(node.querySelectorAll("img"), (image) => image.decode())]);
  const settings = { width, height, pixelRatio: 1, includeQueryParams: true };
  // Safari leaves pictures out of the first render, so the second one is kept.
  await toBlob(node, settings);
  const blob = await toBlob(node, settings);
  if (!blob) throw new Error("empty image");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = fileName(post);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  return new File([blob], link.download, { type: "image/png" });
}

/** Smaller copy: enough for Instagram and light on storage. Also drops the location saved in the photo. PNG keeps its transparency. */
async function shrink(file: File) {
  const type = file.type === "image/png" ? "image/png" : "image/jpeg";
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("empty image"))), type, 0.9));
}

function Modal({ children, label, close }: { children: ReactNode; label: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    node.showModal();
    return () => {
      node.close();
      root.style.overflow = overflow;
    };
  }, []);
  return (
    <dialog
      ref={dialog} aria-label={label} onCancel={close} onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      className="fixed inset-0 m-auto max-h-[94dvh] w-[min(96vw,68rem)] max-w-none rounded-2xl bg-white text-ink shadow-2xl backdrop:bg-ink/70"
    >
      <div>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white py-2 pr-2 pl-5 sm:pl-6">
          <h2 className="font-sans text-xl font-bold normal-case">{label}</h2>
          <button type="button" className={ICON} aria-label="Close" onClick={close}><X className="size-5" /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

const GROUPS: Record<string, Kind[]> = {
  Social: ["announcement", "photo", "recap", "countdown", "quote", "partner", "numbers"],
  Games: ["match", "schedule", "result", "results", "standings"],
  Players: ["mvp", "leaders", "five"],
  Teams: ["club", "clubs", "country", "champion"],
};

function Templates({ post, daysLeft, photos, choose }: { post: Post; daysLeft: number; photos: Photo[]; choose: (post: Post) => void }) {
  const [group, setGroup] = useState("All");
  const [seed, setSeed] = useState(0);
  const { lang, format, club, country, effects, mono, logo, footer, modern } = post;
  const cards = gallery(seed, { ...FIRST_POST, lang, format, club, country, effects, mono, logo, footer, modern }, photos);
  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Template group" className="flex flex-wrap gap-1">
          {["All", ...Object.keys(GROUPS)].map((key) => (
            <button key={key} type="button" aria-pressed={group === key} onClick={() => setGroup(key)}
              className="min-h-10 rounded-full px-3 text-sm font-semibold hover:bg-paper aria-pressed:bg-ink aria-pressed:text-white">
              {key}
            </button>
          ))}
        </div>
        <button type="button" className={cn(BUTTON, LIGHT)} onClick={() => setSeed((old) => old + 1)}>
          <Shuffle aria-hidden className="size-4" /> Shuffle designs
        </button>
      </div>
      <p className="mt-3 mb-5 text-sm text-cold">Sample scores, players and winners are for preview only. Your own game data stays when you switch designs.</p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {cards.filter(({ kind }) => group === "All" || GROUPS[group].includes(kind)).map((card) => (
          <button key={card.kind} type="button" aria-label={KINDS[card.kind].label} onClick={() => choose(card)}
            className="group block w-full self-start rounded-xl text-left">
            <div className={cn("overflow-hidden rounded-xl ring-offset-2 transition group-hover:ring-2 group-hover:ring-primary", post.kind === card.kind && "ring-2 ring-primary")}>
              <Preview post={card} daysLeft={daysLeft} thumbnail />
            </div>
            <span className="mt-2 flex items-center justify-between text-sm font-semibold">
              {KINDS[card.kind].label}{post.kind === card.kind && <Check aria-hidden className="size-4 text-primary" />}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

const STYLE_KEY = "bt-organization.social-style.v1";
type Style = Pick<Post, "color" | "accent" | "modern" | "effects" | "mono" | "logo" | "footer">;

function styleOf({ color, accent, modern, effects, mono, logo, footer }: Style): Style {
  return { color, accent, modern, effects, mono, logo, footer };
}

function savedStyle() {
  try {
    const raw = localStorage.getItem(STYLE_KEY);
    if (!raw) return null;
    const style: Style = JSON.parse(raw);
    if (!Object.hasOwn(COLORS, style.color) || (style.accent !== "" && !/^#[a-f0-9]{6}$/i.test(style.accent))) return null;
    if ([style.modern, style.effects, style.mono, style.logo, style.footer].some((v) => typeof v !== "boolean")) return null;
    return styleOf(style);
  } catch {
    return null;
  }
}

function Design({ post, set }: Edit) {
  const [saved, setSaved] = useState(savedStyle);
  const [error, setError] = useState(false);
  const current = styleOf(post);
  const same = saved && JSON.stringify(current) === JSON.stringify(saved);
  const save = () => {
    try {
      localStorage.setItem(STYLE_KEY, JSON.stringify(current));
      setSaved(current);
      setError(false);
    } catch {
      setError(true);
    }
  };
  const { looks, shots } = KINDS[post.kind];
  const hasLogo = !["clubs", "five"].includes(post.kind) && !(post.kind === "mvp" && !post.look) && !(post.kind === "photo" && post.look !== 2);
  const switches = [
    ["effects", "Light effects", true],
    ["mono", "Black & white photos", shots[post.look] > 0 && !(post.kind === "partner" && post.look === 1)],
    ["logo", "Tournament logo", hasLogo],
    ["footer", "Instagram, dates and city", true],
  ] as const;
  return (
    <div className="space-y-5">
      {looks.length > 1 && (
        <div>
          <span className={LABEL}>Layout</span>
          <div role="group" aria-label="Layout" className="flex flex-wrap gap-2">
            {looks.map((look, i) => (
              <button key={look} type="button" aria-pressed={post.look === i} className={cn(CHOICE, "grow")} onClick={() => set({ look: i })}>{look}</button>
            ))}
          </div>
        </div>
      )}
      <div>
        <span className={LABEL}>Typography</span>
        <div role="group" aria-label="Typography" className="grid grid-cols-2 gap-2">
          <button type="button" className={cn(CHOICE, "font-display text-base font-normal uppercase")} aria-pressed={!post.modern} onClick={() => set({ modern: false })}>Classic</button>
          <button type="button" className={cn(CHOICE, "text-base font-black tracking-tight uppercase")} aria-pressed={post.modern} onClick={() => set({ modern: true })}>Modern</button>
        </div>
      </div>
      <div>
        <span className={LABEL}>Colour palette</span>
        <div role="group" aria-label="Colour palette" className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {(Object.keys(COLORS) as Post["color"][]).map((color) => {
            const palette = COLORS[color];
            return (
              <button key={color} type="button" aria-pressed={post.color === color} className={cn(CHOICE, "p-1.5 text-xs")} onClick={() => set({ color, accent: "" })}>
                <span className="mb-1.5 grid h-9 place-items-center rounded-md" style={{ background: `linear-gradient(115deg, ${palette.tone} 66%, ${palette.accent} 66%)` }}>
                  {post.color === color && <Check aria-hidden className={cn("mr-3 size-4", color === "ice" ? "text-ink" : "text-white")} />}
                </span>
                {palette.label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 text-sm font-semibold">
        <label className="flex flex-1 cursor-pointer items-center justify-between gap-2">
          Accent colour
          <span className="flex items-center gap-2 font-mono text-xs font-normal text-cold uppercase">
            {post.accent || COLORS[post.color].accent}
            <input type="color" className="size-11 cursor-pointer rounded-lg border p-1" value={post.accent || COLORS[post.color].accent} onChange={(e) => set({ accent: e.target.value })} />
          </span>
        </label>
        {post.accent && <button type="button" className={ICON} aria-label="Reset accent colour" onClick={() => set({ accent: "" })}><RotateCcw className="size-4" /></button>}
      </div>
      <div className="divide-y border-y">
        {switches.filter(([, , show]) => show).map(([key, label]) => (
          <button key={key} type="button" role="switch" aria-checked={post[key]} onClick={() => set({ [key]: !post[key] })}
            className="group flex min-h-12 w-full items-center justify-between gap-2 text-sm font-medium">
            {label}
            <span className="flex h-6 w-11 items-center rounded-full bg-slate-300 px-1 transition group-aria-checked:bg-primary">
              <span className="size-4 rounded-full bg-white shadow-sm transition-transform group-aria-checked:translate-x-5" />
            </span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={cn(BUTTON, LIGHT, "grow")} disabled={!!same} onClick={save}>
          {same && <Check className="size-4" />}{same ? "Style saved" : saved ? "Update saved style" : "Save my style"}
        </button>
        {saved && !same && <button type="button" className={cn(BUTTON, "grow bg-ink text-white hover:bg-primary")} onClick={() => set(saved)}>Apply my style</button>}
        <p role="status" className="w-full text-xs text-cold">{error ? "This browser could not save the style." : "Keep colours, typography and display settings in this browser."}</p>
      </div>
    </div>
  );
}

type StudioProps = {
  initialKind: Kind;
  start: "templates" | "content" | "photos";
  uploaded: Photo[];
  storage: "ready" | "off" | "error";
  daysLeft: number;
};

function Thumbnail({ url, className }: { url: string; className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the source can be a local object URL or a private, signed upload
    <img src={imageLoader({ src: url, width: 320 })} alt="" loading="lazy" className={className} />
  );
}

function Photos({ post, set, slot, select, uploaded, storage, upload }: Edit & {
  slot: number; select: (index: number) => void; upload: (files: File[]) => void;
} & Pick<StudioProps, "uploaded" | "storage">) {
  const [source, setSource] = useState<"site" | "mine">(uploaded.some((p) => p.url === post.shots[slot].url) ? "mine" : "site");
  const [query, setQuery] = useState("");
  const slots = KINDS[post.kind].shots[post.look];
  const shot = post.shots[slot];
  const change = (patch: Partial<Shot>) => set({ shots: post.shots.map((s, i) => i === slot ? { ...s, ...patch } : s) });
  const term = normalize(query);
  const list = source === "site" ? SITE_PHOTOS.filter((p) => p.keywords.includes(term)) : uploaded;
  return (
    <div className="space-y-4">
      {slots > 1 && (
        <div role="group" aria-label="Photo to edit" className="flex flex-wrap gap-2">
          {post.shots.slice(0, slots).map((item, i) => (
            <button key={i} type="button" className={cn(CHOICE, "flex grow items-center justify-center gap-2 px-2 py-1.5 text-xs")} aria-pressed={slot === i} onClick={() => select(i)}>
              <Thumbnail url={item.url} className="size-8 rounded-md object-cover" />{slotName(post, i)}
            </button>
          ))}
        </div>
      )}
      <label className="flex min-h-16 cursor-pointer items-center justify-center gap-3 rounded-xl border border-dashed border-primary/60 bg-primary/5 p-3 text-sm font-semibold text-primary transition hover:bg-primary/10 focus-within:outline-2">
        <Upload aria-hidden className="size-5" />{post.kind === "partner" && !slot ? "Upload logo" : "Upload photos"}
        <input
          type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            if (files.length) { setSource("mine"); upload(files); }
          }}
        />
      </label>
      {storage === "off" && <p className="text-xs text-cold">Uploads are available only while this page is open.</p>}
      {storage === "error" && <p role="alert" className="text-sm text-amber-800">Saved photos could not be loaded. You can still add photos here.</p>}
      <div className="rounded-xl bg-paper px-4 py-3">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="text-sm font-semibold">Adjust crop</span>
          <button type="button" className="flex min-h-9 items-center gap-1.5 text-xs font-semibold text-primary" onClick={() => change(shotOf(shot.url))}>
            <RotateCcw aria-hidden className="size-3.5" /> Reset
          </button>
        </div>
        {([["zoom", "Zoom", 1, 4, 0.05], ["x", "Horizontal", 0, 100, 1], ["y", "Vertical", 0, 100, 1]] as const).map(([key, label, min, max, step]) => (
          <label key={key} className="flex items-center gap-2 text-xs font-medium text-cold">
            <span className="w-16">{label}</span>
            <input type="range" min={min} max={max} step={step} value={shot[key]} className="h-9 min-w-0 flex-1 cursor-pointer accent-primary" onChange={(e) => change({ [key]: Number(e.target.value) })} />
            <span className="w-10 text-right tabular-nums">{key === "zoom" ? `${shot[key].toFixed(2)}×` : `${shot[key]}%`}</span>
          </label>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Photo library">
        <button type="button" aria-pressed={source === "site"} className={cn(CHOICE, "grow")} onClick={() => setSource("site")}>Tournament ({SITE_PHOTOS.length})</button>
        <button type="button" aria-pressed={source === "mine"} className={cn(CHOICE, "grow")} onClick={() => setSource("mine")}>Uploads ({uploaded.length})</button>
      </div>
      {source === "site" && <input type="search" aria-label="Search tournament photos" placeholder="Search photos" className="h-11 w-full rounded-xl border border-line-strong px-3" value={query} onChange={(e) => setQuery(e.target.value)} />}
      {list.length ? (
        <div className="grid max-h-80 grid-cols-3 gap-2 overflow-y-auto p-1 sm:grid-cols-4">
          {list.map((photo, i) => (
            <button key={photo.id} type="button" aria-label={photo.name ?? `Upload ${i + 1}`} title={photo.name}
              className="relative aspect-[4/3] overflow-hidden rounded-lg bg-paper ring-primary ring-offset-2 hover:opacity-80 aria-pressed:ring-2"
              aria-pressed={photo.url === shot.url} onClick={() => change(shotOf(photo.url))}>
              <Thumbnail url={photo.url} className="size-full object-cover" />
              {photo.url === shot.url && <span className="absolute right-1 bottom-1 rounded-full bg-primary p-1 text-white"><Check className="size-3.5" /></span>}
            </button>
          ))}
        </div>
      ) : <p className="text-sm text-cold">{source === "site" ? "No photos found." : "Add a JPG, PNG or WebP photo above."}</p>}
    </div>
  );
}

const PANELS = [
  ["content", "Content", Pencil],
  ["design", "Design", Palette],
  ["photos", "Photos", Images],
] as const;

type History = { past: Post[]; post: Post; future: Post[] };

export function Studio({ initialKind, start, uploaded, storage, daysLeft }: StudioProps) {
  const poster = useRef<HTMLDivElement>(null);
  const editor = useRef<HTMLDivElement>(null);
  const lastInput = useRef<Element | null>(null);
  const urls = useRef(new Set<string>());
  const [history, setHistory] = useState<History>(() => {
    const post = newPost(initialKind);
    if (start === "photos" && initialKind === "photo") post.look = 2;
    return { post, past: [], future: [] };
  });
  const { past, post, future } = history;
  const [panel, setPanel] = useState<(typeof PANELS)[number][0]>(start === "photos" ? "photos" : "content");
  const [modal, setModal] = useState<"templates" | "preview" | null>(start === "templates" ? "templates" : null);
  const [slot, setSlot] = useState(0);
  const [local, setLocal] = useState<Photo[]>([]);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [shareable, setShareable] = useState<File | null>(null);

  useEffect(() => {
    const created = urls.current;
    return () => { created.forEach((url) => URL.revokeObjectURL(url)); };
  }, []);

  const kind = KINDS[post.kind];
  const slots = kind.shots[post.look];
  const active = Math.max(0, Math.min(slot, slots - 1));
  const tab = panel === "photos" && !slots ? "design" : panel;
  const library = [...local, ...uploaded];
  const photos = [...library, ...SITE_PHOTOS];
  const problem = problemWith(post);
  const { width, height } = FORMATS[post.format];

  const set = (change: Partial<Post>) => {
    const field = document.activeElement;
    const editing = field instanceof HTMLTextAreaElement || (field instanceof HTMLInputElement && field.type !== "file");
    const continuing = editing && lastInput.current === field;
    lastInput.current = editing ? field : null;
    if (Object.keys(change).some((key) => key !== "caption")) {
      setShareable(null);
      setMessage("");
    }
    setHistory((old) => ({
      post: { ...old.post, ...change }, past: continuing ? old.past : [...old.past.slice(-49), old.post], future: [],
    }));
  };

  const step = (direction: "undo" | "redo") => {
    lastInput.current = null;
    setMessage("");
    setShareable(null);
    setSlot(0);
    if (direction === "undo" && past.length) {
      setHistory({ past: past.slice(0, -1), post: past[past.length - 1], future: [post, ...future] });
    } else if (direction === "redo" && future.length) {
      setHistory({ past: [...past, post], post: future[0], future: future.slice(1) });
    }
  };

  const choose = (card: Post) => {
    const { kind, color, look, shots } = card;
    set({ kind, color, look, shots, accent: "", ...(kind === post.kind ? {} : { title: "", subtitle: null, caption: null }) });
    setSlot(0);
    setPanel("content");
    setModal(null);
    editor.current?.scrollIntoView({ block: "start" });
  };

  const download = async () => {
    if (!poster.current || problem || busy) return;
    setBusy("Preparing PNG…");
    setMessage("");
    try {
      const file = await savePng(poster.current, post);
      if (navigator.canShare?.({ files: [file] })) setShareable(file);
      setMessage("PNG ready.");
    } catch (error) {
      console.error(error);
      setMessage("Could not export the image. Check that each photo is visible and try again.");
    } finally {
      setBusy("");
    }
  };

  const share = async () => {
    if (!shareable) return;
    try {
      await navigator.share({ files: [shareable] });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setMessage("Open the downloaded PNG to share it.");
    }
  };

  const upload = async (files: File[]) => {
    const added: Photo[] = [];
    const failed: string[] = [];
    let temporary = 0;
    for (const [index, file] of files.entries()) {
      setBusy(`Adding photo ${index + 1} of ${files.length}…`);
      try {
        const blob = await shrink(file);
        const url = URL.createObjectURL(blob);
        urls.current.add(url);
        added.push({ id: url, url, name: file.name });
        if (storage === "off") continue;
        try {
          const target = await createUpload(blob.type === "image/png" ? "png" : "jpg");
          if ("error" in target) throw new Error(target.error);
          const res = await fetch(target.url, { method: "PUT", headers: { "Content-Type": blob.type }, body: blob });
          if (!res.ok) throw new Error(`upload ${res.status}`);
        } catch (error) {
          console.error(error);
          temporary++;
        }
      } catch (error) {
        console.error(error);
        failed.push(file.name);
      }
    }
    if (added.length) {
      setLocal((old) => [...added, ...old]);
      set({ shots: post.shots.map((shot, i) => {
        const photo = added[i - active];
        return i < slots && photo ? shotOf(photo.url) : shot;
      }) });
    }
    setBusy("");
    setMessage([
      added.length ? `Added ${added.length} ${added.length === 1 ? "photo" : "photos"}.` : "",
      temporary ? `Storage unavailable for ${temporary}. Those photos are only on this page.` : "",
      failed.length ? `Could not open ${failed.join(", ")}. Use JPG, PNG or WebP.` : "",
    ].filter(Boolean).join(" "));
  };

  return (
    <div ref={editor}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-6">
        <h1 className="font-sans text-[1.75rem] font-bold tracking-tight normal-case sm:text-[2.125rem]">Social studio</h1>
        <button type="button" disabled={!!busy} className={cn(BUTTON, "bg-ink text-white hover:bg-primary")} onClick={() => setModal("templates")}>
          <LayoutGrid aria-hidden className="size-4" /> Templates
        </button>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-6">
        <div className="top-2 z-10 rounded-2xl border bg-white shadow-card lg:sticky lg:top-4 [@media(min-height:45rem)]:sticky">
          <div className="flex items-center justify-between gap-1 p-1.5 sm:p-3">
            <div role="group" aria-label="Image format" className="flex items-center gap-1 rounded-xl bg-paper p-1">
              {(Object.keys(FORMATS) as Post["format"][]).map((format) => (
                <button key={format} type="button" aria-pressed={format === post.format} disabled={!!busy}
                  className="flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2.5 text-[13px] font-semibold text-cold transition hover:text-primary aria-pressed:bg-white aria-pressed:text-primary aria-pressed:shadow-sm sm:px-4 sm:text-sm"
                  onClick={() => set({ format })}>
                  {FORMATS[format].label} <span className="hidden text-xs opacity-70 sm:inline">{FORMATS[format].ratio}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center">
              <button type="button" title="Undo" aria-label="Undo" disabled={!past.length || !!busy} className={ICON} onClick={() => step("undo")}><Undo2 className="size-[18px]" /></button>
              <button type="button" title="Redo" aria-label="Redo" disabled={!future.length || !!busy} className={ICON} onClick={() => step("redo")}><Redo2 className="size-[18px]" /></button>
            </div>
          </div>
          <div className="relative flex items-center justify-center bg-[#e5ebf5] bg-[radial-gradient(#bdcbe0_0.8px,transparent_0.9px)] bg-size-[16px_16px] p-3 sm:p-5 [--art-height:min(31svh,360px)] lg:[--art-height:clamp(320px,calc(100svh_-_380px),650px)]">
            <div className="w-full overflow-hidden rounded-sm shadow-[0_12px_38px_-10px_rgba(0,22,56,.40)]" style={{ maxWidth: `calc(var(--art-height) * ${width / height})` }}>
              <Preview post={post} daysLeft={daysLeft} posterRef={poster} />
            </div>
            <button type="button" title="Enlarge preview" aria-label="Enlarge preview" onClick={() => setModal("preview")} className={cn(ICON, "absolute top-2 right-2 bg-white/95 shadow-sm sm:top-3 sm:right-3")}>
              <Maximize2 className="size-4" />
            </button>
          </div>
          <div className="p-2.5 sm:p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-auto px-1 font-mono text-[11px] text-cold">{width} × {height} px</span>
              {shareable && <button type="button" title="Share PNG" aria-label="Share PNG" className={cn(BUTTON, LIGHT)} onClick={share} disabled={!!busy}>
                <Share2 className="size-4" /><span className="hidden sm:inline">Share</span>
              </button>}
              <button type="button" disabled={!!busy || !!problem} onClick={download} aria-describedby="export-status"
                className={cn(BUTTON, "bg-primary px-5 text-white enabled:hover:bg-primary-deep")}>
                {busy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : <Download aria-hidden className="size-4" />} Download PNG
              </button>
            </div>
            <div id="export-status" role="status" className={cn("mt-2 max-h-20 overflow-y-auto px-1 text-sm wrap-anywhere empty:hidden", problem ? "text-amber-800" : "text-cold")}>
              {busy || [message, problem].filter(Boolean).join(" ")}
            </div>
          </div>
        </div>

        <div className="min-w-0 space-y-4" onPointerDownCapture={() => { lastInput.current = null; }} onBlurCapture={() => { lastInput.current = null; }}>
          <fieldset disabled={!!busy} className="min-w-0 rounded-2xl border bg-white shadow-card">
            <legend className="sr-only">Edit {kind.label}</legend>
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4 sm:px-6 sm:pt-5">
              <h2 className="font-sans text-xl font-bold tracking-tight normal-case">{kind.label}</h2>
              <button type="button" onClick={() => { set(restyle(post, Date.now(), photos)); setSlot(0); }} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
                <Shuffle aria-hidden className="size-4" /> Shuffle look
              </button>
            </div>
            <div role="group" aria-label="Editing tools" className="flex border-b px-4 sm:px-6">
              {PANELS.map(([key, label, Icon]) => key === "photos" && !slots ? null : (
                <button type="button" key={key} onClick={() => setPanel(key)} aria-pressed={key === tab}
                  className="flex min-h-13 flex-1 items-center justify-center gap-1.5 border-b-[3px] border-transparent text-sm font-semibold text-cold transition hover:text-primary aria-pressed:border-primary aria-pressed:text-primary">
                  <Icon aria-hidden className="size-4" />{label}
                </button>
              ))}
            </div>
            <div className="p-4 sm:p-6">
              {tab === "content" && (
                <>
                  <Content post={post} set={set} daysLeft={daysLeft} />
                  {slots > 0 && <button type="button" onClick={() => { setSlot(0); setPanel("photos"); editor.current?.scrollIntoView({ block: "start" }); }} className={cn(BUTTON, LIGHT, "mt-5 w-full py-2")}>
                    <Thumbnail url={post.shots[0].url} className="h-8 w-11 rounded-md object-cover" />
                    {post.kind === "partner" ? "Change logo or background" : slots > 1 ? "Change photos" : "Change photo"}
                  </button>}
                </>
              )}
              {tab === "design" && <Design post={post} set={set} />}
              {tab === "photos" && <Photos post={post} set={set} slot={active} select={setSlot} uploaded={library} storage={storage} upload={upload} />}
            </div>
          </fieldset>
          <Caption key={post.kind} post={post} set={set} daysLeft={daysLeft} disabled={!!problem} />
        </div>
      </div>

      {modal === "templates" && (
        <Modal label="Choose a template" close={() => setModal(null)}>
          <Templates post={post} daysLeft={daysLeft} photos={photos} choose={choose} />
        </Modal>
      )}
      {modal === "preview" && (
        <Modal label={`${kind.label} · ${width} × ${height} px`} close={() => setModal(null)}>
          <div className="bg-paper p-3 sm:p-5">
            <div className="mx-auto w-full shadow-lift" style={{ maxWidth: `calc(76dvh * ${width / height})` }}><Preview post={post} daysLeft={daysLeft} /></div>
          </div>
        </Modal>
      )}
    </div>
  );
}
