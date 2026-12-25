"use client";

import dynamic from "next/dynamic";
import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { usePathname } from "@/i18n/navigation";
import { useCopy } from "./copy";
import { chooseMode, previewEnabled, useLiveMode } from "./mode";

const Spotlight = dynamic(() => import("./spotlight"), { ssr: false });
const replayEvent = "winter:scorer";

export function ReplayButton({ compact = false }: { compact?: boolean }) {
  const t = useCopy();
  if (!previewEnabled) return null;
  return (
    <button onClick={() => window.dispatchEvent(new Event(replayEvent))}
      aria-label={t.replay} title={t.replay + " · " + t.top}
      className="flex min-h-10 items-center gap-1.5 p-2 font-mono text-xs uppercase tracking-wide hover:text-accent print:hidden">
      <RotateCcw size={14} /><span className={compact ? "hidden sm:inline" : undefined}>{t.replay}</span>
    </button>
  );
}

export function LiveControls() {
  const live = useLiveMode();
  const t = useCopy();
  const pathname = usePathname();
  const [replay, setReplay] = useState(0);
  const home = pathname === "/";
  const active = (home && live) || pathname.startsWith("/live") || pathname === "/results" || pathname === "/schedule";
  useEffect(() => {
    if (!previewEnabled) return;
    const play = () => setReplay((count) => count + 1);
    window.addEventListener(replayEvent, play);
    return () => window.removeEventListener(replayEvent, play);
  }, []);
  if (!home && !active) return null;

  return (
    <>
      {previewEnabled && home && (
        <div role="group" aria-label={t.preview}
          className="fixed bottom-3 right-3 z-40 flex items-center rounded-input border border-white/20 bg-ink p-1 font-mono text-xs uppercase tracking-wide text-snow print:hidden">
          {[false, true].map((mode) => (
            <button key={String(mode)} onClick={() => chooseMode(mode)} aria-pressed={live === mode}
              className="min-h-10 rounded-input px-2 py-2 uppercase aria-pressed:bg-accent aria-pressed:text-ink">
              {mode ? t.live : t.general}
            </button>
          ))}
          <ReplayButton />
        </div>
      )}
      {(active || replay > 0) && (
        <Spotlight active={active} replay={replay} clearReplay={() => setReplay(0)} />
      )}
    </>
  );
}
