import type { TournamentAlbum } from "@/lib/albums";

export function AlbumView({ album }: { album: TournamentAlbum }) {
  return <h1>{album.name}</h1>;
}
