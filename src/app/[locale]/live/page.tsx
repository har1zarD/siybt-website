import { pageMetadata } from "@/lib/seo";
import { setRequestLocale } from "next-intl/server";
import { copy } from "@/components/live/copy";
import { LiveHeading } from "@/components/live/score";
import { LiveBoard } from "@/components/live/board";
import { LeadersBoard, LeaderStrip } from "@/components/live/leaders";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/live", (await params).locale);
}

export default async function LivePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <LiveHeading title={copy(locale).scores} page="scores"><LeaderStrip /></LiveHeading>
      <LiveBoard />
      <LeadersBoard />
    </>
  );
}
