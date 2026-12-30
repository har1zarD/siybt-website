"use client";

import { useLayoutEffect, useState, useTransition } from "react";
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
  // The moon and star sit left of the middle of the flag; in a circle they belong in the middle.
  { code: "tr", name: "Türkçe", Flag: TR, shift: "-41.9%" },
] as const satisfies { code: Lang; name: string; Flag: typeof GB; shift?: string }[];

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

/** Another language is a new document for React: every photo, video and moving row starts again. */
function captureMotion() {
  const video = document.querySelector<HTMLVideoElement>("main video[data-playing]");
  return { video: video?.currentTime, rows: movingRows().map((row) => row.currentTime) };
}

const movingRows = () => document.getAnimations().filter((item) => (item as CSSAnimation).animationName === "marquee-x");
const remember = (lang: Lang) => { document.cookie = `NEXT_LOCALE=${lang}; Path=/; SameSite=Lax`; };
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

let swap: { motion: ReturnType<typeof captureMotion>; done: () => void } | undefined;

/** Brings the new page to where the old one was, before anyone sees it. */
async function settle({ motion, done }: NonNullable<typeof swap>) {
  for (const item of document.getAnimations()) if ((item as CSSAnimation).animationName === "rise") item.finish();
  movingRows().forEach((row, i) => { if (motion.rows[i] != null) row.currentTime = motion.rows[i]; });
  const seen = [...document.images].filter((image) => {
    const { top, bottom, width } = image.getBoundingClientRect();
    return width && bottom > 0 && top < window.innerHeight;
  });
  const photos = seen.map((image) => {
    image.loading = "eager";
    return image.decode().catch(() => {});
  });
  const video = motion.video === undefined ? null : document.querySelector<HTMLVideoElement>("main video");
  if (video) {
    video.style.transition = "none";
    video.currentTime = motion.video!;
    photos.push(video.play().then(() => video.setAttribute("data-playing", "")).catch(() => {}));
  }
  await Promise.race([Promise.all(photos), wait(900)]);
  // While the screen is held no scroll event comes, and the header would change its colour in plain sight.
  window.dispatchEvent(new Event("scroll"));
  await wait(30);
  for (const item of document.getAnimations()) if (item instanceof CSSTransition) item.finish();
  done();
}

export function LanguageSwitcher({ tone = "snow" }: { tone?: "snow" | "ink" }) {
  const t = useTranslations("languageSwitcher");
  const locale = useLang();
  const pathname = usePathname();
  const router = useRouter();
  const { id, album } = useParams<{ id: string; album: string }>();
  const [pending, start] = useTransition();
  const [target, setTarget] = useState<Lang | null>(null);
  const selected = target ?? locale;

  useLayoutEffect(() => {
    const saved = position;
    const restore = () => {
      if (!saved || position !== saved) return;
      position = undefined;
      if (saved.url !== location.pathname + location.search) return;
      const section = sections()[saved.index];
      if (!section) return;
      const offset = section.getBoundingClientRect().top - saved.top;
      if (Math.abs(offset) > 1) window.scrollBy({ top: offset, behavior: "instant" });
      const rail = section.querySelector(".category-slides");
      if (rail && saved.left !== undefined) rail.scrollLeft = saved.left;
    };
    const current = swap;
    if (current) {
      // The screen is held still here, so animation frames do not run.
      swap = undefined;
      setTimeout(() => { restore(); void settle(current); });
      return;
    }
    if (!saved) return;
    const frame = requestAnimationFrame(restore);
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
    if (target || next === selected) return;
    const url = destination(next);
    remember(next);
    setTarget(next);
    const replace = () => {
      position = capturePosition(url);
      start(() => router.replace(url + location.hash, { scroll: false }));
    };
    if (!document.startViewTransition) {
      replace();
      setTimeout(setTarget, 4000, null);
      return;
    }
    // The button slides over while the page loads. Then the old picture stays until the new page is complete.
    prepare(next);
    setTimeout(() => {
      const shown = new Promise<void>((done) => {
        swap = { motion: captureMotion(), done };
        setTimeout(() => { swap = undefined; done(); setTarget(null); }, 3000);
      });
      const { ready, finished } = document.startViewTransition(() => { replace(); return shown; });
      ready.catch(() => {});
      finished.catch(() => {});
    }, 240);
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
      {LOCALES.map(({ code, name, Flag, ...item }) => {
        const shift = "shift" in item ? item.shift : undefined;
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
              <Flag className="absolute left-1/2 top-1/2 h-full w-auto min-w-[150%] -translate-x-1/2 -translate-y-1/2" style={shift && { translate: `${shift} -50%` }} />
            </span>
            <span className="hidden sm:inline lg:max-[1440px]:hidden">{code}</span>
          </button>
        );
      })}
    </div>
  );
}
