import { FaqSection } from "@/components/faq";
import { JsonLd } from "@/components/json-ld";
import { pageJsonLd, pageMetadata } from "@/lib/seo";
import { setRequestLocale } from "next-intl/server";
import { copy } from "@/components/live/copy";
import { LiveHeading } from "@/components/live/heading";
import { LiveBoard } from "@/components/live/board";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/live", (await params).locale);
}

export default async function LivePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <LiveHeading title={copy(locale).live} page="live" />
      <LiveBoard />
      <FaqSection route="/live" />
      <JsonLd data={await pageJsonLd("/live", locale)} />
    </>
  );
}
