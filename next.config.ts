import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.pexels.com" },
      { protocol: "https", hostname: "videos.pexels.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "cdn.coverr.co" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "api.maptiler.com" },
    ],
    formats: ["image/avif", "image/webp"],
    // No 3840 px step: a 2560 px picture is enough for a full-width photo on a 2x laptop.
    deviceSizes: [420, 640, 828, 1080, 1280, 1600, 1920, 2560],
    minimumCacheTTL: 2678400,
  },
  // The Media page was removed; its old addresses lead to the home page of the same language.
  redirects: async () => [
    { source: "/media", destination: "/", permanent: false },
    { source: "/bs/medija", destination: "/bs", permanent: false },
    { source: "/tr/medya", destination: "/tr", permanent: false },
  ],
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
};

export default withNextIntl(nextConfig);
