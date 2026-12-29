"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { LoaderCircle, Maximize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { PlayOrb } from "./play-orb";

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
const control = "grid size-11 shrink-0 place-items-center rounded-input transition-colors hover:text-accent";

export function ReelPlayer({ name, label, seconds }: { name: string; label: string; seconds: number }) {
  const t = useTranslations("gallery");
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const toggleButton = useRef<HTMLButtonElement>(null);
  // Without JavaScript the browser's own controls stay.
  const enhanced = useSyncExternalStore(() => () => {}, () => true, () => false);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [awake, setAwake] = useState(0);

  useEffect(() => {
    if (started) toggleButton.current?.focus({ preventScroll: true });
  }, [started]);

  useEffect(() => {
    if (!awake) return;
    const timer = window.setTimeout(() => setAwake(0), 2200);
    return () => window.clearTimeout(timer);
  }, [awake]);

  function toggle() {
    const node = video.current!;
    if (!node.paused) return node.pause();
    document.querySelectorAll<HTMLVideoElement>("video[data-reel]").forEach((other) => { if (other !== node) other.pause(); });
    setStarted(true);
    node.play().catch(() => setWaiting(false));
  }

  function fullscreen() {
    const node = video.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
    // iPhones can only show the video element itself in full screen.
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (document.fullscreenEnabled) void box.current!.requestFullscreen().catch(() => {});
    else node.webkitEnterFullscreen?.();
  }

  const wake = () => setAwake(performance.now());
  const shown = !playing || awake > 0;

  return (
    <div ref={box} onPointerMove={wake} className={cn("group relative aspect-9/16 overflow-hidden rounded-card bg-black text-snow", playing && !shown && "cursor-none")}>
      <video ref={video} data-reel controls={!enhanced} playsInline preload="none" poster={`/reels/${name}.webp`} aria-label={label}
        className="size-full object-cover in-[:fullscreen]:object-contain"
        onClick={enhanced ? () => { wake(); toggle(); } : undefined}
        onPlay={() => setPlaying(true)} onPause={() => { setPlaying(false); setWaiting(false); }}
        onWaiting={() => setWaiting(true)} onPlaying={() => setWaiting(false)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
        onEnded={(event) => { setStarted(false); setTime(0); event.currentTarget.load(); }}>
        <source src={`/reels/${name}.mp4`} type="video/mp4" />
      </video>

      {enhanced && !started && (
        <button type="button" onClick={toggle} aria-label={`${t("play")}: ${label}`} className="absolute inset-0 grid place-items-center bg-ink/20 transition-colors hover:bg-ink/5 focus-visible:-outline-offset-4">
          <PlayOrb className="size-18 transition-transform duration-300 ease-out-expo group-active:translate-y-1 group-active:scale-95 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-110 lg:size-28" />
          <span className="absolute bottom-3 left-3 rounded-input bg-ink/80 px-2.5 py-1 text-sm font-semibold tabular-nums md:bottom-4 md:left-4">{clock(seconds)}</span>
        </button>
      )}

      {started && waiting && <LoaderCircle aria-hidden className="pointer-events-none absolute inset-0 m-auto size-12 motion-safe:animate-spin" />}
      {started && !playing && !waiting && <PlayOrb className="pointer-events-none absolute inset-0 m-auto size-16 lg:size-24" />}

      {started && (
        <div className={cn("absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 to-transparent px-1 pt-10 pb-1 transition-opacity duration-300 has-focus-visible:opacity-100 md:px-3 md:pb-2", !shown && "pointer-events-none opacity-0")}>
          <input type="range" min={0} max={seconds} step={0.1} value={Math.min(time, seconds)} aria-label={t("seek")} aria-valuetext={`${clock(time)} / ${clock(seconds)}`}
            onChange={(event) => { video.current!.currentTime = Number(event.target.value); setTime(Number(event.target.value)); }}
            className="reel-range" style={{ "--done": `${(Math.min(time, seconds) / seconds) * 100}%` } as CSSProperties} />
          <div className="flex items-center">
            <button ref={toggleButton} type="button" onClick={toggle} aria-label={t(playing ? "pause" : "play")} className={control}>
              {playing ? <Pause aria-hidden fill="currentColor" className="size-5" /> : <Play aria-hidden fill="currentColor" className="size-5" />}
            </button>
            <span className="text-sm font-medium tabular-nums max-md:hidden">{clock(time)} / {clock(seconds)}</span>
            <button type="button" onClick={() => { video.current!.muted = !muted; }} aria-label={t(muted ? "unmute" : "mute")} className={`${control} ml-auto`}>
              {muted ? <VolumeX aria-hidden className="size-5" /> : <Volume2 aria-hidden className="size-5" />}
            </button>
            <button type="button" onClick={fullscreen} aria-label={t("fullscreen")} className={control}><Maximize aria-hidden className="size-5" /></button>
          </div>
        </div>
      )}
    </div>
  );
}
