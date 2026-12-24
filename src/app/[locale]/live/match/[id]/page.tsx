import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { copy } from "@/components/live/copy";
import { Match } from "@/components/live/match";
import { gameById } from "@/lib/tournament/schedule";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale, id } = await params;
  const t = copy(locale);
  const game = gameById.get(id);
  if (!game) notFound();
  return { title: [game.category, t.stages[game.stage], game.time, t.demo].join(" · "), robots: { index: false } };
}

export default async function MatchPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  if (!gameById.has(id)) notFound();
  return <Match id={id} />;
}
