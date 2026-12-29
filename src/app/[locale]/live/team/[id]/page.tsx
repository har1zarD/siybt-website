import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { TeamPageContent } from "@/components/live/team";
import { findTeam } from "@/lib/tournament/schedule";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const team = findTeam(id);
  if (!team) notFound();
  return { title: team.club.name + " · " + team.category, robots: { index: false } };
}

export default async function TeamPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  if (!findTeam(id)) notFound();
  return <TeamPageContent id={id} />;
}
