import Image from "next/image";
import type { Team } from "@/lib/tournament/types";

export function TeamCrest({ team: { crest }, className = "size-[1.5em]", size = 48 }: { team: Team; className?: string; size?: number }) {
  return <Image src={crest} alt="" width={size} height={size} className={"shrink-0 object-contain " + className} />;
}
