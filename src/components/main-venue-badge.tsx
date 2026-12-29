import { useTranslations } from "next-intl";
import { Star } from "lucide-react";

export function MainVenueBadge() {
  const t = useTranslations("venuesPage");
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-input bg-accent px-3 py-1.5 text-sm font-bold whitespace-nowrap text-ink">
      <Star aria-hidden className="size-4 shrink-0 fill-current" />{t("primary")}
    </span>
  );
}
