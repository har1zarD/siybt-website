import { useState } from "react";
import { CalendarDays, Check, Copy, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Select, type SelectOption } from "@/components/select";
import { ANNOUNCED_CLUBS } from "@/lib/data";
import { CATEGORIES, COUNTRIES, COURTS, EVENT } from "@/lib/facts";
import { DAYS, FIGURES, KINDS, MAX_ROWS, POSITIONS, STAGES, STATS, emptyRow, groupTable, scheduledRows, type Post } from "@/lib/instagram";
import { DRAWS } from "@/lib/tournament/schedule";
import { cn } from "@/lib/utils";
import { T, captionFor, headline, subtitle } from "./words";

const LABEL = "mb-1.5 block text-sm font-semibold";
const FIELD = "w-full min-w-0 rounded-[var(--radius-sm)] border border-line-strong bg-white px-3 py-2.5 text-base placeholder:text-cold/60 focus:border-primary";
const CARD = "min-w-0 rounded-xl bg-paper p-4";

const clubOptions = ANNOUNCED_CLUBS.map(({ name, country }) => ({ value: name, label: name, group: country?.en ?? "Other" }));
const categoryOptions = CATEGORIES.map(({ code, name }) => ({ value: code as string, label: name.en }));
const courtOptions = [{ value: "", label: "Not shown" }, ...COURTS.map((name) => ({ value: name as string, label: name as string }))];
const STAGE_NAMES = { group: "Group stage", semifinal: "Semifinal", final: "Final" };
const DAY_NAMES = { thu: "Thursday 21", fri: "Friday 22", sat: "Saturday 23", sun: "Sunday 24" };
const STAT_NAMES = { pts: "Points", reb: "Rebounds", ast: "Assists", val: "Index" };
const POSITION_NAMES = { C: "Centre", PF: "Power forward", SF: "Small forward", SG: "Shooting guard", PG: "Point guard" };

const digits = (value: string) => value.replace(/\D/g, "").slice(0, 3);

function Pick<T extends string>({ label, value, onChange, options: list }: {
  label: string; value: T; onChange: (value: T) => void; options: SelectOption<T>[];
}) {
  return <Select label={label} labelClassName={LABEL} closeLabel="Close" value={value} onChange={onChange} options={list} className="min-w-0" />;
}

function Field({ label, value, onChange, numeric, type, className, placeholder }: {
  label: string; value: string; onChange: (value: string) => void; numeric?: boolean; type?: string; className?: string; placeholder?: string;
}) {
  return (
    <label className={cn("block min-w-0", className)}><span className={LABEL}>{label}</span>
      <input
        className={cn(FIELD, "h-12", numeric && "text-center font-semibold tabular-nums")} type={type ?? "text"} inputMode={numeric ? "numeric" : undefined} maxLength={80}
        placeholder={placeholder} value={value} onChange={(e) => onChange(numeric ? digits(e.target.value) : e.target.value)}
      />
    </label>
  );
}

const replaceAt = <T,>(list: T[], i: number, change: Partial<T>) => list.map((item, j) => (j === i ? { ...item, ...change } : item));

export type Edit = { post: Post; set: (change: Partial<Post>) => void };

function GameFields({ post, set }: Edit) {
  const single = post.kind === "result" || post.kind === "match";
  const scores = post.kind === "result" || post.kind === "results";
  const scheduled = scheduledRows(post.category, post.day);
  const rows = single ? post.rows.slice(0, 1) : post.rows;
  const sameGame = (a: Post["rows"][number], b: Post["rows"][number]) =>
    a.home === b.home && a.away === b.away && a.time === b.time && a.court === b.court;
  const chooseGame = (value: string) => {
    const game = scheduled[Number(value)];
    if (!game) return set({ rows: [emptyRow(), ...post.rows.slice(1)] });
    const existing = post.rows.find((row) => sameGame(row, game));
    const rest = existing ? post.rows.filter((row) => row !== existing) : post.rows.slice(1);
    set({ rows: [existing ?? game, ...rest], stage: "group" });
  };
  return (
    <div className="space-y-4">
      {scheduled.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {single ? (
            <div className="min-w-0 flex-1">
              <Pick
                label="Choose a fixture" value={String(scheduled.findIndex((r) => sameGame(r, rows[0])))}
                options={[{ value: "-1", label: "Manual entry" }, ...scheduled.map((r, i) => ({ value: String(i), label: `${r.time} · ${r.home} vs ${r.away}` }))]}
                onChange={chooseGame}
              />
            </div>
          ) : (
            <>
              <span className="text-sm text-cold">Up to {MAX_ROWS} games per image</span>
              <button type="button" className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary hover:underline" onClick={() => set({ rows: scheduled.slice(0, MAX_ROWS) })}>
                <CalendarDays aria-hidden className="size-4" /> Load schedule
              </button>
            </>
          )}
        </div>
      ) : <p className="text-sm text-cold">No confirmed pairings on this day. Enter the teams below.</p>}
      {rows.map((row, i) => {
        const change = (part: Partial<typeof row>) => set({ rows: replaceAt(post.rows, i, part) });
        return (
          <fieldset key={i} className={CARD}>
            <legend className="sr-only">Game {i + 1}</legend>
            {!single && <div className="flex items-center justify-between gap-3">
              <span className="font-semibold">Game {i + 1}</span>
              {rows.length > 1 && (
                <button type="button" aria-label={`Remove game ${i + 1}`} className="grid size-11 place-items-center" onClick={() => set({ rows: post.rows.filter((_, j) => j !== i) })}><Trash2 className="size-4" /></button>
              )}
            </div>}
            <div className="grid gap-3">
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
        <button type="button" className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-line-strong text-sm font-semibold hover:bg-paper" onClick={() => set({ rows: [...post.rows, emptyRow()] })}><Plus className="size-4" />Add game</button>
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
              <div className="grid grid-cols-2 gap-2 sm:col-span-2 sm:grid-cols-4">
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
  const groups = DRAWS[post.category].groups;
  return (
    <div className="space-y-4">
      {groups.length > 1 && <Pick label="Group" value={post.group} onChange={(group) => { if (post.group !== group) set(groupTable(group)); }}
        options={groups.map((value) => ({ value, label: value }))} />}
      {post.table.map((line, i) => {
        const change = (part: Partial<typeof line>) => set({ table: replaceAt(post.table, i, part) });
        return (
          <div key={i} className={cn(CARD, "grid gap-3 grid-cols-3 sm:grid-cols-[minmax(0,1fr)_4rem_4rem_5rem] [&>.select]:col-span-3 sm:[&>.select]:col-span-1")}>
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

export function slotName(post: Post, i: number) {
  if (post.kind === "partner") return i ? "Background" : "Logo";
  if (post.kind === "five") return POSITION_NAMES[POSITIONS[i]];
  if (post.kind === "leaders") return STAT_NAMES[STATS[i]];
  if (post.kind === "match" && post.look === 0) return i ? "Right" : "Left";
  return `Photo ${i + 1}`;
}

const languages = { en: "English", bs: "Bosanski", tr: "Türkçe" };

export function Content({ post, set, daysLeft }: Edit & { daysLeft: number }) {
  const { kind } = post;
  const games = ["result", "results", "match", "schedule"].includes(kind);
  const people = kind === "five" || kind === "mvp" || kind === "leaders" ? kind : null;
  const twoLines = ["announcement", "quote", "partner", "recap"].includes(kind);
  const hasHeadline = !["country", "numbers", "countdown", "mvp"].includes(kind);
  const selectSchedule = (category: string, day: Post["day"]) => {
    if (category === post.category && day === post.day) return;
    const rows = scheduledRows(category, day).slice(0, MAX_ROWS);
    const table = category === post.category ? {} : groupTable(DRAWS[category].groups[0]);
    set({ category, day, stage: "group", rows: rows.length ? rows : [emptyRow()], ...table });
  };
  return (
    <div className="space-y-5">
      <div>
        <span className={LABEL}>Post language</span>
        <div role="group" aria-label="Post language" className="flex gap-1 rounded-xl bg-paper p-1">
          {(Object.keys(languages) as Post["lang"][]).map((lang) => (
            <button key={lang} type="button" aria-pressed={post.lang === lang} onClick={() => set({ lang })}
              className="min-h-10 flex-1 rounded-lg text-sm font-semibold text-cold hover:text-primary aria-pressed:bg-white aria-pressed:text-primary aria-pressed:shadow-sm">
              {languages[lang]}
            </button>
          ))}
        </div>
      </div>
      {KINDS[kind].data && (
        <div className={cn("grid gap-4", games && "sm:grid-cols-2")}>
          <Pick label="Category" value={post.category} onChange={(category) => selectSchedule(category, post.day)} options={categoryOptions} />
          {games && <Pick label="Day" value={post.day} onChange={(day) => selectSchedule(post.category, day)} options={DAYS.map((value) => ({ value, label: DAY_NAMES[value] }))} />}
          {(kind === "result" || kind === "match") && <div className="sm:col-span-2">
            <Pick label="Stage" value={post.stage} onChange={(stage) => set({ stage })} options={STAGES.map((value) => ({ value, label: STAGE_NAMES[value] }))} />
          </div>}
        </div>
      )}
      {kind === "champion" && <Pick label="Winning club" value={post.winner} onChange={(winner) => set({ winner })} options={[{ value: "", label: "Select a club" }, ...clubOptions]} />}
      {kind === "club" && <Pick label="Club" value={post.club} onChange={(club) => set({ club })} options={clubOptions} />}
      {kind === "country" && (
        <>
          <Pick label="Country" value={post.country} onChange={(country) => set({ country, subtitle: null })} options={COUNTRIES.map(({ code, en }) => ({ value: code as string, label: en }))} />
          <label className="block">
            <span className={LABEL}>Introduction</span>
            <textarea rows={4} className={cn(FIELD, "block resize-y")} maxLength={240}
              value={post.subtitle ?? subtitle(post)} onChange={(e) => set({ subtitle: e.target.value })} />
          </label>
          {post.subtitle !== null && <button type="button" className="text-sm font-semibold text-primary" onClick={() => set({ subtitle: null })}>Restore original text</button>}
        </>
      )}
      {games && <GameFields post={post} set={set} />}
      {people && <PlayerFields post={post} set={set} group={people} />}
      {kind === "standings" && <TableFields post={post} set={set} />}
      {hasHeadline && (
        <label className="block">
          <span className={LABEL}>{kind === "quote" ? "Quote" : "Headline"}</span>
          <textarea
            rows={kind === "quote" ? 3 : 2} className={cn(FIELD, "block resize-y")} maxLength={kind === "quote" ? 160 : twoLines || kind === "photo" ? 80 : 40}
            placeholder={headline({ ...post, title: "" }, daysLeft) || "Optional headline"}
            value={post.title} onChange={(e) => set({ title: e.target.value.replaceAll("\n", " ") })}
          />
        </label>
      )}
      {twoLines && (
        <div>
          <Field label={kind === "quote" ? "Credit" : kind === "partner" ? "Partner name" : "Subtitle"} value={post.subtitle ?? subtitle(post)} onChange={(subtitle) => set({ subtitle })} />
          {(post.title || post.subtitle !== null) && <button type="button" className="mt-1 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-primary" onClick={() => set({ title: "", subtitle: null })}>
            <RotateCcw aria-hidden className="size-3.5" /> Restore original text
          </button>}
        </div>
      )}
      {kind === "countdown" && <Field label="Days remaining" numeric value={post.countdown}
        onChange={(countdown) => set({ countdown })} placeholder={`Automatic · ${headline({ ...post, countdown: "" }, daysLeft)}`} />}
      {kind === "numbers" && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {FIGURES.map((key) => (
            <label key={key}>
              <span className={cn(LABEL, "capitalize")}>{T[key].en}</span>
              <input className={FIELD} inputMode="numeric" maxLength={5} value={post.figures[key] ?? ""} placeholder={String(EVENT[key])}
                onChange={(e) => set({ figures: { ...post.figures, [key]: e.target.value.replace(/\D/g, "") } })} />
            </label>
          ))}
          <button type="button" className="self-end py-3 text-sm font-semibold text-primary" onClick={() => set({ figures: {} })}>Use site figures</button>
        </div>
      )}
    </div>
  );
}

export function Caption({ post, set, daysLeft, disabled }: Edit & { daysLeft: number; disabled: boolean }) {
  const [feedback, setFeedback] = useState<{ value: string; message: string } | null>(null);
  const value = post.caption ?? captionFor(post, daysLeft);
  const status = feedback?.value === value ? feedback.message : "";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback({ value, message: "Copied" });
    } catch {
      setFeedback({ value, message: "Select the text and copy it manually." });
    }
  };
  return (
    <details className="rounded-2xl border bg-white px-5">
      <summary className="py-4 text-sm font-semibold">Caption for Instagram &amp; Facebook</summary>
      <textarea aria-label="Caption" rows={6} value={value} className={cn(FIELD, "block resize-y")} onChange={(e) => set({ caption: e.target.value })} />
      <div className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
        <button type="button" disabled={disabled || !value.trim()} onClick={copy} className="inline-flex min-h-10 items-center gap-2 font-semibold text-primary disabled:opacity-50">
          {status === "Copied" ? <Check className="size-4" /> : <Copy className="size-4" />} Copy caption
        </button>
        {post.caption !== null && <button type="button" className="min-h-10 font-medium text-cold" onClick={() => set({ caption: null })}>Use automatic text</button>}
        <span role="status" className="text-cold">{status}</span>
      </div>
    </details>
  );
}
