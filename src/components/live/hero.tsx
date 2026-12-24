"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { useLiveMode } from "./mode";

const Scores = dynamic(() => import("./hero-scores"));

export function LiveHero({ children, initialLive }: { children: ReactNode; initialLive: boolean }) {
  return useLiveMode(initialLive) ? <Scores /> : children;
}
