import Image from "next/image";
import type { Team } from "@/lib/tournament/types";

export function TeamCrest({ team: { crest }, className = "size-[1.5em]" }: { team: Team; className?: string }) {
  return <Image src={crest} alt="" width={96} height={96} className={"shrink-0 object-contain " + className} />;
}
