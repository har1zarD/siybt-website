"use client";

import { memo, useEffect, useRef, useState, type Ref } from "react";
import imageLoader from "@/lib/image-loader";
import { FORMATS, KINDS, type Post } from "@/lib/instagram";
import { Poster } from "./poster";

export const Preview = memo(function Preview({ post, daysLeft, thumbnail = false, posterRef }: {
  post: Post; daysLeft: number; thumbnail?: boolean; posterRef?: Ref<HTMLDivElement>;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(!thumbnail);
  const { width, height } = FORMATS[post.format];

  useEffect(() => {
    const node = box.current!;
    const size = new ResizeObserver(([entry]) => {
      node.style.setProperty("--poster-scale", String(entry.contentRect.width / width));
    });
    size.observe(node);
    const view = thumbnail && new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      setVisible(true);
      observer.disconnect();
    }, { rootMargin: "200px" });
    if (view) view.observe(node);
    return () => {
      size.disconnect();
      if (view) view.disconnect();
    };
  }, [width, thumbnail]);

  const design = thumbnail ? {
    ...post, shots: post.shots.map((shot) => ({ ...shot, url: imageLoader({ src: shot.url, width: 420 }) })),
  } : post;
  return (
    <div ref={box} className="relative w-full overflow-hidden bg-ink" style={{ aspectRatio: `${width} / ${height}` }}>
      <div className="absolute top-0 left-0 origin-top-left" style={{ transform: "scale(var(--poster-scale, 0))" }}>
        {visible && <Poster post={design} daysLeft={daysLeft} ref={posterRef} />}
      </div>
      {thumbnail && post.example && KINDS[post.kind].data && (
        <span className="absolute top-1.5 left-1.5 rounded bg-accent px-1.5 py-0.5 text-[10px] font-bold text-ink">Sample</span>
      )}
    </div>
  );
});
