import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Name } from "@/components/name";
import { PhotoWall, WallPhoto } from "@/components/photo-wall";
import { ReelPlayer } from "@/components/reel-player";
import { useLang } from "@/i18n/lang";
import { Link } from "@/i18n/navigation";
import { TOURNAMENT_ALBUMS, type Chapter, type TournamentAlbum } from "@/lib/albums";
import { cn } from "@/lib/utils";
import { AlbumCover, MediaCounts } from "./album-details";
import { ChapterNav } from "./chapter-nav";
import { PhotoGrid } from "./photo-grid";

function ChapterIntro({ chapter }: { chapter: Chapter }) {
  const lang = useLang();
  const { photos, reels } = chapter;
  return (
    <div className={cn(
      "grid gap-4 sm:gap-7",
      reels.length === 1 && "grid-cols-[minmax(0,1fr)_clamp(9rem,42%,13rem)] items-center",
      reels.length === 2 && "sm:grid-cols-2 sm:items-center",
      photos.length ? "chapter-intro lg:flex lg:flex-col lg:items-start lg:gap-5 lg:self-start" : "mx-auto max-w-5xl sm:grid-cols-2"
    )}>
      <div>
        <p className="text-base leading-snug font-semibold text-primary md:text-lg">{chapter.date[lang]}</p>
        <h2 className="mt-1 text-big">{chapter.title[lang]}</h2>
        <p className="mt-3 max-w-lg leading-relaxed text-pretty text-ink/80 md:max-lg:text-lg 2xl:text-lg">{chapter.story[lang]}</p>
      </div>
      {reels.length > 0 && (
        <div className="flex w-full min-w-0 items-start gap-3">
          {reels.map((reel) => (
            <figure key={reel.name} className={cn("min-w-0 flex-1", photos.length ? "max-w-64 lg:max-w-[clamp(9rem,50svh_-_14rem,16rem)]" : "max-w-72")}>
              <ReelPlayer name={reel.name} label={reel.label[lang]} seconds={reel.seconds} />
              <figcaption className="mt-2 text-sm leading-snug font-semibold sm:text-base">{reel.label[lang]}</figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}

function ChapterPhotos({ chapter, start }: { chapter: Chapter; start: number }) {
  const lang = useLang();
  const { photos } = chapter;
  if (chapter.id !== "evening") return <PhotoGrid photos={photos} start={start} />;

  const games = photos.flatMap((photo, i) => photo.caption[lang] === photos[i - 1]?.caption[lang] ? [] : [i]);
  return (
    <div className="min-w-0 space-y-7 md:space-y-10">
      {games.map((offset, i) => (
        <div key={offset}>
          <h3 className="mb-3 text-xl text-balance md:text-2xl"><Name>{photos[offset].caption[lang]}</Name></h3>
          <PhotoGrid photos={photos.slice(offset, games[i + 1])} start={start + offset} />
        </div>
      ))}
    </div>
  );
}

export function AlbumView({ album }: { album: TournamentAlbum }) {
  const lang = useLang();
  const t = useTranslations("gallery");
  const photos = album.chapters.flatMap((chapter) => chapter.photos);
  const next = TOURNAMENT_ALBUMS[(TOURNAMENT_ALBUMS.indexOf(album) + 1) % TOURNAMENT_ALBUMS.length];
  const back = (
    <Link href="/gallery" className="inline-flex min-h-11 w-fit items-center gap-2 font-semibold underline-offset-4 hover:underline">
      <ArrowLeft aria-hidden className="size-5" />{t("allTournaments")}
    </Link>
  );

  return (
    <>
      <PhotoWall photos={photos.map(({ caption, ...photo }) => ({ ...photo, caption: caption[lang] }))}>
        <section className="bg-ink text-snow">
          <div className="container-edge mx-auto grid gap-y-3 pt-20 pb-7 md:grid-cols-[2fr_3fr] md:items-center md:gap-x-[4vw] md:pt-28 md:pb-12">
            <div className="md:self-end">{back}</div>
            <WallPhoto index={photos.indexOf(album.cover)} eager sizes="(min-width: 120rem) 1010px, (min-width: 48rem) 53vw, 91vw"
              className="md:col-start-2 md:row-span-2 md:row-start-1" />
            <div className="mt-2 md:self-start">
              <p className="font-display text-xl text-accent uppercase md:text-2xl xl:text-3xl">{album.date[lang]}</p>
              <h1 className="mt-2 text-[clamp(2.375rem,10vw,4.75rem)] leading-[1.12] text-balance md:text-[min(6.25vw,7.5rem)]">
                <Name>{album.name}</Name>
              </h1>
              <p className="my-4 max-w-lg leading-relaxed text-pretty text-snow/85 lg:my-6 lg:text-lg">{album.story[lang]}</p>
              <MediaCounts album={album} />
            </div>
          </div>
        </section>

        <div>
          <ChapterNav chapters={album.chapters.map(({ id, title }) => ({ id, title: title[lang] }))} />
          <div className="container-edge mx-auto divide-y divide-line-strong">
            {album.chapters.map((chapter) => (
              <section key={chapter.id} id={chapter.id}
                className={cn("scroll-mt-11 py-8 md:py-12 xl:py-16", chapter.photos.length > 0 && "gallery-chapter")}>
                <ChapterIntro chapter={chapter} />
                {chapter.photos.length > 0 && <ChapterPhotos chapter={chapter} start={photos.indexOf(chapter.photos[0])} />}
              </section>
            ))}
          </div>
        </div>
      </PhotoWall>

      <section className="bg-primary text-snow">
        <div className="container-edge mx-auto">
          <Link href={{ pathname: "/gallery/[album]", params: { album: next.slug } }} prefetch={false}
            className="group grid grid-cols-[1fr_auto] items-center gap-4 py-8 sm:grid-cols-[28%_1fr_auto] md:gap-9 md:py-12">
            <div className="max-sm:col-span-2">
              <AlbumCover photo={next.cover} sizes="(min-width: 120rem) 493px, (min-width: 40rem) 26vw, 91vw" />
            </div>
            <div>
              <p className="text-eyebrow-soft text-accent">{t("nextAlbum")}</p>
              <h2 className="text-big"><Name>{next.name}</Name></h2>
              <p className="mt-1 text-lg font-semibold md:text-2xl">{next.date[lang]}</p>
            </div>
            <ArrowRight aria-hidden className="size-9 text-accent motion-safe:transition-transform motion-safe:group-hover:translate-x-1 md:size-16" />
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-snow/25 py-4">
            {back}
            <p className="text-sm text-snow/85">{t("credit")}</p>
          </div>
        </div>
      </section>
    </>
  );
}
