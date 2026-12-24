"use client";

import dynamic from "next/dynamic";
import { useLiveMode } from "./mode";

const Board = dynamic(() => import("./leaders").then((m) => m.LeadersBoard));

/** Home page: the leaders and their match data load only while the site is in live mode. */
export function HomeLeaders({ initialLive }: { initialLive: boolean }) {
  return useLiveMode(initialLive) ? <Board /> : null;
}
