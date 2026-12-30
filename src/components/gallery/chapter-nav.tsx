"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

export function ChapterNav({ chapters }: { chapters: { id: string; title: string }[] }) {
  const t = useTranslations("gallery");
  const [active, setActive] = useState(0);

  useEffect(() => {
    const sections = chapters.map(({ id }) => document.getElementById(id)!);
    const update = () => {
      const line = Math.max(144, window.innerHeight / 3);
      setActive(Math.max(0, sections.findLastIndex((section) => section.getBoundingClientRect().top <= line)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [chapters]);

  return (
    <nav aria-label={t("chapters")} className="sticky top-[4.0625rem] z-20 bg-primary text-snow">
      <div className="container-edge mx-auto flex sm:gap-5 md:gap-8">
        {chapters.map(({ id, title }, i) => (
          <a key={id} href={`#${id}`} aria-current={active === i ? "location" : undefined}
            className="flex min-h-14 min-w-11 flex-auto items-center justify-center border-b-4 border-transparent px-1 pt-1 text-center text-sm leading-tight font-semibold text-balance hover:text-accent focus-visible:-outline-offset-4 aria-[current=location]:border-accent aria-[current=location]:text-accent sm:flex-none sm:text-base md:text-lg">
            {title}
          </a>
        ))}
      </div>
    </nav>
  );
}
