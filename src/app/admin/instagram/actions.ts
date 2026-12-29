"use server";

import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/admin-auth";
import { PHOTO_BUCKET, supabaseAdmin } from "@/lib/supabase";

/** One-time address for a direct upload to Supabase, so photos skip the server's body limit. */
export async function createUpload(type: "jpg" | "png"): Promise<{ url: string } | { error: string }> {
  if (!(await requireAdmin()).ok) return { error: "Not signed in." };
  const client = supabaseAdmin();
  if (!client) return { error: "Supabase is not connected." };

  const { error: missing } = await client.storage.getBucket(PHOTO_BUCKET);
  if (missing) {
    const { error } = await client.storage.createBucket(PHOTO_BUCKET, {
      public: false, allowedMimeTypes: ["image/jpeg", "image/png"], fileSizeLimit: "10MB",
    });
    if (error && !/exists/i.test(error.message)) return { error: error.message };
  }
  const { data, error } = await client.storage.from(PHOTO_BUCKET).createSignedUploadUrl(`${randomUUID()}.${type === "png" ? "png" : "jpg"}`);
  return error ? { error: error.message } : { url: data.signedUrl };
}
