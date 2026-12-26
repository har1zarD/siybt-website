"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Photo } from "@/components/photo";
import { useLang } from "@/i18n/lang";
import { ALBUMS, GALLERY } from "@/lib/gallery";
import { cn } from "@/lib/utils";

const BUTTON = "grid size-12 place-items-center rounded-full bg-snow/15 transition-colors hover:bg-accent hover:text-ink";

export function PhotoWall() {
  const lang = useLang();
  const t = useTranslations("gallery");
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      {ALBUMS.map((album) => {
        // An odd number of cells would leave a hole in the two phone columns, so the first photo takes both.
        const wide = (album.shots.length + album.shots.filter((shot) => shot.tall).length) % 2 === 1;
        return (
          <section key={album.title.en} className="mt-10 first:mt-0 md:mt-16">
            <h2 className="mb-4 font-display text-3xl leading-tight md:mb-6 md:text-5xl">{album.title[lang]}</h2>
            <ul className="grid grid-flow-dense grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3">
              {album.shots.map((shot, i) => (
                <li key={shot.src} className={cn("relative before:block", shot.tall ? "row-span-2 before:aspect-3/4" : "before:aspect-3/2", wide && i === 0 && "max-md:col-span-2")}>
                  <button type="button" onClick={() => setOpen(GALLERY.indexOf(shot))} aria-label={`${t("open")}: ${shot[lang]}`} className="group absolute inset-0 overflow-hidden rounded-card bg-ink">
                    <Photo
                      src={shot.src} alt="" fill draggable={false}
                      sizes={wide && i === 0 ? "(min-width: 1920px) 580px, (min-width: 768px) 31vw, 92vw" : "(min-width: 1920px) 580px, (min-width: 768px) 31vw, 45vw"}
                      className="transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink via-ink/70 to-transparent px-3 pt-10 pb-3 text-left font-display text-base leading-tight text-snow sm:text-xl md:px-4 md:pb-4">{shot[lang]}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {open !== null && <Viewer index={open} go={setOpen} close={() => setOpen(null)} />}
    </>
  );
}

function Viewer({ index, go, close }: { index: number; go: (index: number) => void; close: () => void }) {
  const lang = useLang();
  const t = useTranslations("gallery");
  const dialog = useRef<HTMLDialogElement>(null);
  const shot = GALLERY[index];
  const step = (by: number) => go((index + by + GALLERY.length) % GALLERY.length);

  // The page behind the open photo does not scroll. Closing gives the focus back to the photo that was clicked.
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
      node.close();
    };
  }, []);

  return (
    <dialog
      ref={dialog} aria-label={shot[lang]}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink text-snow"
      onCancel={(event) => { event.preventDefault(); close(); }}
      onKeyDown={(event) => { if (event.key === "ArrowLeft") step(-1); if (event.key === "ArrowRight") step(1); }}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 p-3 md:px-6">
          <span className="font-mono text-sm">{index + 1} / {GALLERY.length}</span>
          <button type="button" onClick={close} aria-label={t("close")} className={BUTTON}><X aria-hidden /></button>
        </div>
        <div className="relative min-h-0 flex-1">
          <Photo key={shot.src} src={shot.src} alt={shot[lang]} fill sizes="100vw" loading="eager" style={{ objectFit: "contain" }} />
        </div>
        <div className="flex items-center justify-between gap-4 p-3 md:px-6 md:py-4">
          <button type="button" onClick={() => step(-1)} aria-label={t("previous")} className={BUTTON}><ChevronLeft aria-hidden /></button>
          <p aria-live="polite" className="text-center font-display text-xl leading-tight md:text-3xl">{shot[lang]}</p>
          <button type="button" onClick={() => step(1)} aria-label={t("next")} className={BUTTON}><ChevronRight aria-hidden /></button>
        </div>
      </div>
    </dialog>
  );
}
