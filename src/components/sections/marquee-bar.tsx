"use client";

import { useTranslations } from "next-intl";
import { EVENT, CATEGORIES } from "@/lib/facts";
import { Marquee } from "@/components/marquee";

export function MarqueeBar() {
  const t = useTranslations("marquee");
  const items = [
    ...CATEGORIES.filter(c => c.gender === "M").map(c => `U${c.age}`),
    t("boys"), t("girls"), t("courts", { n: EVENT.courts }),
    t("teams", { n: EVENT.teams }), t("countries", { n: EVENT.countries }), `Sarajevo ${EVENT.year}`,
  ];
  return (
    <div className="border-y border-[var(--color-line)] bg-[var(--color-paper-warm)] py-6 font-display text-3xl md:text-5xl uppercase">
      <Marquee items={items} />
    </div>
  );
}
