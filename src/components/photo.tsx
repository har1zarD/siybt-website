import Image, { type ImageProps } from "next/image";
import previews from "@/lib/image-previews.json";

const thumbnails: Record<string, string> = previews;

export function Photo({ src, alt, style, ...props }: Omit<ImageProps, "src" | "placeholder"> & { src: string }) {
  const preview = thumbnails[src] as ImageProps["placeholder"];
  return <Image {...props} src={src} alt={alt} placeholder={preview} style={{ objectFit: "cover", ...style }} />;
}
