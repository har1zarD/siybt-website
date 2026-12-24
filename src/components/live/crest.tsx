import type { Team } from "@/lib/tournament/types";

// Demo teams: the place gives the shield and its colours, the mascot gives the emblem.
const COLOURS = [
  ["#0b3d91", "#f4b41c"], ["#8c1c2f", "#f6d7a7"], ["#0f5c4a", "#9be3c0"], ["#c2410c", "#1b1b1f"], ["#4c1d95", "#d8b4fe"],
  ["#0e7490", "#ecfeff"], ["#15181f", "#ef4444"], ["#1e3a5f", "#7dd3fc"], ["#7a4a12", "#fde68a"], ["#9d174d", "#fbcfe8"],
];
const SHIELDS = [
  "M32 3 58 11V36C58 53 46 63 32 69 18 63 6 53 6 36V11Z",
  "M32 4A32 32 0 1 1 31.9 4Z",
  "M6 6H58V42L32 69 6 42Z",
  "M32 2 60 18V52L32 69 4 52V18Z",
  "M8 5Q32 13 56 5 62 40 32 69 2 40 8 5Z",
];
export const EMBLEMS = ["foxes", "sails", "comets", "wings", "rays", "lynx", "peaks", "stars"] as const;

export function TeamCrest({ team: { crest }, className = "size-[1.5em]" }: { team: Team; className?: string }) {
  if (typeof crest === "string") {
    // eslint-disable-next-line @next/next/no-img-element -- small, already sized club crest
    return <img src={crest} alt="" className={"shrink-0 object-contain " + className} />;
  }
  const [main, trim] = COLOURS[crest.place];
  const shield = SHIELDS[crest.place % SHIELDS.length];
  return (
    <svg aria-hidden viewBox="0 0 64 72" className={"shrink-0 " + className}>
      <path d={shield} fill={main} stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
      <path d={shield} fill="none" stroke={trim} strokeWidth="2" strokeLinejoin="round" transform="translate(4.5 5) scale(.86)" />
      <image href={`/crests/${EMBLEMS[crest.emblem]}.webp`} x="13" y="15" width="38" height="38" />
    </svg>
  );
}
