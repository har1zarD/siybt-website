"use client";

import { usePathname } from "next/navigation";
import { type ReactNode } from "react";

// The wipe and the rise are CSS animations: the server-rendered page is visible
// from the first paint, and the key restarts both on every navigation.
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <>
      <div key={pathname} aria-hidden className="animate-wipe pointer-events-none fixed inset-0 z-[80] bg-[var(--color-accent)]" />
      <div key={`${pathname}-content`} className="animate-page">{children}</div>
    </>
  );
}
