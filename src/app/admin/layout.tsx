import type { Metadata } from "next";
import { Inter_Tight, JetBrains_Mono, Anton } from "next/font/google";
import { AdminNavigation } from "@/components/admin/navigation";
import "../globals.css";

const sans = Inter_Tight({ subsets: ["latin", "latin-ext"], variable: "--font-sans", display: "swap" });
const display = Anton({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-display", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = { title: "BT Organization - Admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // Auth is enforced upstream in src/proxy.ts (HTTP Basic).
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable}`}>
      <body className="min-h-svh bg-paper text-ink [--radius-sm:9px] [--radius-md:14px] [--color-line-strong:#cfdaea]">
        <AdminNavigation />
        <main className="mx-auto max-w-7xl px-4 pt-5 pb-12 sm:px-6 sm:pt-8 lg:px-8">{children}</main>
      </body>
    </html>
  );
}
