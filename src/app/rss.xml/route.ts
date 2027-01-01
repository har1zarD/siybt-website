import { routing } from "@/i18n/routing";
import { feed } from "@/lib/feed";

export const GET = () => feed(routing.defaultLocale);
