import { eventNode, pageJsonLd, pageMetadata } from "@/lib/seo";
import { setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/sections/hero";
import { LiveStrip } from "@/components/live/strip";
import { MarqueeBar } from "@/components/sections/marquee-bar";
import { About } from "@/components/sections/about";
import { Stats } from "@/components/sections/stats";
import { Bento } from "@/components/sections/bento";
import { Categories } from "@/components/sections/categories";
import { VenuesPreview } from "@/components/sections/venues-preview";
import { ClubsWall } from "@/components/sections/clubs-wall";
import { Gallery } from "@/components/sections/gallery";
import { FaqSection } from "@/components/faq";
import { JsonLd } from "@/components/json-ld";
import { CtaBlock } from "@/components/sections/cta-block";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/", (await params).locale);
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <Hero />
      <LiveStrip />
      <MarqueeBar />
      <About of="organisation" />
      <Stats />
      <Bento />
      <Categories />
      <VenuesPreview />
      <ClubsWall />
      <Gallery />
      <FaqSection route="/" />
      <CtaBlock />
      <JsonLd data={await pageJsonLd("/", locale, [await eventNode(locale)])} />
    </>
  );
}
