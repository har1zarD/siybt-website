"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Images } from "lucide-react";
import { CONTACT, EVENT, LOGOS } from "@/lib/facts";
import { cn } from "@/lib/utils";

const NAV = [
  ["/admin/instagram", "Social studio", Images],
] as const;

export function AdminNavigation() {
  const path = usePathname();
  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/admin" className="flex items-center gap-2.5 py-3 lg:py-4">
          <Image src={LOGOS.bt} width={44} height={44} alt="" />
          <span className="text-base font-bold leading-tight">
            {CONTACT.organization}
            <span className="mt-0.5 block font-mono text-[10px] tracking-widest text-cold uppercase">{EVENT.year} / Admin</span>
          </span>
        </Link>
        <nav aria-label="Admin" className="order-last flex w-full gap-5 overflow-x-auto text-sm font-semibold md:justify-center lg:order-none lg:w-auto lg:gap-4 lg:self-stretch xl:gap-7">
          {NAV.map(([href, label, Icon]) => (
            <Link
              key={href} href={href} aria-current={path === href ? "page" : undefined}
              className={cn("flex shrink-0 items-center gap-2 border-b-[3px] pt-3 pb-2.5 transition-colors focus-visible:-outline-offset-4",
                path === href ? "border-primary text-primary" : "border-transparent text-cold hover:text-primary")}
            >
              <Icon aria-hidden className="size-4 lg:hidden xl:block" />{label}
            </Link>
          ))}
        </nav>
        <Link href="/" className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line-strong px-3.5 text-sm font-semibold transition hover:border-primary hover:text-primary">
          View site <ArrowUpRight aria-hidden className="size-4" />
        </Link>
      </div>
    </header>
  );
}
