"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { VolumeX } from "lucide-react";
import { cn, shouldSaveData } from "@/lib/utils";

// One player for the whole visit: it lives outside React, so the music goes on across pages and languages.
let audio: HTMLAudioElement | null = null;
let state = { playing: false, started: false, heroVisible: false };
const listeners = new Set<() => void>();
const OFF = state;

function update(next: Partial<typeof state>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

function create() {
  const player = new Audio();
  player.preload = "none";
  player.src = "/audio/bt-theme.m4a";
  let resume = false;
  player.loop = true;
  player.volume = 0.6;
  player.addEventListener("play", () => update({ playing: true, started: true }));
  player.addEventListener("pause", () => update({ playing: false }));
  // Silent in the background, and never over a video that has its own sound.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { resume = !player.paused; player.pause(); }
    else if (resume) { resume = false; void player.play().catch(() => player.pause()); }
  });
  document.addEventListener("play", (event) => {
    if (event.target instanceof HTMLVideoElement && !event.target.muted) player.pause();
  }, true);
  return player;
}

const MUTED = "bt-music-muted";
const storage = (run: (store: Storage) => unknown) => { try { return run(localStorage); } catch { return null; } };

function toggle() {
  audio ??= create();
  if (audio.paused) {
    storage((store) => store.removeItem(MUTED));
    void audio.play().catch(() => audio?.pause());
  } else {
    storage((store) => store.setItem(MUTED, "1"));
    audio.pause();
  }
}

/** Music is on by default. Most browsers refuse sound before the first tap, so that tap, anywhere, starts it. */
function autoStart() {
  if (audio || shouldSaveData() || storage((store) => store.getItem(MUTED))) return;
  const events = ["click", "touchend", "keydown"] as const;
  const stop = () => events.forEach((name) => document.removeEventListener(name, start, true));
  function start(event?: Event) {
    if (state.started) return stop();
    // The music buttons decide for themselves.
    if (event?.target instanceof Element && event.target.closest("[data-music]")) return stop();
    audio ??= create();
    audio.play().then(stop, () => {});
  }
  events.forEach((name) => document.addEventListener(name, start, true));
  start();
  return stop;
}

const useMusic = () => useSyncExternalStore(
  (listener) => { listeners.add(listener); return () => listeners.delete(listener); },
  () => state,
  () => OFF,
);

function Bars() {
  return <span aria-hidden className="music-bars"><span /><span /><span /><span /></span>;
}

/** The switch in the home page hero. */
export function MusicSwitch() {
  const t = useTranslations("nav");
  const { playing } = useMusic();
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => update({ heroVisible: entry.isIntersecting }), { rootMargin: "-76px 0px 0px" });
    observer.observe(ref.current!);
    return () => { observer.disconnect(); update({ heroVisible: false }); };
  }, []);

  return (
    <button ref={ref} data-music type="button" onClick={toggle} aria-pressed={playing}
      className={cn("-my-3 inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-2.5 rounded-input border font-sans text-sm font-semibold tracking-normal normal-case transition-colors md:px-4",
        playing ? "border-accent bg-accent text-ink" : "border-white/30 text-snow hover:border-accent hover:text-accent")}>
      {playing ? <Bars /> : <VolumeX aria-hidden className="size-5" />}
      <span className="max-md:sr-only">{t("music")}</span>
    </button>
  );
}

/** Starts the music, and keeps its button within reach while the hero switch is out of sight. */
export function MusicMute() {
  const t = useTranslations("nav");
  const { playing, started, heroVisible } = useMusic();

  useEffect(() => {
    let stop: (() => void) | undefined;
    const begin = () => { stop = autoStart(); };
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });
    return () => { window.removeEventListener("load", begin); stop?.(); };
  }, []);

  if (!started || heroVisible) return null;
  return (
    <button data-music type="button" onClick={toggle} aria-label={t(playing ? "musicOff" : "musicOn")} title={t(playing ? "musicOff" : "musicOn")}
      className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 grid size-12 place-items-center rounded-input border border-white/30 bg-ink text-accent hover:bg-accent hover:text-ink print:hidden">
      {playing ? <Bars /> : <VolumeX aria-hidden className="size-5" />}
    </button>
  );
}
