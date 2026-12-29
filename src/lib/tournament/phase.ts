import { EVENT } from "../facts";
import type { Day } from "./types";

/** A slot covers the game and the changeover. */
export const SLOT_MINUTES = 90;

export function tipoff(day: Day, time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return Date.parse(EVENT.start) + ((EVENT.days[day] - EVENT.days.thu) * 1440 + hours * 60 + minutes) * 60_000;
}
