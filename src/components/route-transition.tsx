"use client";

import { createContext, useCallback, useContext, useLayoutEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { preload } from "react-dom";
import Image, { getImageProps } from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { createNavigation } from "next-intl/navigation";
import { routing } from "@/i18n/routing";
import { LOGOS } from "@/lib/facts";
import { destinationImage } from "@/lib/hero-images";
import { shouldSaveData } from "@/lib/utils";

const { Link: LocaleLink } = createNavigation(routing);
type LinkProps = ComponentPropsWithoutRef<typeof LocaleLink>;
type Navigate = (href: string, options: Pick<LinkProps, "href" | "replace" | "scroll">) => boolean;
const Navigation = createContext<Navigate | null>(null);

export function Link(props: LinkProps) {
  const anchor = useRef<HTMLAnchorElement>(null);
  const navigate = useContext(Navigation);
  return (
    <LocaleLink {...props} ref={anchor} onNavigate={props.onNavigate ?? ((event) => {
      const link = anchor.current;
      if (!link || props.locale || link.pathname === location.pathname) return;
      if (navigate?.(link.pathname + link.search + link.hash, props)) event.preventDefault();
    })} />
  );
}

export function RouteTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const curtain = useRef<HTMLDivElement>(null);
  const pending = useRef<(() => void) | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const reveal = useCallback(() => {
    window.clearTimeout(timer.current);
    pending.current = null;
    curtain.current?.removeAttribute("data-closed");
  }, []);

  useLayoutEffect(() => {
    reveal();
    window.addEventListener("popstate", reveal);
    return () => {
      window.removeEventListener("popstate", reveal);
      window.clearTimeout(timer.current);
    };
  }, [pathname, reveal]);

  const navigate = useCallback<Navigate>((href, { href: target, replace, scroll }) => {
    const layer = curtain.current;
    if (!layer) return false;
    if (layer.hasAttribute("data-closed")) return true;
    const saveData = shouldSaveData();
    if (!saveData) {
      const src = destinationImage(typeof target === "string" ? target : target.pathname);
      if (src) {
        const { props } = getImageProps({ src, alt: "", fill: true, sizes: "100vw" });
        preload(props.src, { as: "image", imageSrcSet: props.srcSet, imageSizes: props.sizes, fetchPriority: "high" });
      }
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (!saveData) router.prefetch(href);

    const commit = () => {
      pending.current = null;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(reveal, 2500);
      if (replace) router.replace(href, { scroll });
      else router.push(href, { scroll });
    };
    pending.current = commit;
    layer.setAttribute("data-closed", "");
    timer.current = window.setTimeout(commit, 360);
    return true;
  }, [reveal, router]);

  return (
    <Navigation.Provider value={navigate}>
      {children}
      <div ref={curtain} aria-hidden className="route-curtain" onTransitionEnd={(event) => {
        if (event.propertyName === "transform") pending.current?.();
      }}>
        {["left", "right"].map((side) => (
          <div key={side} className="route-panel">
            <Image src={LOGOS.crest} alt="" width={128} height={128} loading="eager" fetchPriority="low" draggable={false} />
          </div>
        ))}
      </div>
    </Navigation.Provider>
  );
}
