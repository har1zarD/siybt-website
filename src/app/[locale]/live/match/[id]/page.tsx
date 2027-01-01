import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FaqSection } from "@/components/faq";
import { JsonLd } from "@/components/json-ld";
import { Match } from "@/components/live/match";
import { matchFaqs } from "@/content/match-faq";
import { langOf } from "@/i18n/lang";
import { gameJsonLd, gameMetadata } from "@/lib/seo";
import { findGame } from "@/lib/tournament/schedule";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: "schedule" });
  const game = findGame(id);
  if (!game) notFound();
  return gameMetadata(game, t(`stages.${game.stage}`), locale);
}

export default async function MatchPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const game = findGame(id);
  if (!game) notFound();
  const t = await getTranslations("schedule");
  return (
    <>
      <Match id={id} />
      <FaqSection faqs={matchFaqs(game, t(`stages.${game.stage}`), langOf(locale))} />
      <JsonLd data={await gameJsonLd(game, t(`stages.${game.stage}`), locale)} />
    </>
  );
}
