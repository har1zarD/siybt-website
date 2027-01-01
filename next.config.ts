import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  output: "standalone",
  // Read from the disk by src/og/card.tsx.
  outputFileTracingIncludes: { "/og/[lang]/[kind]/[name]": ["./src/og/fonts/*", "./src/og/plates/*"] },
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [420, 640, 828, 1080, 1280, 1600, 2048],
    imageSizes: [48, 96, 112, 128, 192, 224, 256, 320],
  },
  headers: async () => [
    {
      source: "/:asset(.*\\.webp)",
      has: [{ type: "query", key: "v", value: "[a-f0-9]{12}" }],
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    },
  ],
  // The January albums had other addresses until 30 December 2026.
  redirects: async () => [
    ...["2025", "2026"].flatMap((year) => ["/gallery", "/bs/galerija", "/tr/galeri"].map((path) => (
      { source: `${path}/winter-${year}`, destination: `${path}/january-${year}`, permanent: true }
    ))),
    // Addresses where feed readers and crawlers look for the feed.
    ...["/feed", "/feed.xml", "/blog/rss.xml", "/blogs/rss.xml"].map((source) => ({ source, destination: "/rss.xml", permanent: true })),
    // The Media page was removed; its old addresses lead to the home page of the same language.
    { source: "/media", destination: "/", permanent: false },
    { source: "/bs/medija", destination: "/bs", permanent: false },
    { source: "/tr/medya", destination: "/tr", permanent: false },
  ],
};

export default withNextIntl(nextConfig);
