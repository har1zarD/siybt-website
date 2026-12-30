"use client";

import { useMemo, useRef, useState, useSyncExternalStore, type Ref } from "react";
import type { Lang } from "@/i18n/lang";
import { Download, Printer } from "lucide-react";
import QRCode from "qrcode";
import { Lilita_One, Poppins } from "next/font/google";
import { CONTACT, EVENT, LOGOS } from "@/lib/facts";
import type { Labels } from "./page";
import { paper, type Size } from "./paper";
import "./print.css";
import { Name } from "@/components/name";

const poster = Lilita_One({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-poster" });
const posterText = Poppins({ subsets: ["latin", "latin-ext"], weight: "600", variable: "--font-poster-text" });

type Props = {
  initialSize: Size;
  locale: Lang;
  labels: Labels;
  origin: string;
  path: string;
  date: string;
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
    <svg x="122" y="229" width="176" height="176" fill="var(--color-ink)" viewBox={`-4 -4 ${code.size} ${code.size}`}>
      <path d={code.path} shapeRendering="crispEdges" />
    </svg>
  );
}

const YELLOW = { fill: "var(--color-accent)", stroke: "var(--color-primary)", strokeWidth: 3, paintOrder: "stroke", strokeLinejoin: "round" } as const;
const TOPICS = [
  ["Schedule", "Raspored · Program"],
  ["Results", "Rezultati · Sonuçlar"],
  ["Statistics", "Statistika · İstatistik"],
];

/** One poster for every visitor, in three languages. The numbers are millimetres on A2. */
function Poster({ ref, url, width, height }: { ref: Ref<SVGSVGElement>; url: string; width: number; height: number }) {
  const address = url.replace(/^https?:\/\//, "");
  const instagram = new URL(CONTACT.instagram).pathname.replaceAll("/", "");
  return (
    <svg
      ref={ref} className={`${poster.variable} ${posterText.variable} qr-sheet mx-auto h-auto w-full max-w-[472px] rounded-card bg-snow`}
      role="img" aria-label={`${CONTACT.organization} · QR · ${url}`}
      width={`${width}mm`} height={`${height}mm`} viewBox="0 0 420 594"
      fill="var(--color-primary)" fontFamily="var(--font-poster)" textAnchor="middle"
    >
      <defs>
        <pattern id="qr-edge" width="28.284" height="28.284" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="28.284" height="28.284" fill="#fff" />
          <rect width="10" height="28.284" fill="var(--color-accent)" />
          <rect x="14.142" width="10" height="28.284" fill="var(--color-primary)" />
        </pattern>
        <radialGradient id="qr-light" cx="50%" cy="46%" r="75%">
          <stop offset="0" stopColor="#fff" /><stop offset=".45" stopColor="#eef5fd" /><stop offset="1" stopColor="#bcd8f5" />
        </radialGradient>
      </defs>
      <rect width="420" height="594" fill="url(#qr-edge)" />
      <rect x="8" y="8" width="404" height="578" fill="url(#qr-light)" />
      {/* The lines of a basketball court */}
      <g fill="none" stroke="#fff" strokeWidth="2.4" opacity=".9">
        <path d="M8 317H412" /><circle cx="210" cy="317" r="150" />
        <path d="M60 8V60A150 128 0 0 0 360 60V8M60 586V534A150 128 0 0 1 360 534V586" />
      </g>
      <image href={LOGOS.bt} x="26" y="24" width="104" height="104" />
      <text x="264" y="50" fontSize="28.5">BT ORGANIZATION</text>
      <text x="264" y="75" fontSize="23" {...YELLOW}>7th INTERNATIONAL</text>
      <text x="264" y="97" fontSize="19.5">BASKETBALL TOURNAMENT</text>
      <text x="264" y="121" fontSize="23" {...YELLOW}>{EVENT.date.en.toUpperCase()}</text>
      <text x="210" y="184" fontSize="56">LIVE SCORES</text>
      <text x="210" y="211" fontSize="18.5" {...YELLOW}>REZULTATI UŽIVO – CANLI SKORLAR</text>
      <rect x="118.300" y="225.300" width="183.400" height="183.400" rx="11" fill="#fff" stroke="var(--color-primary)" strokeWidth="2.6" />
      <Code url={url} />
      <circle cx="210" cy="317" r="19" fill="#fff" />
      <image href={LOGOS.bt} x="193" y="300" width="34" height="34" />
      <text x="210" y="439" fontSize="25">SCAN · SKENIRAJ · OKUT</text>
      <rect x="75" y="449" width="270" height="25" rx="12.500" />
      <text x="210" y="465.500" fontSize={Math.min(12, 420 / address.length)} fill="#fff" fontFamily="var(--font-poster-text)" fontWeight="600">{address}</text>
      {TOPICS.map(([title, more], i) => (
        <g key={title}>
          {i > 0 && <path d={`M${30 + i * 120} 484V511`} stroke="var(--color-primary)" strokeWidth=".7" opacity=".4" />}
          <text x={90 + i * 120} y="497" fontSize="15">{title.toUpperCase()}</text>
          <text x={90 + i * 120} y="508.500" fontSize="7.400" fill="var(--color-ink)" fontFamily="var(--font-poster-text)" fontWeight="600">{more}</text>
        </g>
      ))}
      <g fontFamily="var(--font-poster-text)" fontWeight="600" fontSize="9.200" textAnchor="start">
        <rect x="30" y="529" width="152" height="19" rx="9.500" fill="#fff" />
        <g transform="translate(35 533.500) scale(.4)" fill="none" stroke="var(--color-primary)" strokeWidth="2.200">
          <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.200" /><circle cx="17.300" cy="6.700" r=".6" />
        </g>
        <text x="48" y="541.800">{instagram}</text>
        <rect x="30" y="552" width="208" height="19" rx="9.500" fill="#fff" />
        <g transform="translate(35 556.500) scale(.4)">
          <path fill="#25d366" d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2z" />
          <path fill="#fff" d="M8.400 6.900c-.3 0-.7.100-1 .5-.5.600-1 1.400-.9 2.500.2 2.200 1.800 4.100 3.300 5.200 1.700 1.200 3.400 1.900 4.600 1.700 1-.2 1.800-.9 2.100-1.700.1-.4.100-.8-.1-.9l-2.200-1.100c-.3-.1-.5 0-.7.200l-.8 1c-.2.200-.4.200-.7.100-1.500-.7-2.600-1.700-3.400-3.100-.1-.3-.1-.5.100-.7l.6-.8c.2-.2.200-.5.100-.7L8.900 7.200c-.1-.2-.3-.3-.5-.3z" />
        </g>
        <text x="48" y="564.800">{CONTACT.name} | {CONTACT.whatsapp}</text>
      </g>
      <image href={LOGOS.bt} x="318" y="512" width="68" height="68" />
    </svg>
  );
}

export function PrintSheet({ initialSize, locale, labels, origin, path, date }: Props) {
  const site = useSyncExternalStore(subscribe, () => configured ? origin : window.location.origin, () => origin);
  const url = site + path;
  const [size, setSize] = useState<Size>(initialSize);
  const [width, height] = paper[size];
  const sheet = useRef<SVGSVGElement>(null);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function save(format: "png" | "svg") {
    if (!sheet.current) return;
    setSaving(true);
    setFailed(false);
    try {
      const { download } = await import("./download");
      await download(sheet.current, format, paper[size], `bt-organization-${locale}-${size}`);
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
          <p className="text-eyebrow-section text-accent"><span><Name>{CONTACT.organization}</Name> · {date}</span></p>
          <h1 className="text-giant mt-3">{labels.title}</h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-snow/80 md:text-lg">{labels.lead}</p>
          <fieldset className="mt-8">
            <legend className="text-eyebrow mb-3 text-snow/60">{labels.size}</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(paper) as Size[]).map((key) => (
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
              className="phone-full inline-flex items-center gap-2 rounded-input bg-accent px-5 py-3 text-xs font-medium uppercase tracking-widest text-ink hover:bg-accent-glow"
            >
              <Printer aria-hidden size={16} />{labels.print}
            </button>
            {(["png", "svg"] as const).map((format) => (
              <button
                key={format} type="button" disabled={saving} onClick={() => save(format)}
                aria-label={`${labels.download} ${format.toUpperCase()}`}
                className="phone-full inline-flex items-center gap-2 rounded-input border border-snow/30 px-4 py-3 text-xs uppercase tracking-widest hover:bg-snow hover:text-ink disabled:opacity-60"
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
        <Poster ref={sheet} url={url} width={width} height={height} />
      </div>
    </section>
  );
}
