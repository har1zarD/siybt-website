import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { AlbumView } from "@/components/gallery/album-view";
import { JsonLd } from "@/components/json-ld";
import { findAlbum, TOURNAMENT_ALBUMS } from "@/lib/albums";
import { albumJsonLd, albumMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; album: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => TOURNAMENT_ALBUMS.map(({ slug }) => ({ album: slug }));

export async function generateMetadata({ params }: Props) {
  const { locale, album: slug } = await params;
  const album = findAlbum(slug);
  if (!album) notFound();
  return albumMetadata(album, locale);
}

export default async function AlbumPage({ params }: Props) {
  const { locale, album: slug } = await params;
  setRequestLocale(locale);
  const album = findAlbum(slug);
  if (!album) notFound();
  return (
    <>
      <AlbumView album={album} />
      <JsonLd data={await albumJsonLd(album, locale)} />
    </>
  );
}
