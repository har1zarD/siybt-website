import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { copy } from "@/components/live/copy";
import { TeamPageContent } from "@/components/live/team";
import { TEAMS } from "@/lib/tournament/schedule";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale, id } = await params;
  const team = TEAMS.find((item) => item.id === id);
  if (!team) notFound();
  return { title: team.name + " · " + copy(locale).demo, robots: { index: false } };
}

export default async function TeamPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  if (!TEAMS.some((team) => team.id === id)) notFound();
  return <TeamPageContent id={id} />;
}
