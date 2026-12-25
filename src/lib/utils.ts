import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export { CATEGORIES, COUNTRIES, HOTELS, TOURNAMENT_START, VENUES, type Hotel, type Venue } from "./facts";

export function directionsTo(venue: { lat: number; lng: number }) {
  return `https://www.google.com/maps/dir/?api=1&destination=${venue.lat},${venue.lng}`;
}

export function shouldSaveData() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!(connection?.saveData || connection?.effectiveType?.includes("2g"));
}

export function preparePhoto(image: HTMLImageElement | null) {
  if (!image || image.loading !== "lazy" || image.complete) return;
  image.loading = "eager";
  void image.decode().catch(() => {});
}
