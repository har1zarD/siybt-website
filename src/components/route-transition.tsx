"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { getImageProps } from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { createNavigation } from "next-intl/navigation";
import { routing } from "@/i18n/routing";
import { destinationImage } from "@/lib/hero-images";
import { shouldSaveData } from "@/lib/utils";

const { Link: LocaleLink } = createNavigation(routing);
type LinkProps = ComponentPropsWithoutRef<typeof LocaleLink>;
type Navigate = (link: HTMLAnchorElement, options: Pick<LinkProps, "href" | "replace" | "scroll">) => void;
const Navigation = createContext<Navigate | null>(null);

// Faster than this, a page needs no sign that it is loading.
const QUIET = 120;
// The old page waits this long for the photo on top of the new one.
const PHOTO = 1500;
const GIVE_UP = 15000;

const photos = new Map<string, Promise<unknown>>();

/** Fetches the photo on top of a page, so that it is there when the page opens. */
function warm(href: LinkProps["href"]) {
  if (shouldSaveData()) return;
  const hero = destinationImage(typeof href === "string" ? href : href.pathname);
  if (!hero) return;
  const { src, sizes } = hero;
  let photo = photos.get(src);
  if (!photo) {
    const { props } = getImageProps({ src, alt: "", fill: true, sizes });
    const image = new Image();
    image.fetchPriority = "high";
    image.sizes = props.sizes ?? "";
    image.srcset = props.srcSet ?? "";
    image.src = props.src;
    photo = image.decode().catch(() => photos.delete(src));
    photos.set(src, photo);
  }
  return photo;
}

export function Link(props: LinkProps) {
  const anchor = useRef<HTMLAnchorElement>(null);
  const navigate = useContext(Navigation);
  return (
    <LocaleLink {...props} ref={anchor}
      onPointerEnter={(event) => { props.onPointerEnter?.(event); warm(props.href); }}
      onNavigate={props.onNavigate ?? ((event) => {
        const link = anchor.current;
        if (!link || !navigate || props.locale || link.pathname === location.pathname) return;
        event.preventDefault();
        navigate(link, props);
      })} />
  );
}

/** Opens pages. The one on screen stays until the next is ready; the line on top and the pressed link show the wait. */
export function RouteTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const line = useRef<HTMLDivElement>(null);
  const current = useRef<{ link: HTMLAnchorElement; timers: number[] } | null>(null);

  const finish = useCallback(() => {
    const visit = current.current;
    current.current = null;
    if (!visit) return;
    visit.timers.forEach(window.clearTimeout);
    visit.link.removeAttribute("data-pending");
    const { dataset } = line.current!;
    if (dataset.state === "loading") dataset.state = "done";
  }, []);

  useLayoutEffect(finish, [pathname, finish]);
  useEffect(() => {
    window.addEventListener("popstate", finish);
    return () => { window.removeEventListener("popstate", finish); finish(); };
  }, [finish]);

  const navigate = useCallback<Navigate>((link, { href, replace, scroll }) => {
    if (current.current?.link === link) return;
    finish();
    const target = link.pathname + link.search + link.hash;
    const visit = {
      link,
      timers: [
        window.setTimeout(() => {
          link.setAttribute("data-pending", "");
          line.current!.dataset.state = "loading";
        }, QUIET),
        window.setTimeout(finish, GIVE_UP),
      ],
    };
    current.current = visit;
    const open = () => {
      // Another link was pressed meanwhile, or the visitor went back.
      if (current.current !== visit) return;
      if (replace) router.replace(target, { scroll });
      else router.push(target, { scroll });
    };
    const photo = warm(href);
    if (!photo) return open();
    router.prefetch(target);
    void Promise.race([photo, new Promise((done) => window.setTimeout(done, PHOTO))]).then(open);
  }, [finish, router]);

  return (
    <Navigation.Provider value={navigate}>
      {children}
      <div ref={line} aria-hidden className="route-line" onTransitionEnd={(event) => {
        if (event.propertyName === "opacity" && event.currentTarget.dataset.state === "done") delete event.currentTarget.dataset.state;
      }} />
    </Navigation.Provider>
  );
}
