import { headers } from "next/headers";

// Local previews don't have a canonical domain. Never advertise an invented one.
export async function siteOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return new URL(configured).origin;
  const request = await headers();
  const host = request.get("host") ?? "localhost:3200";
  const protocol = request.get("x-forwarded-proto") === "https" ? "https" : "http";
  return new URL(`${protocol}://${host}`).origin;
}
