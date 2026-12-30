"use client";

import { useLayoutEffect, useOptimistic, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useParams, useRouter } from "next/navigation";
import { getPathname, usePathname } from "@/i18n/navigation";
import { useLang, type Lang } from "@/i18n/lang";
import { cn, shouldSaveData } from "@/lib/utils";
import GB from "country-flag-icons/react/3x2/GB";
import BA from "country-flag-icons/react/3x2/BA";
import TR from "country-flag-icons/react/3x2/TR";

const LOCALES = [
  { code: "en", name: "English", Flag: GB },
  { code: "bs", name: "Bosanski", Flag: BA },
  { code: "tr", name: "Türkçe", Flag: TR },
] as const;

const sections = () => [...document.querySelectorAll<HTMLElement>("main > section, main > div, body > footer")]
  .filter((section) => section.getClientRects().length);

function capturePosition(url: string) {
  if (window.scrollY < 64) return;
  const parts = sections();
  const index = parts.findIndex((part) => part.getBoundingClientRect().bottom > window.innerHeight * 0.45);
  const section = parts[index];
  if (!section) return;
  const rail = section.querySelector(".category-slides");
  return { url, index, top: section.getBoundingClientRect().top, left: rail?.scrollLeft };
}

let position: ReturnType<typeof capturePosition>;

export function LanguageSwitcher({ tone = "snow" }: { tone?: "snow" | "ink" }) {
  const t = useTranslations("languageSwitcher");
  const locale = useLang();
  const pathname = usePathname();
  const router = useRouter();
  const { id, album } = useParams<{ id: string; album: string }>();
  const [pending, start] = useTransition();
  const [selected, select] = useOptimistic(locale);

  useLayoutEffect(() => {
    const saved = position;
    if (!saved) return;
    if (saved.url !== location.pathname + location.search) {
      position = undefined;
      return;
    }
    const frame = requestAnimationFrame(() => {
      if (position !== saved) return;
      position = undefined;
      const section = sections()[saved.index];
      if (!section) return;
      const offset = section.getBoundingClientRect().top - saved.top;
      if (Math.abs(offset) > 1) window.scrollBy({ top: offset, behavior: "instant" });
      const rail = section.querySelector(".category-slides");
      if (rail && saved.left !== undefined) rail.scrollLeft = saved.left;
    });
    return () => cancelAnimationFrame(frame);
  }, [locale, pathname, id, album]);

  const destination = (next: Lang) => {
    // Every language has its own address for a post; the page lists them in its head.
    if (pathname === "/blog/[slug]") {
      const alternate = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${next}"]`);
      return alternate ? new URL(alternate.href).pathname : getPathname({ locale: next, href: "/blog" });
    }
    const href = pathname === "/live/match/[id]" || pathname === "/live/team/[id]"
      ? { pathname, params: { id } }
      : pathname === "/gallery/[album]" ? { pathname, params: { album } }
      : pathname;
    return getPathname({ locale: next, href }) + location.search;
  };

  const prepare = (next: Lang) => {
    if (next !== selected && !shouldSaveData()) router.prefetch(destination(next));
  };

  const switchTo = (next: Lang) => {
    if (next === selected) return;
    const url = destination(next);
    position = capturePosition(url);
    document.cookie = `NEXT_LOCALE=${next}; Path=/; SameSite=Lax`;
    start(() => {
      select(next);
      router.replace(url + location.hash, { scroll: false });
    });
  };

  return (
    <div
      role="group"
      aria-label={t("label")}
      aria-busy={pending}
      className={cn(
        "relative inline-grid shrink-0 grid-cols-3 rounded-full border p-0.5 font-mono text-xs font-medium uppercase",
        tone === "snow" ? "border-white/35 bg-ink/50 text-snow" : "border-line-strong bg-snow/70 text-ink"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc((100%-4px)/3)] rounded-full shadow-sm transition-transform duration-300 ease-out-expo",
          tone === "snow" ? "bg-snow" : "bg-ink"
        )}
        style={{ transform: `translateX(${LOCALES.findIndex((item) => item.code === selected) * 100}%)` }}
      />
      {LOCALES.map(({ code, name, Flag }) => {
        const active = selected === code;
        return (
          <button
            type="button"
            key={code}
            onPointerEnter={() => prepare(code)}
            onFocus={() => prepare(code)}
            onClick={() => switchTo(code)}
            aria-pressed={active}
            aria-label={name}
            lang={code}
            className={cn(
              "relative inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-full uppercase transition-colors duration-200 sm:w-16 lg:max-[1440px]:w-10",
              active ? (tone === "snow" ? "text-ink" : "text-snow") : (tone === "snow" ? "hover:text-accent" : "hover:text-ochre")
            )}
          >
            <span aria-hidden className="relative block size-4 overflow-hidden rounded-full ring-1 ring-current/25">
              <Flag className="absolute left-1/2 top-1/2 h-full w-auto min-w-[150%] -translate-x-1/2 -translate-y-1/2" />
            </span>
            <span className="hidden sm:inline lg:max-[1440px]:hidden">{code}</span>
          </button>
        );
      })}
    </div>
  );
}
