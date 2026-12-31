"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { LoaderCircle, Maximize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useTranslations } from "next-intl";
import imageLoader from "@/lib/image-loader";
import { cn } from "@/lib/utils";

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
const control = "grid size-11 shrink-0 place-items-center rounded-input transition-colors hover:text-accent focus-visible:-outline-offset-4";

/** Flat, like every other button on the site. */
function PlayMark({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("grid size-14 place-items-center rounded-full bg-accent text-ink", className)}>
      <Play fill="currentColor" className="ml-0.5 size-6" />
    </span>
  );
}

export function ReelPlayer({ name, label, seconds, className }: { name: string; label: string; seconds: number; className?: string }) {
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
    <div ref={box} onPointerMove={playing ? wake : undefined} className={cn("group @container relative aspect-9/16 w-full overflow-hidden rounded-card bg-ink text-snow", playing && !shown && "cursor-none", className)}>
      <video ref={video} data-reel controls={!enhanced} playsInline preload="none" poster={imageLoader({ src: `/reels/${name}.webp`, width: 720 })} aria-label={label}
        className="absolute inset-0 size-full object-cover in-[:fullscreen]:object-contain"
        onClick={enhanced ? () => { wake(); toggle(); } : undefined}
        onPlay={() => setPlaying(true)} onPause={() => { setPlaying(false); setWaiting(false); }}
        onWaiting={() => setWaiting(true)} onPlaying={() => setWaiting(false)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
        onEnded={(event) => { setStarted(false); setTime(0); event.currentTarget.load(); }}>
        <source src={`/reels/${name}.mp4`} type="video/mp4" />
      </video>

      {enhanced && !started && (
        <button type="button" onClick={toggle} aria-label={`${t("play")}: ${label}`} className="absolute inset-0 flex flex-col items-start justify-end gap-3 bg-linear-to-t from-ink/90 via-ink/15 via-45% to-transparent p-4 text-left focus-visible:-outline-offset-4 @min-[16rem]:p-5">
          <PlayMark className="transition-transform duration-300 ease-out-expo motion-safe:group-active:scale-95 motion-safe:group-hover:scale-110" />
          <span>
            <span className="block text-base leading-tight font-semibold text-balance @min-[16rem]:text-lg">{label}</span>
            <span className="mt-1 block text-sm tabular-nums text-snow/85">{clock(seconds)}</span>
          </span>
        </button>
      )}

      {started && waiting && <LoaderCircle aria-hidden className="pointer-events-none absolute inset-0 m-auto size-12 motion-safe:animate-spin" />}
      {started && !playing && !waiting && <PlayMark className="pointer-events-none absolute inset-0 m-auto" />}

      {started && (
        <div className={cn("absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/90 to-transparent pt-8 pb-1 transition-opacity duration-300 has-focus-visible:opacity-100 @min-[9rem]:px-1 @min-[16rem]:px-3", !shown && "pointer-events-none opacity-0")}>
          <input type="range" min={0} max={seconds} step={0.1} value={Math.min(time, seconds)} aria-label={t("seek")} aria-valuetext={`${clock(time)} / ${clock(seconds)}`}
            onChange={(event) => { video.current!.currentTime = Number(event.target.value); setTime(Number(event.target.value)); }}
            className="reel-range h-11 focus-visible:-outline-offset-4" style={{ "--done": `${(Math.min(time, seconds) / seconds) * 100}%` } as CSSProperties} />
          <div className="flex items-center">
            <button ref={toggleButton} type="button" onClick={toggle} aria-label={t(playing ? "pause" : "play")} className={control}>
              {playing ? <Pause aria-hidden fill="currentColor" className="size-5" /> : <Play aria-hidden fill="currentColor" className="size-5" />}
            </button>
            <span className="text-sm font-medium tabular-nums @max-[16rem]:hidden">{clock(time)} / {clock(seconds)}</span>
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
