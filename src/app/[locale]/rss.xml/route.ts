import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { feed } from "@/lib/feed";

export async function GET(_: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return hasLocale(routing.locales, locale) ? feed(locale) : new Response("Not found", { status: 404 });
}
