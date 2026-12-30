import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { PageHero } from "@/components/page-hero";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("common");
  return (
    <PageHero eyebrow="404" title={t("notFoundTitle")} lead={t("notFoundBody")} variant="live">
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/schedule" className="press-button phone-full">{t("viewSchedule")}<ArrowRight aria-hidden /></Link>
        <Link href="/" className="press-button phone-full" data-tone="light">{t("home")}</Link>
      </div>
    </PageHero>
  );
}
