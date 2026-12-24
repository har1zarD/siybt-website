"use client";

import { useSyncExternalStore } from "react";
import { end, isLiveDate, start } from "@/lib/tournament/phase";

export const previewEnabled =
  process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_LIVE_PREVIEW === "1";

const changed = "winter:preview";
const key = "winter.preview";
let override: boolean | undefined;

export function chooseMode(live: boolean) {
  if (!previewEnabled) return;
  override = live;
  try { sessionStorage.setItem(key, String(live)); } catch { /* Tab storage is optional. */ }
  window.dispatchEvent(new Event(changed));
}

function current() {
  if (previewEnabled) {
    if (override !== undefined) return override;
    try {
      const value = sessionStorage.getItem(key);
      if (value !== null) return value === "true";
    } catch { /* Use the automatic event window. */ }
  }
  return isLiveDate(Date.now());
}

function subscribe(listener: () => void) {
  let timer: number;
  function arm() {
    window.clearTimeout(timer);
    const now = Date.now();
    const next = now < start ? start : end;
    if (now < next) timer = window.setTimeout(refresh, Math.min(next - now, 2_147_483_647));
  }
  function refresh() {
    listener();
    arm();
  }
  arm();
  window.addEventListener(changed, listener);
  document.addEventListener("visibilitychange", refresh);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener(changed, listener);
    document.removeEventListener("visibilitychange", refresh);
  };
}

export function useLiveMode(initialLive = false) {
  return useSyncExternalStore(subscribe, current, () => initialLive);
}
