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

function ChapterHeading({ chapter }: { chapter: Chapter }) {
  const lang = useLang();
  return (
    <div className={cn("grid gap-3", chapter.photos.length ? "lg:grid-cols-[7fr_5fr] lg:items-end lg:gap-[4vw]" : "content-center lg:gap-6")}>
      <div>
        <p className="text-base leading-snug font-semibold text-primary md:text-lg">{chapter.date[lang]}</p>
        <h2 className="mt-1 text-giant">{chapter.title[lang]}</h2>
      </div>
      <p className="max-w-xl leading-relaxed text-pretty text-ink/80 md:text-lg lg:pb-2">{chapter.story[lang]}</p>
    </div>
  );
}

/** The day's videos stand next to its first three photos, all in one height. */
function ChapterStage({ chapter, start }: { chapter: Chapter; start: number }) {
  const lang = useLang();
  const { photos, reels } = chapter;
  return (
    <div className="chapter-stage" data-reels={reels.length} data-photos={photos.length > 0 || undefined}>
      {reels.map((reel) => <ReelPlayer key={reel.name} name={reel.name} label={reel.label[lang]} seconds={reel.seconds} className="chapter-reel" />)}
      {photos.length > 0 && (
        <div className="chapter-trio">
          {photos.slice(0, 3).map((_, i) => (
            <WallPhoto key={i} index={start + i} className={i ? undefined : "chapter-lead"}
              sizes={i ? "(min-width: 120rem) 460px, (min-width: 64rem) 25vw, (min-width: 40rem) 52vw, 45vw"
                : "(min-width: 120rem) 940px, (min-width: 64rem) 50vw, 91vw"} />
          ))}
        </div>
      )}
    </div>
  );
}

function ChapterPhotos({ chapter, start }: { chapter: Chapter; start: number }) {
  const lang = useLang();
  const { photos } = chapter;
  if (chapter.id !== "evening") {
    const shown = chapter.reels.length ? 3 : 0;
    return photos.length > shown && <PhotoGrid full photos={photos.slice(shown)} start={start + shown} />;
  }

  const games = photos.flatMap((photo, i) => photo.caption[lang] === photos[i - 1]?.caption[lang] ? [] : [i]);
  return (
    <div className="min-w-0 space-y-7 md:space-y-10">
      {games.map((offset, i) => (
        <div key={offset}>
          <h3 className="mb-3 text-xl text-balance md:text-2xl"><Name>{photos[offset].caption[lang]}</Name></h3>
          <PhotoGrid full photos={photos.slice(offset, games[i + 1])} start={start + offset} />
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
        <section className="album-hero relative isolate flex flex-col overflow-hidden bg-ink text-snow">
          <WallPhoto index={photos.indexOf(album.cover)} eager className="album-photo" sizes="(min-width: 48rem) 100vw, 125vw" />
          <div aria-hidden className="album-shade" />
          <div className="container-edge pointer-events-none mx-auto flex w-full flex-1 flex-col justify-between gap-8 pb-7 md:pt-20 md:pb-10 [&_a]:pointer-events-auto">
            <div className="max-md:hidden">{back}</div>
            <div className="relative max-md:-mt-14">
              <p className="font-display text-xl text-accent uppercase md:text-3xl xl:text-4xl">{album.date[lang]}</p>
              <h1 className="animate-rise mt-1 text-[clamp(2.75rem,14vw,5.5rem)] leading-[1.1] text-balance md:text-[min(9.4vw,11.5rem)]">
                <Name>{album.name}</Name>
              </h1>
              <div className="mt-4 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 md:mt-5">
                <p className="max-w-2xl leading-relaxed text-pretty md:text-lg">{album.story[lang]}</p>
                <MediaCounts album={album} />
              </div>
            </div>
          </div>
        </section>

        <div>
          <ChapterNav chapters={album.chapters.map(({ id, title }) => ({ id, title: title[lang] }))} />
          <div className="container-edge mx-auto divide-y divide-line-strong">
            {album.chapters.map((chapter) => {
              const start = chapter.photos.length ? photos.indexOf(chapter.photos[0]) : 0;
              return (
                <section key={chapter.id} id={chapter.id} className={cn("scroll-mt-11 py-10 md:py-16 xl:py-20", !chapter.photos.length && "md:grid md:grid-cols-[1fr_auto] md:gap-[4vw]")}>
                  <ChapterHeading chapter={chapter} />
                  <div className={cn("mt-6 grid gap-[clamp(0.5rem,1.1vw,1.25rem)] md:mt-10", !chapter.photos.length && "chapter-videos md:mt-0")}>
                    {chapter.reels.length > 0 && <ChapterStage chapter={chapter} start={start} />}
                    {chapter.photos.length > 0 && <ChapterPhotos chapter={chapter} start={start} />}
                  </div>
                </section>
              );
            })}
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
