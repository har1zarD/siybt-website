import { useSyncExternalStore } from "react";

const MINUTE = 60_000;

function subscribe(listener: () => void) {
  const timer = window.setInterval(listener, 10_000);
  document.addEventListener("visibilitychange", listener);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", listener);
  };
}

/** The current time to the minute. Zero until the page is running in the browser. */
export const useNow = () => useSyncExternalStore(subscribe, () => Math.floor(Date.now() / MINUTE) * MINUTE, () => 0);
