import Link from "next/link";
import { ArrowUpRight, ImagePlus, LayoutGrid } from "lucide-react";
import { EVENT } from "@/lib/facts";
import { daysUntilTournament, FIRST_POST, KINDS, newPost } from "@/lib/instagram";
import { PageHeader } from "@/components/admin/data-table";
import { Preview } from "@/components/admin/instagram/preview";

export const dynamic = "force-dynamic";

const FEATURED = ["announcement", "match", "result", "recap", "countdown"] as const;

function SocialStudio() {
  const daysLeft = daysUntilTournament();
  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-ink text-white shadow-card">
      <svg aria-hidden viewBox="0 0 620 400" className="pointer-events-none absolute -top-14 -left-28 -z-10 w-[42rem] -rotate-[25deg] fill-none stroke-white/[.09]" strokeWidth="2">
        <path d="M0 0H600V388H0Z M270 0V388 M600 119H456V269H600 M600 45C242 45 242 343 600 343" />
        <circle cx="270" cy="194" r="67" /><circle cx="456" cy="194" r="75" />
      </svg>
      <div className="grid items-center gap-5 bg-linear-to-r from-ink/40 via-primary-deep/60 to-primary p-5 sm:p-7 lg:grid-cols-[17rem_1fr] lg:gap-8 lg:p-8">
        <div>
          <div className="mb-2 flex items-center gap-2 font-mono text-[10px] font-medium tracking-widest text-accent uppercase">
            <span className="h-3 w-1.5 -skew-x-[22deg] bg-accent shadow-[9px_0_0_currentColor]" />
            <span className="ml-2">Instagram &amp; Facebook</span>
          </div>
          <h2 className="text-4xl sm:text-5xl">Social studio</h2>
          <p className="mt-2 text-sm text-blue-100">Pick a design, add your details and download a post or story.</p>
          <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 lg:flex-col lg:items-start">
            <Link href="/admin/instagram?templates=all" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-4 text-sm font-bold text-ink transition hover:bg-accent-glow">
              <LayoutGrid aria-hidden className="size-4" /> All {Object.keys(KINDS).length} templates
            </Link>
            <Link href="/admin/instagram?template=photo&photos=1" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:text-accent">
              <ImagePlus aria-hidden className="size-4" /> Use my photo
            </Link>
          </div>
        </div>
        <div className="flex min-w-0 snap-x gap-3 overflow-x-auto p-1 sm:grid sm:grid-cols-5 sm:gap-3 sm:overflow-visible xl:gap-4">
          {FEATURED.map((kind) => (
            <Link
              key={kind} href={`/admin/instagram?template=${kind}`} aria-label={`Create ${KINDS[kind].label}`}
              className="group w-[42%] shrink-0 snap-start rounded-xl sm:w-auto"
            >
              <div className="overflow-hidden rounded-xl shadow-lg ring-1 ring-white/25 transition group-hover:-translate-y-1 group-hover:ring-2 group-hover:ring-accent">
                <Preview post={kind === "result" ? FIRST_POST : newPost(kind)} daysLeft={daysLeft} thumbnail />
              </div>
              <span className="mt-2 flex items-center justify-between gap-1 text-[13px] font-semibold group-hover:text-accent">
                {KINDS[kind].label} <ArrowUpRight aria-hidden className="hidden size-4 shrink-0 text-white/70 xl:block" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function AdminHome() {
  return (
    <>
      <PageHeader title="Overview" subtitle={EVENT.date.en} />
      <SocialStudio />
    </>
  );
}
