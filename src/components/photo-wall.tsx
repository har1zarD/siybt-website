"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Touch } from "react";
import { preload } from "react-dom";
import Image, { getImageProps } from "next/image";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { phoneSizes } from "@/lib/photo-sizes";
import { cn } from "@/lib/utils";

type Picture = { src: string; width: number; height: number; preview: string; caption: string };
type Selection = { index: number; trigger: HTMLAnchorElement };
const Wall = createContext<{ photos: Picture[]; open: (selection: Selection) => void } | null>(null);
const BUTTON = "grid size-12 place-items-center rounded-full bg-snow/15 transition-colors hover:bg-accent hover:text-ink";

export function PhotoWall({ photos, children }: { photos: Picture[]; children: ReactNode }) {
  const [selection, setSelection] = useState<Selection | null>(null);

  return (
    <Wall value={{ photos, open: setSelection }}>
      {children}
      {selection && <Viewer photos={photos} start={selection} close={() => setSelection(null)} />}
    </Wall>
  );
}

type PhotoProps = { index: number; sizes: string; eager?: boolean; className?: string; style?: CSSProperties };

export function WallPhoto({ index, sizes, eager, className, style }: PhotoProps) {
  const { photos, open } = useContext(Wall)!;
  const photo = photos[index];
  const t = useTranslations("gallery");

  return (
    <a href={photo.src} aria-haspopup="dialog" aria-label={`${t("open")}: ${photo.caption}, ${index + 1} / ${photos.length}`}
      className={cn("group block min-w-0 scroll-mt-16 overflow-hidden rounded-input bg-ink focus-visible:relative focus-visible:z-10", className)}
      style={style}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        open({ index, trigger: event.currentTarget });
      }}>
      <Image src={photo.src} alt={photo.caption} width={photo.width} height={photo.height} sizes={phoneSizes(sizes)}
        placeholder="blur" blurDataURL={photo.preview} loading={eager ? "eager" : "lazy"} draggable={false}
        className="h-auto w-full motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out-expo motion-safe:group-hover:scale-[1.025]" />
    </a>
  );
}

function Viewer({ photos, start, close }: { photos: Picture[]; start: Selection; close: () => void }) {
  const t = useTranslations("gallery");
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<Touch | null>(null);
  const [index, setIndex] = useState(start.index);
  const shot = photos[index];
  const count = photos.length;
  const step = (by: number) => setIndex((current) => (current + by + count) % count);

  useLayoutEffect(() => {
    const node = dialog.current!;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    node.showModal();
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = overflow;
      node.close();
      start.trigger.focus({ preventScroll: true });
    };
  }, [start]);

  useEffect(() => {
    for (const by of [-1, 1]) {
      const { src, width, height } = photos[(index + by + count) % count];
      const { props } = getImageProps({ src, alt: "", width, height, sizes: "100vw" });
      preload(props.src, { as: "image", imageSrcSet: props.srcSet, imageSizes: props.sizes, fetchPriority: "low" });
    }
  }, [count, index, photos]);

  return (
    <dialog
      ref={dialog} aria-label={shot.caption}
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-hidden overscroll-contain bg-ink text-snow"
      onCancel={(event) => { event.preventDefault(); close(); }}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        step(event.key === "ArrowLeft" ? -1 : 1);
      }}
    >
      <div className="photo-viewer">
        <span aria-hidden className="photo-position font-mono text-sm">{index + 1} / {count}</span>
        <button type="button" onClick={close} aria-label={t("close")} className={`${BUTTON} photo-close`}><X aria-hidden /></button>
        <div className="photo-stage min-h-0 touch-pan-y touch-pinch-zoom select-none"
          onTouchStart={({ touches }) => { swipe.current = touches.length === 1 ? touches[0] : null; }}
          onTouchCancel={() => { swipe.current = null; }}
          onTouchEnd={({ changedTouches }) => {
            const from = swipe.current;
            swipe.current = null;
            if (!from || (window.visualViewport?.scale ?? 1) > 1) return;
            const dx = changedTouches[0].clientX - from.clientX;
            const dy = changedTouches[0].clientY - from.clientY;
            if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
          }}>
          <Image key={shot.src} src={shot.src} alt={shot.caption} width={shot.width} height={shot.height}
            sizes="100vw" loading="eager" fetchPriority="high" placeholder="blur" blurDataURL={shot.preview}
            draggable={false} className="size-full" style={{ objectFit: "contain" }} />
        </div>
        <button type="button" onClick={() => step(-1)} aria-label={t("previous")} className={`${BUTTON} photo-prev`}><ChevronLeft aria-hidden /></button>
        <p aria-live="polite" aria-atomic="true" className="photo-caption text-center text-base leading-tight font-semibold md:text-xl">
          <span className="sr-only">{index + 1} / {count} · </span>{shot.caption}
        </p>
        <button type="button" onClick={() => step(1)} aria-label={t("next")} className={`${BUTTON} photo-next`}><ChevronRight aria-hidden /></button>
      </div>
    </dialog>
  );
}
