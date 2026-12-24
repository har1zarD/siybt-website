import { CATEGORIES, EVENT } from "../facts";
import type { Team } from "./types";

// The demo has its own namespace. It never draws names or rosters from the
// announced clubs, even when the published list changes.
const places = ["Bora", "Zora", "Duna", "Riva", "Sola", "Luma", "Vega", "Orla", "Tala", "Mira"];
const mascots = ["Foxes", "Sails", "Comets", "Wings", "Rays", "Lynx", "Peaks", "Stars"];
const boys = "Leon Filip Luka Niko Lars Emir Jan Simon Leo Nils Ivor Jakob Jules Boris Theo Sami Adam Tim Mateo Alex Ben Marko Oskar Kaan".split(" ");
const girls = "Anja Sara Ines Ema Petra Lejla Hana Tara Lana Jana Lena Mina Ena Mia Nea Eva Nika Rita Noor Sofie Tea Nora Gaia Marie".split(" ");
const surnames = "Šarić Žilić Orlić Čović Lukić Vidmar Rosić Radić Keller Moser Koch Lenz Berg Meier Dahl Lund Kaya Demir Riva Basso Vogel Smit Jović Jensen".split(" ");
const positions = ["PG", "SG", "SF", "PF", "C"];

export function makeTeams(): Team[] {
  const counts = { boys: 0, girls: 0 };
  return CATEGORIES.flatMap(({ code: category, gender }, group) => {
    const division = gender === "M" ? "boys" : "girls";
    const names = division === "boys" ? boys : girls;
    return Array.from({ length: EVENT.teams / CATEGORIES.length }, (_, slot) => {
      // Rotate through the mascots so teams in a draw have distinct names.
      const index = group * 5 + slot;
      const place = places[index % places.length];
      const emblem = (Math.floor(index / places.length) + slot) % mascots.length;
      const mascot = mascots[emblem];
      const code = place.slice(0, 2).toUpperCase() + mascot.slice(0, 2).toUpperCase();
      const id = code.toLowerCase();
      const players = Array.from({ length: EVENT.minAthletes }, (_, i) => {
        const n = counts[division]++;
        const first = names[n % names.length];
        const last = surnames[(n * 7 + Math.floor(n / names.length)) % surnames.length];
        const number = i + 4;
        return { id: id + "-" + number, number, name: first + " " + last, position: positions[i % 5] };
      });
      return { id, name: place + " " + mascot, category, code, crest: { place: index % places.length, emblem }, players };
    });
  });
}
