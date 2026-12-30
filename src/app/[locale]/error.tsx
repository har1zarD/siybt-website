"use client";

import { useEffect } from "react";
import { RotateCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { PageHero } from "@/components/page-hero";
import { Link } from "@/i18n/navigation";

export default function PageError({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  const t = useTranslations("common");
  useEffect(() => { console.error(error); }, [error]);
  return (
    <PageHero eyebrow="BT Organization" title={t("errorTitle")} lead={t("errorBody")}>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={unstable_retry} className="press-button phone-full"><RotateCw aria-hidden />{t("retry")}</button>
        <Link href="/" className="press-button phone-full" data-tone="light">{t("home")}</Link>
      </div>
    </PageHero>
  );
}
