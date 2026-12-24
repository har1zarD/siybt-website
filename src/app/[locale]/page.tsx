import { pageMetadata } from "@/lib/seo";
import { connection } from "next/server";
import { setRequestLocale } from "next-intl/server";
import { isLiveDate } from "@/lib/tournament/phase";
import { Hero } from "@/components/sections/hero";
import { HomeLeaders } from "@/components/live/home-leaders";
import { MarqueeBar } from "@/components/sections/marquee-bar";
import { About } from "@/components/sections/about";
import { Stats } from "@/components/sections/stats";
import { Bento } from "@/components/sections/bento";
import { Categories } from "@/components/sections/categories";
import { VenuesPreview } from "@/components/sections/venues-preview";
import { ClubsWall } from "@/components/sections/clubs-wall";
import { SponsorsStrip } from "@/components/sections/sponsors-strip";
import { Gallery } from "@/components/sections/gallery";
import { CtaBlock } from "@/components/sections/cta-block";

async function getInitialMode() {
  await connection();
  return isLiveDate(Date.now());
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata("/", (await params).locale);
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const initialLive = await getInitialMode();
  return (
    <>
      <Hero initialLive={initialLive} />
      <HomeLeaders initialLive={initialLive} />
      <MarqueeBar />
      <About />
      <Stats />
      <Bento />
      <Categories />
      <VenuesPreview />
      <ClubsWall />
      <Gallery />
      <SponsorsStrip />
      <CtaBlock />
    </>
  );
}
