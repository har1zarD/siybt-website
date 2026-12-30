import Image, { type ImageProps } from "next/image";
import { phoneSizes } from "@/lib/photo-sizes";
import previews from "@/lib/image-previews.json";

const thumbnails: Record<string, string> = previews;

export function Photo({ src, alt, style, sizes, ...props }: Omit<ImageProps, "src" | "placeholder"> & { src: string }) {
  const preview = thumbnails[src] as ImageProps["placeholder"];
  return <Image {...props} src={src} sizes={phoneSizes(sizes)} alt={alt} placeholder={preview} style={{ objectFit: "cover", ...style }} />;
}
