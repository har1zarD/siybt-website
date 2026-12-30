import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { TeamPageContent } from "@/components/live/team";
import { teamMetadata } from "@/lib/seo";
import { findTeam } from "@/lib/tournament/schedule";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale, id } = await params;
  const team = findTeam(id);
  if (!team) notFound();
  return teamMetadata(team, locale);
}

export default async function TeamPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  if (!findTeam(id)) notFound();
  return <TeamPageContent id={id} />;
}
