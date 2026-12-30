import { Studio } from "@/components/admin/instagram/studio";
import { daysUntilTournament, KINDS, type Kind, type Photo } from "@/lib/instagram";
import { PHOTO_BUCKET, supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const LINK_SECONDS = 12 * 60 * 60;

async function uploadedPhotos(): Promise<{ photos: Photo[]; status: "ready" | "off" | "error" }> {
  const client = supabaseAdmin();
  if (!client) return { photos: [], status: "off" };
  const bucket = client.storage.from(PHOTO_BUCKET);
  const { data: files, error } = await bucket.list("", { limit: 1000, sortBy: { column: "created_at", order: "desc" } });
  if (error) {
    console.error("instagram: photo list failed", error);
    return { photos: [], status: "error" };
  }
  const names = files.filter((file) => /\.(jpg|png)$/.test(file.name)).map((file) => file.name);
  if (!names.length) return { photos: [], status: "ready" };
  const { data: links, error: linkError } = await bucket.createSignedUrls(names, LINK_SECONDS);
  if (linkError) {
    console.error("instagram: photo links failed", linkError);
    return { photos: [], status: "error" };
  }
  return { photos: links.flatMap((link) => link.signedUrl && link.path ? [{ id: link.path, url: link.signedUrl }] : []), status: "ready" };
}

export default async function InstagramPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ photos, status }, params] = await Promise.all([uploadedPhotos(), searchParams]);
  const kind = (Object.keys(KINDS) as Kind[]).find((key) => key === params.template) ?? "announcement";
  const start = params.templates === "all" ? "templates" : kind === "photo" && params.photos === "1" ? "photos" : "content";
  return (
    <Studio key={`${kind}-${start}`} initialKind={kind} start={start} uploaded={photos} storage={status} daysLeft={daysUntilTournament()} />
  );
}
