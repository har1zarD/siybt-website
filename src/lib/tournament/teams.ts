import { CATEGORIES, CLUBS, CRESTS, EVENT } from "../facts";
import type { Team } from "./types";

// The demo plays with the announced clubs and their crests. Which club is in which age
// group, the rosters and every score are invented until the organiser publishes the draw.
const clubs = Object.values(CLUBS).flat();
const lists = { boys: clubs.filter((name) => !name.startsWith("ŽKK")), girls: clubs };
const codes: Record<string, string> = { probasket: "PBK" };
const boys = "Leon Filip Luka Niko Lars Emir Jan Simon Leo Nils Ivor Jakob Jules Boris Theo Sami Adam Tim Mateo Alex Ben Marko Oskar Kaan".split(" ");
const girls = "Anja Sara Ines Ema Petra Lejla Hana Tara Lana Jana Lena Mina Ena Mia Nea Eva Nika Rita Noor Sofie Tea Nora Gaia Marie".split(" ");
const surnames = "Šarić Žilić Orlić Čović Lukić Vidmar Rosić Radić Keller Moser Koch Lenz Berg Meier Dahl Lund Kaya Demir Riva Basso Vogel Smit Jović Jensen".split(" ");
const positions = ["PG", "SG", "SF", "PF", "C"];

export function makeTeams(): Team[] {
  const counts = { boys: 0, girls: 0 };
  const turns = { boys: 0, girls: 0 };
  const size = EVENT.teams / CATEGORIES.length;
  return CATEGORIES.flatMap(({ code: category, gender }) => {
    const division = gender === "M" ? "boys" : "girls";
    const names = division === "boys" ? boys : girls;
    const list = lists[division];
    const turn = turns[division]++;
    return Array.from({ length: size }, (_, slot) => {
      // A stride that shares no factor with the list mixes countries within a draw
      // and gives every club a team before any club gets a second one.
      const name = list[((turn * size + slot) * 7) % list.length];
      const slug = CRESTS[name];
      const id = slug + "-" + category.toLowerCase();
      const players = Array.from({ length: EVENT.minAthletes }, (_, i) => {
        const n = counts[division]++;
        const first = names[n % names.length];
        const last = surnames[(n * 7 + Math.floor(n / names.length)) % surnames.length];
        const number = i + 4;
        return { id: id + "-" + number, number, name: first + " " + last, position: positions[i % 5] };
      });
      return { id, name, category, code: codes[slug] ?? slug.slice(0, 3).toUpperCase(), crest: `/clubs/${slug}.webp`, players };
    });
  });
}
