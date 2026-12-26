import type { Metadata, Viewport } from "next";
import { Inter_Tight, Anton, JetBrains_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import "../globals.css";
import { CustomCursor } from "@/components/custom-cursor";
import { RouteTransition } from "@/components/route-transition";
import { ScrollProgress } from "@/components/scroll-progress";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { EVENT } from "@/lib/facts";
import { eventJsonLd, jsonLd, pageMetadata } from "@/lib/seo";
import { siteOrigin } from "@/lib/site-url";
import { LiveControls } from "@/components/live/controls";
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
    title: { default: `${EVENT.name} ${EVENT.year}`, template: `%s | ${EVENT.name} ${EVENT.year}` },
    applicationName: EVENT.name,
    manifest: "/manifest.webmanifest",
    other: { "geo.region": "BA-SAR", "geo.placename": "Sarajevo", "geo.position": "43.82681;18.31317", ICBM: "43.82681, 18.31317" },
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
  const [messages, event] = await Promise.all([getMessages(), eventJsonLd(locale)]);
  const { nav, languageSwitcher, countdown, clubsWall, common, teams, schedule, venuesPage, gallery } = messages;

  return (
    <html lang={locale} className={`${sans.variable} ${display.variable} ${mono.variable}`}>
      <body className="public-site min-h-svh bg-[var(--color-paper)] text-[var(--color-ink)]">
        <NextIntlClientProvider locale={locale} messages={{ nav, languageSwitcher, countdown, clubsWall, common, teams, schedule, venuesPage, gallery }}>
          <CustomCursor />
          <ScrollProgress />
          <RouteTransition>
            <SiteNav />
            <main>{children}</main>
            <SiteFooter />
            <LiveControls />
          </RouteTransition>
        </NextIntlClientProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(event)} />
      </body>
    </html>
  );
}
