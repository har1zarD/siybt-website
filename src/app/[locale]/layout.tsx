import type { Metadata, Viewport } from "next";
import { Inter_Tight, Anton, JetBrains_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import "../globals.css";
import { MusicMute } from "@/components/music";
import { CustomCursor } from "@/components/custom-cursor";
import { PhotoLoader } from "@/components/photo-loader";
import { RouteTransition } from "@/components/route-transition";
import { ScrollProgress } from "@/components/scroll-progress";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { SEARCH_DOCS, SEARCH_HELP, searchEndpoint } from "@/lib/agents/http";
import { WebMcp } from "@/components/web-mcp";
import { CONTACT } from "@/lib/facts";
import { SCHEDULE_BOOT } from "@/lib/schedule-boot";
import { jsonLd, pageMetadata, siteJsonLd } from "@/lib/seo";
import { siteOrigin } from "@/lib/site-url";
import { routing } from "@/i18n/routing";

const sans = Inter_Tight({ subsets: ["latin", "latin-ext"], variable: "--font-sans", display: "swap" });
const display = Anton({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-display", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-mono", display: "swap", preload: false });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    ...(await pageMetadata("/", locale)),
    // Pages set their own address; anything else (match, team, not found) must not inherit the home page's.
    alternates: undefined,
    metadataBase: new URL(await siteOrigin()),
    title: { default: CONTACT.organization, template: `%s | ${CONTACT.organization}` },
    applicationName: CONTACT.organization,
    manifest: "/manifest.webmanifest",
    other: { "geo.region": "BA-SAR", "geo.placename": "Sarajevo", "geo.position": "43.82681;18.31317", ICBM: "43.82681, 18.31317",
      "agent:instructions": SEARCH_HELP, "agent:endpoint": searchEndpoint(await siteOrigin()), "agent:method": "GET", "agent:documentation": SEARCH_DOCS,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#004aad",
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [messages, site] = await Promise.all([getMessages(), siteJsonLd()]);
  const { nav, languageSwitcher, countdown, clubsWall, common, teams, schedule, venuesPage, gallery } = messages;

  return (
    // The boot script writes to <html> before React starts.
    <html lang={locale} className={`${sans.variable} ${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <body className="public-site min-h-svh bg-[var(--color-paper)] text-[var(--color-ink)]">
        <script dangerouslySetInnerHTML={{ __html: SCHEDULE_BOOT }} />
        <NextIntlClientProvider locale={locale} messages={{ nav, languageSwitcher, countdown, clubsWall, common, teams, schedule, venuesPage, gallery }}>
          <WebMcp />
          <CustomCursor />
          <ScrollProgress />
          <PhotoLoader />
          <RouteTransition>
            <SiteNav />
            <main>{children}</main>
            <SiteFooter />
          </RouteTransition>
          <MusicMute />
        </NextIntlClientProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(site)} />
      </body>
    </html>
  );
}
