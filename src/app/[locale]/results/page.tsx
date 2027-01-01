import { FaqSection } from "@/components/faq";
import { JsonLd } from "@/components/json-ld";
import { pageJsonLd, pageMetadata } from "@/lib/seo";
import { setRequestLocale } from "next-intl/server";
import { copy } from "@/components/live/copy";
import { LiveHeading } from "@/components/live/heading";
import { Results } from "@/components/live/results";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/results", (await params).locale);
}

export default async function ResultsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <LiveHeading title={copy(locale).results} page="results" />
      <Results />
      <FaqSection route="/results" />
      <JsonLd data={await pageJsonLd("/results", locale)} />
    </>
  );
}
