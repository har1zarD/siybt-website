import { EVENT } from "../facts";

export const start = Date.parse(EVENT.start);
export const end = Date.parse(EVENT.endExclusive);

export function isLiveDate(now: number) {
  return now >= start && now < end;
}
