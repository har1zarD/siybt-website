import Image from "next/image";
import { Film, Images } from "lucide-react";
import { useTranslations } from "next-intl";
import { useLang } from "@/i18n/lang";
import { phoneSizes } from "@/lib/photo-sizes";
import type { AlbumPhoto, TournamentAlbum } from "@/lib/albums";

export function AlbumCover({ photo, sizes }: { photo: AlbumPhoto; sizes: string }) {
  const lang = useLang();
  return (
    <div className="overflow-hidden rounded-input bg-ink">
      <Image src={photo.src} alt={photo.caption[lang]} width={photo.width} height={photo.height} sizes={phoneSizes(sizes)}
        placeholder="blur" blurDataURL={photo.preview} loading="lazy"
        className="h-auto w-full motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out-expo motion-safe:group-hover:scale-[1.025]" />
    </div>
  );
}

export function MediaCounts({ album }: { album: TournamentAlbum }) {
  const t = useTranslations("gallery");
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-semibold tabular-nums">
      <span className="inline-flex items-center gap-2"><Images aria-hidden className="size-4" />{t("photoCount", { n: album.photoCount })}</span>
      <span className="inline-flex items-center gap-2"><Film aria-hidden className="size-4" />{t("videoCount", { n: album.reelCount })}</span>
    </div>
  );
}
