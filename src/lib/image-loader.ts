import type { ImageLoaderProps } from "next/image";
import variants from "./image-variants.json";

const images: Record<string, { version: string; widths: number[] }> = variants;

// Tournament albums: public/gallery/<album>/<photo>.webp, with smaller copies in folders named by width.
function albumPhoto(src: string, width: number) {
  const full = Number(new URLSearchParams(src.split("?")[1]).get("w"));
  const size = [480, 960, 1600].find((candidate) => candidate >= width && candidate < full * 0.94);
  return size ? src.replace(/\/([^/]+)$/, `/${size}/$1`) : src;
}

export default function imageLoader({ src, width }: ImageLoaderProps) {
  if (src.startsWith("/gallery/")) return albumPhoto(src, width);
  const image = images[src];
  if (!image) return src;
  const size = image.widths.find((candidate) => candidate >= width);
  const path = size && size !== image.widths.at(-1) ? `/responsive/${size}${src}` : src;
  return `${path}?v=${image.version}`;
}
