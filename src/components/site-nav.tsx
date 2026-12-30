"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { CONTACT, LOGOS } from "@/lib/facts";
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
  // Hidden for now:
  // { href: "/family" as const, key: "family" },
  // { href: "/sponsors" as const, key: "sponsors" },
  { href: "/gallery" as const, key: "gallery" },
  { href: "/blog" as const, key: "blog" },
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

  // A blog post starts on white paper. Every other page sits on a dark hero at the top - keep the navbar in "snow" tone
  // until the user scrolls past it, then switch to "ink" once the paper backdrop kicks in.
  const light = pathname === "/blog/[slug]";
  const tone = scrolled || open || light ? "ink" : "snow";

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
          : light
          ? "bg-snow border-b border-line"
          : "bg-linear-to-b from-ink/85 to-ink/20"
      )}
    >
      <div className={cn("container-edge mx-auto flex w-full items-center justify-between xl:gap-5", scrolled ? "py-2.5" : "py-4")}>
        <Link href="/" onClick={() => closeIfCurrent("/")} className={cn("flex shrink-0 items-center gap-2 sm:gap-3 transition-colors max-[22.4rem]:gap-1.5", tone === "snow" ? "text-[var(--color-snow)]" : "text-[var(--color-ink)]")} aria-label={CONTACT.organization}>
          <Image src={LOGOS.bt} alt="" width={48} height={48} loading="eager" className="size-11 object-contain max-[22.4rem]:size-9 max-[21rem]:size-8" />
          <span className="font-display text-base uppercase leading-tight whitespace-nowrap tracking-[0.06em] max-[24.3rem]:tracking-[0.02em] max-[22.4rem]:text-sm max-[22.4rem]:tracking-normal max-[21rem]:text-[0.8125rem]"><Name>{CONTACT.organization}</Name></span>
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
            className="press-button max-md:hidden"
            data-size="sm"
            data-tone="live"
          >
            <span aria-hidden className="live-dot" />{t("live")}
          </Link>
          <button
            onClick={() => setMenuPath(open ? null : pathname)}
            aria-label={t("menu")}
            aria-expanded={open}
            className={cn(
              "xl:hidden inline-flex h-11 w-11 shrink-0 flex-col items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border",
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
            <Link href="/live" onClick={() => closeIfCurrent("/live")} data-tone="live" className="press-button mt-auto mb-2 shrink-0 md:hidden">
              <span aria-hidden className="live-dot" />{t("live")}<ArrowRight aria-hidden />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
