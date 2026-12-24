import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export { CATEGORIES, COUNTRIES, HOTELS, TOURNAMENT_START, VENUES, type Hotel, type Venue } from "./facts";
