"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Lang } from "@/i18n/lang";
import { Download, Printer } from "lucide-react";
import QRCode from "qrcode";
import { EVENT, LOGOS } from "@/lib/facts";
import type { Labels } from "./page";
import "./print.css";
import { Name } from "@/components/name";

const paper = { A4: [210, 297], A5: [148, 210] } as const;
type Size = keyof typeof paper;
type Props = {
  initialSize: Size;
  locale: Lang;
  labels: Labels;
  origin: string;
  path: string;
  date: string;
  title: string;
};

const configured = Boolean(process.env.NEXT_PUBLIC_SITE_URL?.trim());
const subscribe = () => () => {};

function Code({ url }: { url: string }) {
  const code = useMemo(() => {
    const { modules } = QRCode.create(url, { errorCorrectionLevel: "H" });
    // Keep a clear four-module border, including in the downloaded artwork.
    let path = "";
    for (let y = 0; y < modules.size; y++) {
      for (let x = 0; x < modules.size; x++) {
        if (!modules.get(y, x)) continue;
        const start = x;
        while (x < modules.size && modules.get(y, x)) x++;
        path += `M${start} ${y}h${x - start}v1H${start}Z`;
      }
    }
    return { path, size: modules.size + 8 };
  }, [url]);

  return (
    <svg x="70" y="189" width="280" height="280" viewBox={`-4 -4 ${code.size} ${code.size}`}>
      <path d={code.path} shapeRendering="crispEdges" />
    </svg>
  );
}

export function PrintSheet({ initialSize, locale, labels, origin, path, date, title }: Props) {
  const site = useSyncExternalStore(subscribe, () => configured ? origin : window.location.origin, () => origin);
  const url = site + path;
  const [size, setSize] = useState<Size>(initialSize);
  const [width, height] = paper[size];
  const poster = useRef<SVGSVGElement>(null);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function save(format: "png" | "svg") {
    if (!poster.current) return;
    setSaving(true);
    setFailed(false);
    try {
      const { download } = await import("./download");
      await download(poster.current, format, paper[size], `sarajevo-winter-${locale}-${size}`);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="qr-page bg-ink text-snow">
      <style media="print">{`@page { size: ${size} portrait; margin: 0; }`}</style>
      <div className="container-edge mx-auto grid max-w-7xl items-center gap-10 pt-32 pb-16 md:grid-cols-2 md:py-32">
        <div className="min-w-0">
          <p className="text-eyebrow-section text-accent"><span><Name>{EVENT.name}</Name> · {date}</span></p>
          <h1 className="text-giant mt-3">{labels.title}</h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-snow/80 md:text-lg">{labels.lead}</p>
          <fieldset className="mt-8">
            <legend className="text-eyebrow mb-3 text-snow/60">{labels.size}</legend>
            <div className="flex gap-2">
              {(["A4", "A5"] as const).map((key) => (
                <label key={key} className="relative">
                  <input
                    type="radio" name="size" value={key} checked={key === size}
                    onChange={() => setSize(key)} className="peer sr-only"
                  />
                  <span className="flex items-center gap-3 rounded-input border border-snow/30 px-4 py-2 peer-checked:border-accent peer-checked:text-accent peer-focus-visible:outline">
                    <span className="font-display text-2xl">{key}</span>
                    <span className="font-mono text-[10px]">{paper[key].join("×")} mm</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button" onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-input bg-accent px-5 py-3 text-xs font-medium uppercase tracking-widest text-ink hover:bg-accent-glow"
            >
              <Printer aria-hidden size={16} />{labels.print}
            </button>
            {(["png", "svg"] as const).map((format) => (
              <button
                key={format} type="button" disabled={saving} onClick={() => save(format)}
                aria-label={`${labels.download} ${format.toUpperCase()}`}
                className="inline-flex items-center gap-2 rounded-input border border-snow/30 px-4 py-3 text-xs uppercase tracking-widest hover:bg-snow hover:text-ink disabled:opacity-60"
              >
                <Download aria-hidden size={16} />{format}
              </button>
            ))}
          </div>
          {failed && <p role="alert" className="mt-4 text-sm text-accent">{labels.error}</p>}
          <div className="mt-8 max-w-md border-t border-snow/20 pt-4">
            <a href={url} className="break-all font-mono text-sm hover:text-accent">{url}</a>
            {!configured && <p className="mt-2 text-sm text-snow/65">{labels.note}</p>}
          </div>
        </div>
        <svg
          ref={poster} className="qr-sheet mx-auto h-auto w-full max-w-[472px] rounded-card bg-snow"
          role="img" aria-label={`${EVENT.name} · ${labels.scan} · ${url}`}
          width={`${width}mm`} height={`${height}mm`} viewBox="0 0 420 594"
          fill="var(--color-ink)" fontFamily="var(--font-mono)" textAnchor="middle"
        >
          <rect width="420" height="594" fill="var(--color-snow)" />
          <image href={LOGOS.crest} x="28" y="24" width="64" height="64" />
          <text x="392" y="47" fontSize="13" fontWeight="600" textAnchor="end" letterSpacing="1.8">
            {date.toUpperCase()}
          </text>
          <text x="392" y="70" fontSize="10" textAnchor="end" letterSpacing=".55">{title.toUpperCase()}</text>
          <g fontFamily="var(--font-display)">
            <text x="210" y="138" fontSize="49" textLength="364" lengthAdjust="spacingAndGlyphs">
              {EVENT.name.toUpperCase()}
            </text>
            <text x="210" y="174" fontSize={locale === "en" ? 30 : 27} fill="var(--color-accent)">
              {labels.scan.toUpperCase()}
            </text>
          </g>
          <path
            d="M70 214V189H95 M325 189H350V214 M350 444V469H325 M95 469H70V444"
            fill="none" stroke="var(--color-accent)" strokeWidth="3"
          />
          <Code url={url} />
          <text x="210" y="498" fontSize={Math.min(14, 580 / url.length)} fontWeight="600">{url}</text>
          <path d="M28 519H392" stroke="var(--color-ink)" strokeWidth=".7" />
          <image href={LOGOS.bt} x="28" y="526" width="46" height="46" />
          <circle cx="381" cy="548" r="5" fill="var(--color-accent)" />
          <text x="367" y="552" fontSize="10" textAnchor="end" letterSpacing="1.7">{labels.demo.toUpperCase()}</text>
        </svg>
      </div>
    </section>
  );
}
