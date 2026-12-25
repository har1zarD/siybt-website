import type { ImageLoaderProps } from "next/image";
import variants from "./image-variants.json";

const images: Record<string, { version: string; widths: number[] }> = variants;

export default function imageLoader({ src, width }: ImageLoaderProps) {
  const image = images[src];
  if (!image) return src;
  const size = image.widths.find((candidate) => candidate >= width);
  const path = size && size !== image.widths.at(-1) ? `/responsive/${size}${src}` : src;
  return `${path}?v=${image.version}`;
}
