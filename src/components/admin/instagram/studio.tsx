"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Download, Plus, Shuffle, Trash2, Upload } from "lucide-react";
import { createUpload } from "@/app/admin/instagram/actions";
import { Select, type SelectOption } from "@/components/select";
import { ANNOUNCED_CLUBS } from "@/lib/data";
import { CATEGORIES, COUNTRIES, COURTS } from "@/lib/facts";
import {
  COLORS, DAYS, FIRST_POST, FORMATS, KINDS, MAX_ROWS, POSITIONS, SITE_PHOTOS, STAGES, STATS,
  emptyData, emptyRow, fileName, gallery, problemWith, restyle, shotOf, type Kind, type Photo, type Post, type Shot,
} from "@/lib/instagram";
import { cn } from "@/lib/utils";
import { Poster } from "./poster";

const LABEL = "mb-1.5 block text-sm font-medium";
const FIELD = "h-11 w-full rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] bg-[var(--color-snow)] px-3 text-base";
const BUTTON = "inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] px-4 text-sm font-semibold disabled:opacity-50";
const DARK = "bg-[var(--color-ink)] text-[var(--color-snow)]";
const LIGHT = "border border-[var(--color-line-strong)] bg-[var(--color-snow)]";
const CARD = "rounded-[var(--radius-md)] border border-[var(--color-line-strong)] p-4";

const MAX_SIDE = 2560;
const options = <T extends string>(list: Record<T, string>) =>
  (Object.entries(list) as [T, string][]).map(([value, label]) => ({ value, label }));
const clubOptions = ANNOUNCED_CLUBS.map(({ name, country }) => ({ value: name, label: name, group: country?.en ?? "Other" }));
const categoryOptions = CATEGORIES.map(({ code, name }) => ({ value: code as string, label: name.en }));
const courtOptions = [{ value: "", label: "Not shown" }, ...COURTS.map((name) => ({ value: name as string, label: name as string }))];
const STAGE_NAMES = { group: "Group stage", semifinal: "Semifinal", final: "Final" };
const DAY_NAMES = { thu: "Thursday 21", fri: "Friday 22", sat: "Saturday 23", sun: "Sunday 24" };
const STAT_NAMES = { pts: "Points", reb: "Rebounds", ast: "Assists", val: "Index" };
const POSITION_NAMES = { C: "Centre", PF: "Power forward", SF: "Small forward", SG: "Shooting guard", PG: "Point guard" };

const digits = (value: string) => value.replace(/\D/g, "").slice(0, 3);

async function savePng(node: HTMLElement, post: Post) {
  const { toBlob } = await import("html-to-image");
  const { width, height } = FORMATS[post.format];
  const settings = { width, height, pixelRatio: 1 };
  // Safari leaves pictures out of the first render, so the second one is kept.
  await toBlob(node, settings);
  const blob = await toBlob(node, settings);
  if (!blob) throw new Error("empty image");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = fileName(post);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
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

/** Shows a full-size poster scaled to the width available. */
function Preview({ post, children }: { post: Post; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const { width, height } = FORMATS[post.format];
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / width));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, [width]);
  return (
    <div ref={box} className="relative w-full overflow-hidden" style={{ aspectRatio: `${width} / ${height}` }}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${scale})`, visibility: scale ? "visible" : "hidden" }}>{children}</div>
    </div>
  );
}

function Pick<T extends string>({ label, value, onChange, options: list }: {
  label: string; value: T; onChange: (value: T) => void; options: SelectOption<T>[];
}) {
  return <Select label={label} labelClassName={LABEL} closeLabel="Close" value={value} onChange={onChange} options={list} />;
}

function Field({ label, value, onChange, numeric, type, className }: {
  label: string; value: string; onChange: (value: string) => void; numeric?: boolean; type?: string; className?: string;
}) {
  return (
    <label className={className}><span className={LABEL}>{label}</span>
      <input
        className={cn(FIELD, numeric && "text-center")} type={type ?? "text"} inputMode={numeric ? "numeric" : undefined} maxLength={80}
        value={value} onChange={(e) => onChange(numeric ? digits(e.target.value) : e.target.value)}
      />
    </label>
  );
}

const replaceAt = <T,>(list: T[], i: number, change: Partial<T>) => list.map((item, j) => (j === i ? { ...item, ...change } : item));

type Edit = { post: Post; set: (change: Partial<Post>) => void };

function GameFields({ post, set }: Edit) {
  const single = post.kind === "result" || post.kind === "match";
  const scores = post.kind === "result" || post.kind === "results";
  const rows = single ? post.rows.slice(0, 1) : post.rows;
  return (
    <div className="space-y-4">
      {rows.map((row, i) => {
        const change = (part: Partial<typeof row>) => set({ rows: replaceAt(post.rows, i, part) });
        return (
          <fieldset key={i} className={CARD}>
            <div className="flex items-center justify-between gap-3">
              <legend className="contents"><span className="font-semibold">Game {single ? "" : i + 1}</span></legend>
              {!single && rows.length > 1 && (
                <button type="button" aria-label={`Remove game ${i + 1}`} className="grid size-11 place-items-center" onClick={() => set({ rows: post.rows.filter((_, j) => j !== i) })}><Trash2 className="size-4" /></button>
              )}
            </div>
            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              {(["home", "away"] as const).map((side) => (
                <div key={side} className="flex items-end gap-3">
                  <div className="min-w-0 flex-1"><Pick label={side === "home" ? "First club" : "Second club"} value={row[side]} onChange={(value) => change({ [side]: value })} options={clubOptions} /></div>
                  {scores && <Field label="Score" numeric className="w-20 shrink-0" value={row[`${side}Score`]} onChange={(value) => change({ [`${side}Score`]: value })} />}
                </div>
              ))}
              {!scores && <Field label="Time" type="time" value={row.time} onChange={(time) => change({ time })} />}
              {!scores && <Pick label="Court" value={row.court} onChange={(court) => change({ court })} options={courtOptions} />}
            </div>
          </fieldset>
        );
      })}
      {!single && post.rows.length < MAX_ROWS && (
        <button type="button" className={cn(BUTTON, LIGHT)} onClick={() => set({ rows: [...post.rows, emptyRow()] })}><Plus className="size-4" />Add game</button>
      )}
    </div>
  );
}

function PlayerFields({ post, set, group }: Edit & { group: "five" | "leaders" | "mvp" }) {
  return (
    <div className="space-y-4">
      {post.players[group].map((player, i) => {
        const change = (part: Partial<typeof player>) => set({ players: { ...post.players, [group]: replaceAt(post.players[group], i, part) } });
        const stats = group === "five" ? (["pts"] as const) : group === "leaders" ? [STATS[i]] : STATS;
        const title = group === "five" ? POSITION_NAMES[POSITIONS[i]] : group === "leaders" ? `Most ${STAT_NAMES[STATS[i]].toLowerCase()}` : "Player";
        return (
          <fieldset key={i} className={CARD}>
            <legend className="contents"><span className="font-semibold">{title}</span></legend>
            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              <Field label="Name" value={player.name} onChange={(name) => change({ name })} />
              <Pick label="Club" value={player.club} onChange={(club) => change({ club })} options={clubOptions} />
              <div className="grid grid-cols-4 gap-3 sm:col-span-2">
                {stats.map((key) => <Field key={key} label={STAT_NAMES[key]} numeric value={player[key]} onChange={(value) => change({ [key]: value })} />)}
              </div>
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}

function TableFields({ post, set }: Edit) {
  return (
    <div className="space-y-4">
      {post.table.map((line, i) => {
        const change = (part: Partial<typeof line>) => set({ table: replaceAt(post.table, i, part) });
        return (
          <div key={i} className={cn(CARD, "grid gap-3 sm:grid-cols-[minmax(0,1fr)_5rem_5rem_6rem]")}>
            <Pick label={`${i + 1}. club`} value={line.club} onChange={(club) => change({ club })} options={clubOptions} />
            <Field label="Wins" numeric value={line.wins} onChange={(wins) => change({ wins })} />
            <Field label="Losses" numeric value={line.losses} onChange={(losses) => change({ losses })} />
            <Field label="+/−" value={line.diff} onChange={(diff) => change({ diff: diff.replace(/[^\d+-]/g, "").slice(0, 5) })} />
          </div>
        );
      })}
    </div>
  );
}

function slotName(post: Post, i: number) {
  if (post.kind === "five") return POSITION_NAMES[POSITIONS[i]];
  if (post.kind === "leaders") return STAT_NAMES[STATS[i]];
  if (post.kind === "match" && post.look === 0) return i ? "Right" : "Left";
  return `Photo ${i + 1}`;
}

export function Studio({ uploaded, storage, daysLeft }: { uploaded: Photo[]; storage: "ready" | "off" | "error"; daysLeft: number }) {
  const router = useRouter();
  const poster = useRef<HTMLDivElement>(null);
  const editor = useRef<HTMLDivElement>(null);
  const [post, setPost] = useState(FIRST_POST);
  const [seed, setSeed] = useState(0);
  const [slot, setSlot] = useState(0);
  const [local, setLocal] = useState<Photo[]>([]);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const photos = [...local, ...uploaded, ...SITE_PHOTOS];
  const set = (change: Partial<Post>) => setPost((old) => ({ ...old, ...change }));
  // The gallery always shows the current data, so every kind is one click away with the same results.
  const cards = gallery(seed, { ...post, look: 0, color: "blue" }, photos);
  const kind = KINDS[post.kind];
  const slots = kind.shots[post.look];
  const active = Math.min(slot, Math.max(0, slots - 1));
  const shot = post.shots[active];
  const setShot = (change: Partial<Shot>) => set({ shots: replaceAt(post.shots, active, change) });
  const problem = problemWith(post);
  const games = ["result", "results", "match", "schedule"].includes(post.kind);
  const people = post.kind === "five" || post.kind === "mvp" || post.kind === "leaders" ? post.kind : null;

  const open = (next: Post) => {
    setPost(next);
    setSlot(0);
    setMessage("");
    editor.current?.scrollIntoView({ behavior: "smooth" });
  };

  const download = async () => {
    setBusy("Making the image");
    setMessage("");
    try {
      await savePng(poster.current!, post);
    } catch (e) {
      console.error(e);
      setMessage("The image could not be made. Reload the page and try again.");
    }
    setBusy("");
  };

  const upload = async (files: File[]) => {
    const failed: string[] = [];
    let saved = 0;
    for (const [i, file] of files.entries()) {
      setBusy(`Photo ${i + 1} of ${files.length}`);
      try {
        const blob = await shrink(file);
        if (storage === "off") {
          const photo = { id: file.name + file.lastModified + i, url: URL.createObjectURL(blob) };
          setLocal((old) => [photo, ...old]);
        } else {
          const target = await createUpload(blob.type === "image/png" ? "png" : "jpg");
          if ("error" in target) throw new Error(target.error);
          const res = await fetch(target.url, { method: "PUT", headers: { "Content-Type": blob.type }, body: blob });
          if (!res.ok) throw new Error(`upload ${res.status}`);
        }
        saved++;
      } catch (e) {
        console.error(e);
        failed.push(file.name);
      }
    }
    setBusy("");
    setMessage(
      (saved ? `${saved} ${saved === 1 ? "photo" : "photos"} added. ` : "") +
      (failed.length ? `Not added: ${failed.join(", ")}. Use JPG, PNG or WebP and check the connection.` : "")
    );
    if (saved && storage !== "off") router.refresh();
  };

  return (
    <>
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl">Templates</h2>
          <button type="button" className={cn(BUTTON, LIGHT)} onClick={() => setSeed((old) => old + 1)}><Shuffle className="size-4" />Shuffle all</button>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 xl:grid-cols-7">
          {cards.map((card) => (
            <button key={card.kind} type="button" aria-label={KINDS[card.kind].label} className="block w-full text-left" onClick={() => open(card)}>
              <Preview post={card}><Poster post={card} daysLeft={daysLeft} /></Preview>
              <span className="mt-2 block text-sm font-semibold">{KINDS[card.kind].label}</span>
            </button>
          ))}
        </div>
      </section>

      <section ref={editor} className="mt-12 grid scroll-mt-6 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
        <div className="space-y-4 lg:sticky lg:top-6 lg:order-2">
          <div className={cn("mx-auto shadow-[var(--shadow-card)]", post.format === "story" ? "max-w-xs" : "max-w-md")}>
            <Preview post={post}><Poster post={post} daysLeft={daysLeft} ref={poster} /></Preview>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" className={cn(BUTTON, LIGHT)} onClick={() => setPost(restyle(post, Date.now(), photos))}><Shuffle className="size-4" />Shuffle look</button>
            <button type="button" disabled={!!busy || !!problem} className={cn(BUTTON, DARK)} onClick={download}><Download className="size-4" />Save PNG</button>
          </div>
          <p role="status" className="text-sm">{busy || problem || message}</p>
        </div>

        <div className="space-y-8">
          <div>
            <h2 className="mb-4 font-display text-2xl">Edit post</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Pick label="Type" value={post.kind} onChange={(value: Kind) => { set({ kind: value, look: 0 }); setSlot(0); }} options={(Object.keys(KINDS) as Kind[]).map((value) => ({ value, label: KINDS[value].label }))} />
              <Pick label="Language" value={post.lang} onChange={(lang) => set({ lang })} options={options({ en: "English", bs: "Bosanski", tr: "Türkçe" })} />
              {kind.looks.length > 1 && <Pick label="Layout" value={`${post.look}`} onChange={(value) => set({ look: Number(value) })} options={kind.looks.map((label, i) => ({ value: `${i}`, label }))} />}
              <Pick label="Colour" value={post.color} onChange={(color) => set({ color })} options={options(COLORS)} />
              <Pick label="Format" value={post.format} onChange={(format) => set({ format })} options={(Object.keys(FORMATS) as Post["format"][]).map((value) => ({ value, label: FORMATS[value].label }))} />
              {kind.data && <Pick label="Category" value={post.category} onChange={(category) => set({ category })} options={categoryOptions} />}
              {(post.kind === "result" || post.kind === "match") && <Pick label="Stage" value={post.stage} onChange={(stage) => set({ stage })} options={STAGES.map((value) => ({ value, label: STAGE_NAMES[value] }))} />}
              {["results", "match", "schedule"].includes(post.kind) && <Pick label="Day" value={post.day} onChange={(day) => set({ day })} options={DAYS.map((value) => ({ value, label: DAY_NAMES[value] }))} />}
              {post.kind === "club" && <Pick label="Club" value={post.club} onChange={(club) => set({ club })} options={clubOptions} />}
              {post.kind === "country" && <Pick label="Country" value={post.country} onChange={(country) => set({ country })} options={COUNTRIES.map(({ code, en }) => ({ value: code as string, label: en }))} />}
              {post.kind === "photo" && <Field label="Headline (optional)" value={post.title} onChange={(title) => set({ title })} />}
            </div>
          </div>

          {kind.data && (
            <div>
              <h3 className="mb-3 font-display text-xl">{people ? "Players" : games ? "Games" : "Table"}</h3>
              {post.example && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] bg-[var(--color-accent)] p-4 text-[var(--color-ink)]">
                  <p className="text-sm font-medium">These results and players are made-up examples. Do not post them.</p>
                  <button type="button" className={cn(BUTTON, DARK)} onClick={() => set(emptyData())}>Clear and enter real data</button>
                </div>
              )}
              {games ? <GameFields post={post} set={set} /> : people ? <PlayerFields post={post} set={set} group={people} /> : <TableFields post={post} set={set} />}
            </div>
          )}

          {slots > 0 && (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-xl">{slots > 1 ? "Photos" : "Photo"}</h3>
                <label className={cn(BUTTON, LIGHT, "cursor-pointer focus-within:outline-3", busy && "pointer-events-none opacity-50")}>
                  <Upload className="size-4" />Add photos
                  <input
                    type="file" accept="image/*" multiple className="sr-only" disabled={!!busy}
                    onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (files.length) upload(files); }}
                  />
                </label>
              </div>
              {storage === "off" && <p className="mb-3 text-sm">Supabase is not connected yet. Photos you add stay only until you close this page.</p>}
              {storage === "error" && <p role="alert" className="mb-3 text-sm">Saved photos could not be loaded. Check the Supabase keys, then reload.</p>}
              {slots > 1 && (
                <div role="group" aria-label="Photo to change" className="mb-4 flex flex-wrap gap-2">
                  {Array.from({ length: slots }, (_, i) => (
                    <button key={i} type="button" aria-pressed={i === active} className={cn(BUTTON, i === active ? DARK : LIGHT)} onClick={() => setSlot(i)}>{slotName(post, i)}</button>
                  ))}
                </div>
              )}
              <div className="mb-4 grid gap-4 sm:grid-cols-3">
                {([["x", "Left / right", 0, 100, 1], ["y", "Up / down", 0, 100, 1], ["zoom", "Zoom", 1, 4, 0.05]] as const).map(([key, label, min, max, step]) => (
                  <label key={key}><span className={LABEL}>{label}</span>
                    <input type="range" min={min} max={max} step={step} value={shot[key]} className="w-full accent-[var(--color-ink)]" onChange={(e) => setShot({ [key]: Number(e.target.value) })} />
                  </label>
                ))}
              </div>
              <div className="grid max-h-[28rem] grid-cols-3 gap-2 overflow-y-auto p-1 sm:grid-cols-4">
                {photos.map((photo, i) => (
                  <button
                    key={photo.id} type="button" aria-label={`Photo ${i + 1}`} aria-pressed={photo.url === shot.url}
                    onClick={() => setShot(shotOf(photo.url))}
                    className="aspect-[3/2] overflow-hidden rounded-[var(--radius-sm)] aria-pressed:outline-3 aria-pressed:outline-[var(--color-ink)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- signed and local addresses have no prepared sizes */}
                    <img src={photo.url} alt="" loading="lazy" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
