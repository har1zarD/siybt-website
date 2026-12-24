"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { EVENT, LOGOS } from "@/lib/facts";
import { cn } from "@/lib/utils";
import { Magnetic } from "./magnetic";
import { LanguageSwitcher } from "./language-switcher";
import Image from "next/image";
import { Name } from "@/components/name";

const NAV = [
  { href: "/tournament" as const, key: "tournament" },
  { href: "/schedule" as const, key: "schedule" },
  { href: "/venues" as const, key: "venues" },
  { href: "/stay" as const, key: "stay" },
  { href: "/teams" as const, key: "teams" },
  { href: "/family" as const, key: "family" },
  { href: "/sponsors" as const, key: "sponsors" },
  { href: "/media" as const, key: "media" },
  { href: "/contact" as const, key: "contact" },
];

export function SiteNav() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Every page sits on a dark hero at the top - keep the navbar in "snow" tone
  // until the user scrolls past it, then switch to "ink" once the paper backdrop kicks in.
  const tone = scrolled || open ? "ink" : "snow";

  // The open menu is the whole screen: the page behind it neither shows nor scrolls.
  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    const wide = matchMedia("(min-width: 1024px)");
    const close = () => setOpen(false);
    wide.addEventListener("change", close);
    return () => {
      document.documentElement.style.overflow = "";
      wide.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-opacity duration-500",
        open
          ? "flex h-dvh flex-col bg-[var(--color-paper)] max-lg:border-0"
          : scrolled
          ? "bg-[var(--color-paper)]/85 backdrop-blur-2xl border-b border-[var(--color-line)]"
          : "bg-gradient-to-b from-[rgba(0,0,0,0.45)] via-[rgba(0,0,0,0.18)] to-transparent"
      )}
    >
      <div className={cn("container-edge mx-auto flex w-full items-center justify-between", scrolled ? "py-3" : "py-5")}>
        <Link href="/" className={cn("flex items-center gap-2 sm:gap-3 transition-colors", tone === "snow" ? "text-[var(--color-snow)]" : "text-[var(--color-ink)]")} aria-label={EVENT.name}>
          <Image src={LOGOS.crest} alt="" width={40} height={40} loading="eager" className="h-9 w-9 object-contain" />
          <span className="font-display text-base uppercase leading-tight tracking-[0.06em] max-sm:w-20"><Name>{EVENT.name}<span className="hidden sm:inline"> {EVENT.year}</span></Name></span>
        </Link>

        <nav className={cn("hidden lg:flex items-center gap-4 xl:gap-7 text-sm transition-colors", tone === "snow" ? "text-[var(--color-snow)]" : "text-[var(--color-ink)]")}>
          {NAV.map((n) => {
            const active = pathname === n.href;
            return (
              <Magnetic key={n.href} strength={0.18}>
                <Link href={n.href} className="group relative inline-flex items-center py-1">
                  <span className={cn("transition-opacity", active ? "opacity-100" : "opacity-85 group-hover:opacity-60")}>{t(n.key)}</span>
                  <span
                    className={cn(
                      "absolute -bottom-0.5 left-0 h-px w-full origin-left bg-[var(--color-accent)] transition-transform duration-300 ease-out",
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    )}
                  />
                </Link>
              </Magnetic>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 sm:gap-3">
          <LanguageSwitcher tone={tone} />
          <Magnetic strength={0.22}>
            <Link
              href="/live"
              className="hidden md:inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-transparent bg-[var(--color-accent)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)] transition-all hover:border-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--color-snow)]"
            >
              {t("live")}
            </Link>
          </Magnetic>
          <button
            onClick={() => setOpen((o) => !o)}
            aria-label={t("menu")}
            aria-expanded={open}
            className={cn(
              "lg:hidden inline-flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border",
              tone === "snow" ? "border-white/30 text-[var(--color-snow)]" : "border-[var(--color-line-strong)] text-[var(--color-ink)]"
            )}
          >
            <span className={cn("h-px w-5 bg-current transition-transform", open && "translate-y-[3px] rotate-45")} />
            <span className={cn("h-px w-5 bg-current transition-transform", open && "-translate-y-[3px] -rotate-45")} />
          </button>
        </div>
      </div>

      {open && (
        <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-[var(--color-line)] lg:hidden">
          <nav className="container-edge mx-auto flex min-h-full flex-col py-4 text-[var(--color-ink)]">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="border-b border-[var(--color-line)] py-[clamp(7px,1.3svh,14px)] font-display text-[clamp(22px,3.6svh,34px)] leading-tight">
                {t(n.key)}
              </Link>
            ))}
            <span className="h-5 shrink-0" />
            <Link href="/live" onClick={() => setOpen(false)} className="mt-auto inline-flex shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-accent)] px-5 py-4 text-sm font-semibold uppercase tracking-[0.14em] text-[var(--color-ink)]">
              {t("live")}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
