import { PageHeader } from "@/components/admin/data-table";
import { Studio } from "@/components/admin/instagram/studio";
import { EVENT } from "@/lib/facts";
import type { Photo } from "@/lib/instagram";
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

function daysLeft() {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: EVENT.timeZone }).format(new Date());
  return Math.max(0, Math.round((Date.parse(EVENT.start.slice(0, 10)) - Date.parse(today)) / 86_400_000));
}

export default async function InstagramPage() {
  const { photos, status } = await uploadedPhotos();
  return (
    <>
      <PageHeader title="Instagram" subtitle="Pick a template, enter the details and save the image." />
      <Studio uploaded={photos} storage={status} daysLeft={daysLeft()} />
    </>
  );
}
