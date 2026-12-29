import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Club } from "@/lib/tournament/types";

/** `onDark` draws a thin light outline, so that dark crests stay visible. */
export function TeamCrest({ club: { crest }, className = "size-[1.5em]", size = 48, onDark = false }: {
  club: Club; className?: string; size?: number; onDark?: boolean;
}) {
  return <Image src={crest} alt="" width={size} height={size} className={cn("shrink-0 object-contain", onDark && "[filter:drop-shadow(0_0_1px_rgb(255_255_255/0.85))]", className)} />;
}
