import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Match } from "@/components/live/match";
import { findGame } from "@/lib/tournament/schedule";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: "schedule" });
  const game = findGame(id);
  if (!game) notFound();
  return { title: [game.category, t(`stages.${game.stage}`), game.time, game.court].join(" · "), robots: { index: false } };
}

export default async function MatchPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  if (!findGame(id)) notFound();
  return <Match id={id} />;
}
