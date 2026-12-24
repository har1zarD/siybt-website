"use client";

import { useSyncExternalStore } from "react";
import { createFeed, INITIAL } from "./mock";
import type { Snapshot } from "./types";

export const feed = createFeed();
let subscribers = 0;
let interval: number | undefined;

function resetTimer() {
  window.clearInterval(interval);
  if (document.hidden || !subscribers) return;
  let previous = performance.now();
  interval = window.setInterval(() => {
    const now = performance.now();
    feed.advance(now - previous);
    previous = now;
  }, 250);
}

function subscribe(listener: () => void) {
  const unsubscribe = feed.subscribe(listener);
  if (++subscribers === 1) {
    document.addEventListener("visibilitychange", resetTimer);
    resetTimer();
  }
  return () => {
    unsubscribe();
    if (--subscribers === 0) {
      document.removeEventListener("visibilitychange", resetTimer);
      resetTimer();
    }
  };
}

export function useFeed<T>(select: (snapshot: Snapshot) => T) {
  return useSyncExternalStore(subscribe, () => select(feed.snapshot()), () => select(INITIAL));
}
