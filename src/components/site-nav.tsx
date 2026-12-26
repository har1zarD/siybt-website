"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { EVENT, LOGOS } from "@/lib/facts";
import { cn } from "@/lib/utils";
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
  { href: "/gallery" as const, key: "gallery" },
  { href: "/contact" as const, key: "contact" },
];

export function SiteNav() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuPath, setMenuPath] = useState<typeof pathname | null>(null);
  const open = menuPath === pathname;
  if (menuPath !== null && !open) setMenuPath(null);
  const closeIfCurrent = (href: string) => {
    if (href === pathname) setMenuPath(null);
  };

  useLayoutEffect(() => {
    let previous: boolean | undefined;
    const onScroll = () => {
      const next = window.scrollY > 64;
      if (previous === next) return;
      previous = next;
      setScrolled(next);
    };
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
    const wide = matchMedia("(min-width: 1280px)");
    const close = () => setMenuPath(null);
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", escape);
    wide.addEventListener("change", close);
    return () => {
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", escape);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-200 print:hidden",
        open
          ? "flex h-dvh flex-col bg-[var(--color-paper)] max-xl:border-0"
          : scrolled
          ? "bg-paper border-b border-line-strong"
          : "bg-linear-to-b from-ink/85 to-ink/20"
      )}
    >
      <div className={cn("container-edge mx-auto flex w-full items-center justify-between xl:gap-5", scrolled ? "py-2.5" : "py-4")}>
        <Link href="/" onClick={() => closeIfCurrent("/")} className={cn("flex items-center gap-2 sm:gap-3 transition-colors", tone === "snow" ? "text-[var(--color-snow)]" : "text-[var(--color-ink)]")} aria-label={EVENT.name}>
          <Image src={LOGOS.crest} alt="" width={40} height={40} loading="eager" className="h-9 w-9 object-contain" />
          <span className="font-display text-base uppercase leading-tight tracking-[0.06em] max-sm:w-20 max-[345px]:w-17"><Name>{EVENT.name}<span className="hidden sm:inline"> {EVENT.year}</span></Name></span>
        </Link>

        <nav className={cn("hidden xl:flex items-center gap-5 2xl:gap-7 text-[0.9375rem] font-medium transition-colors", tone === "snow" ? "text-[var(--color-snow)]" : "text-[var(--color-ink)]")}>
          {NAV.map((n) => {
            const active = pathname === n.href;
            return (
              <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined} className="group relative inline-flex items-center py-2">
                {t(n.key)}
                <span aria-hidden className={cn(
                  "absolute bottom-0 left-0 h-0.5 w-full origin-left bg-accent transition-transform duration-200",
                  active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                )} />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 sm:gap-3">
          <LanguageSwitcher tone={tone} />
          <Link
            href="/live"
            onClick={() => closeIfCurrent("/live")}
            className="hidden min-h-11 items-center gap-2 rounded-input bg-accent px-5 text-sm font-semibold tracking-wider text-ink uppercase transition-colors hover:bg-accent-glow md:inline-flex"
          >
            {t("live")}
          </Link>
          <button
            onClick={() => setMenuPath(open ? null : pathname)}
            aria-label={t("menu")}
            aria-expanded={open}
            className={cn(
              "xl:hidden inline-flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border",
              tone === "snow" ? "border-white/30 text-[var(--color-snow)]" : "border-[var(--color-line-strong)] text-[var(--color-ink)]"
            )}
          >
            <span className={cn("h-px w-5 bg-current transition-transform", open && "translate-y-[3px] rotate-45")} />
            <span className={cn("h-px w-5 bg-current transition-transform", open && "-translate-y-[3px] -rotate-45")} />
          </button>
        </div>
      </div>

      {open && (
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-[var(--color-line)] xl:hidden">
          <nav className="container-edge mx-auto flex min-h-full flex-col py-4 text-[var(--color-ink)]">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => closeIfCurrent(n.href)} className="border-b border-[var(--color-line)] py-[clamp(7px,1.3svh,14px)] font-display text-[clamp(22px,3.6svh,34px)] leading-tight">
                {t(n.key)}
              </Link>
            ))}
            <span className="h-5 shrink-0" />
            <Link href="/live" onClick={() => closeIfCurrent("/live")} className="mt-auto inline-flex md:hidden shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-accent)] px-5 py-4 text-sm font-semibold uppercase tracking-[0.14em] text-[var(--color-ink)]">
              {t("live")}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
